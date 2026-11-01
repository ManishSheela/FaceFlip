import { createHash, randomBytes } from "node:crypto";
import {
  CLIENT_ORIGIN,
  RESET_PATH,
  RESET_TOKEN_TTL_MS,
  VERIFY_PATH,
  VERIFY_TOKEN_TTL_MS,
} from "./config.ts";
import { prisma } from "./db.ts";
import { sendEmail } from "./email.ts";
import type { EmailTokenKind } from "./generated/prisma/client.ts";

const TTL_MS: Record<EmailTokenKind, number> = {
  RESET: RESET_TOKEN_TTL_MS,
  VERIFY: VERIFY_TOKEN_TTL_MS,
};

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Only a hash of the token is stored, so a leaked database cannot be used to take over accounts.
// A new token replaces any earlier one of the same kind for that user.
export async function createToken(userId: string, kind: EmailTokenKind): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId, kind } }),
    prisma.passwordResetToken.create({
      data: {
        userId,
        kind,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + TTL_MS[kind]),
      },
    }),
  ]);
  return token;
}

// Returns the user's id and consumes the user's tokens of that kind, or null for a bad link.
export async function consumeToken(token: string, kind: EmailTokenKind): Promise<string | null> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });
  if (!record || record.kind !== kind || record.expiresAt <= new Date()) return null;

  const { count } = await prisma.passwordResetToken.deleteMany({ where: { id: record.id } });
  if (count !== 1) return null;
  await prisma.passwordResetToken.deleteMany({ where: { userId: record.userId, kind } });
  return record.userId;
}

export async function sendResetEmail(email: string, token: string): Promise<void> {
  const link = `${CLIENT_ORIGIN}${RESET_PATH}?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Reset your newfaces password",
    text: [
      "Someone asked to reset the password for your newfaces account.",
      `Use this link within ${RESET_TOKEN_TTL_MS / 60_000} minutes to choose a new one:`,
      "",
      link,
      "",
      "If this wasn't you, ignore this email. Your password stays the same.",
    ].join("\n"),
  });
}

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const link = `${CLIENT_ORIGIN}${VERIFY_PATH}?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Verify your newfaces email",
    text: [
      "Welcome to newfaces! Confirm your email address with this link:",
      "",
      link,
      "",
      `The link works for ${VERIFY_TOKEN_TTL_MS / 3_600_000} hours.`,
    ].join("\n"),
  });
}
