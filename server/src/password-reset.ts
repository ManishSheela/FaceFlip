import { createHash, randomBytes } from "node:crypto";
import { CLIENT_ORIGIN, RESET_PATH, RESET_TOKEN_TTL_MS } from "./config.ts";
import { prisma } from "./db.ts";
import { sendEmail } from "./email.ts";

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Only a hash of the token is stored, so a leaked database cannot be used to reset accounts.
export async function createResetToken(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId } }),
    prisma.passwordResetToken.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    }),
  ]);
  return token;
}

export async function sendResetEmail(email: string, token: string): Promise<void> {
  const link = `${CLIENT_ORIGIN}${RESET_PATH}?token=${token}`;
  const minutes = RESET_TOKEN_TTL_MS / 60_000;
  await sendEmail({
    to: email,
    subject: "Reset your newfaces password",
    text: [
      "Someone asked to reset the password for your newfaces account.",
      `Use this link within ${minutes} minutes to choose a new one:`,
      "",
      link,
      "",
      "If this wasn't you, ignore this email. Your password stays the same.",
    ].join("\n"),
  });
}

// Returns the user's id and consumes every outstanding token, or null for a bad link.
export async function consumeResetToken(token: string): Promise<string | null> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });
  if (!record || record.expiresAt <= new Date()) return null;

  const { count } = await prisma.passwordResetToken.deleteMany({ where: { id: record.id } });
  if (count !== 1) return null;
  await prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } });
  return record.userId;
}
