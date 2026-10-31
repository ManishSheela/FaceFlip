import { REPORT_REASONS } from "./config.ts";
import { prisma } from "./db.ts";
import type { ReportReason } from "./generated/prisma/client.ts";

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

export async function saveReport(report: {
  reporterId: string | null;
  reportedId: string | null;
  roomId: string;
  reason: ReportReason;
}) {
  await prisma.report.create({ data: report });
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
