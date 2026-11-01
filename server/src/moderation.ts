import { createHmac } from "node:crypto";
import {
  BAN_DURATION_MS,
  EVIDENCE_RETENTION_MS,
  JWT_SECRET,
  REPORT_BAN_THRESHOLD,
  REPORT_REASONS,
  REPORT_WINDOW_MS,
} from "./config.ts";
import { prisma } from "./db.ts";
import { Prisma, type ReportReason } from "./generated/prisma/client.ts";

type PublicReason = (typeof REPORT_REASONS)[number];

const REASON_TO_DB: Record<PublicReason, ReportReason> = {
  "Inappropriate content": "INAPPROPRIATE",
  Harassment: "HARASSMENT",
  "Under 18": "UNDERAGE",
};

export function toReportReason(value: unknown): ReportReason {
  return REPORT_REASONS.includes(value as PublicReason)
    ? REASON_TO_DB[value as PublicReason]
    : "INAPPROPRIATE";
}

export async function findBlockedUserIds(userId: string): Promise<string[]> {
  const blocks = await prisma.block.findMany({
    where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
    select: { blockerId: true, blockedId: true },
  });
  return blocks.map((block) =>
    block.blockerId === userId ? block.blockedId : block.blockerId,
  );
}

// Chat evidence is only kept long enough to review; the report itself stays.
export async function deleteExpiredEvidence() {
  await prisma.report.updateMany({
    where: {
      createdAt: { lt: new Date(Date.now() - EVIDENCE_RETENTION_MS) },
      evidence: { not: Prisma.DbNull },
    },
    data: { evidence: Prisma.DbNull },
  });
}

export function userKey(userId: string): string {
  return `user:${userId}`;
}

export function ipKey(ip: string): string {
  return `ip:${createHmac("sha256", JWT_SECRET).update(ip).digest("hex").slice(0, 24)}`;
}

export function subjectKey(who: { userId: string | null; ipKey: string }): string {
  return who.userId ? userKey(who.userId) : who.ipKey;
}

export async function activeBan(who: { userId: string | null; ipKey: string }) {
  const ban = await prisma.ban.findFirst({
    where: {
      key: { in: who.userId ? [userKey(who.userId), who.ipKey] : [who.ipKey] },
      until: { gt: new Date() },
    },
  });
  return ban;
}

export async function banKey(key: string, durationMs: number, reason: string) {
  const until = new Date(Date.now() + durationMs);
  await prisma.ban.upsert({
    where: { key },
    update: { until, reason },
    create: { key, until, reason },
  });
}

export async function saveReport(report: {
  reporterId: string | null;
  reportedId: string | null;
  reporterKey: string;
  reportedKey: string;
  roomId: string;
  reason: ReportReason;
  evidence: { from: string; text: string; at: string }[];
}) {
  await prisma.report.create({ data: report });

  const since = new Date(Date.now() - REPORT_WINDOW_MS);
  const reporters = await prisma.report.groupBy({
    by: ["reporterKey"],
    where: { reportedKey: report.reportedKey, status: "OPEN", createdAt: { gte: since } },
  });
  if (reporters.length >= REPORT_BAN_THRESHOLD) {
    await banKey(report.reportedKey, BAN_DURATION_MS, "Auto-ban: repeated reports");
  }
}

export async function saveBlock(blockerId: string, blockedId: string) {
  await prisma.$transaction([
    prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId, blockedId } },
      update: {},
      create: { blockerId, blockedId },
    }),
    prisma.friendship.deleteMany({
      where: {
        OR: [
          { requesterId: blockerId, addresseeId: blockedId },
          { requesterId: blockedId, addresseeId: blockerId },
        ],
      },
    }),
  ]);
}
