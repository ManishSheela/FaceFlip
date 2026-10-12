import { prisma } from "./db.js";

export async function findBlockedUserIds(userId) {
  const blocks = await prisma.block.findMany({
    where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
    select: { blockerId: true, blockedId: true },
  });
  return blocks.map((block) =>
    block.blockerId === userId ? block.blockedId : block.blockerId,
  );
}

export async function saveBlock(blockerId, blockedId) {
  await prisma.block.upsert({
    where: { blockerId_blockedId: { blockerId, blockedId } },
    update: {},
    create: { blockerId, blockedId },
  });
}

export async function saveReport(report) {
  await prisma.report.create({ data: report });
}
