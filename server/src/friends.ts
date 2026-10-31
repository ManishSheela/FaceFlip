import { FRIEND_STATES } from "./config.ts";
import { prisma } from "./db.ts";

export type FriendState = keyof typeof FRIEND_STATES;
export type RequestAction = "create" | "reopen" | "none";

interface ExistingFriendship {
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  requesterId: string;
}

const PARTICIPANTS = {
  requester: { select: { id: true, name: true } },
  addressee: { select: { id: true, name: true } },
};

export function decideFriendRequest(
  existing: ExistingFriendship | null,
  requesterId: string,
): { action: RequestAction; state: FriendState } {
  if (!existing) return { action: "create", state: "sent" };
  if (existing.status === "ACCEPTED") return { action: "none", state: "friends" };

  const requestedByMe = existing.requesterId === requesterId;
  if (existing.status === "PENDING") {
    return { action: "none", state: requestedByMe ? "sent" : "incoming" };
  }
  return { action: requestedByMe ? "none" : "reopen", state: "sent" };
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

function betweenUsers(firstId: string, secondId: string) {
  return {
    OR: [
      { requesterId: firstId, addresseeId: secondId },
      { requesterId: secondId, addresseeId: firstId },
    ],
  };
}

export function requestFriendship(requesterId: string, addresseeId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.friendship.findFirst({
      where: betweenUsers(requesterId, addresseeId),
      include: PARTICIPANTS,
    });
    const { action, state } = decideFriendRequest(existing, requesterId);

    if (action === "create") {
      const friendship = await tx.friendship.create({
        data: { requesterId, addresseeId },
        include: PARTICIPANTS,
      });
      return { friendship, state, notifyAddressee: true };
    }
    if (action === "reopen" && existing) {
      const friendship = await tx.friendship.update({
        where: { id: existing.id },
        data: { requesterId, addresseeId, status: "PENDING", respondedAt: null },
        include: PARTICIPANTS,
      });
      return { friendship, state, notifyAddressee: true };
    }
    if (!existing) throw new Error("Friend request resolved without a friendship.");
    return { friendship: existing, state, notifyAddressee: false };
  });
}

export async function respondToFriendRequest(
  userId: string,
  friendshipId: string,
  accept: boolean,
) {
  const { count } = await prisma.friendship.updateMany({
    where: { id: friendshipId, addresseeId: userId, status: "PENDING" },
    data: { status: accept ? "ACCEPTED" : "DECLINED", respondedAt: new Date() },
  });
  if (count === 0) return null;

  return prisma.friendship.findUnique({
    where: { id: friendshipId },
    include: PARTICIPANTS,
  });
}

export async function removeFriendship(userId: string, friendshipId: string) {
  const { count } = await prisma.friendship.deleteMany({
    where: {
      id: friendshipId,
      status: "ACCEPTED",
      OR: [{ requesterId: userId }, { addresseeId: userId }],
    },
  });
  return count > 0;
}

export function listFriendships(userId: string) {
  return prisma.friendship.findMany({
    where: {
      OR: [
        { requesterId: userId, status: "ACCEPTED" },
        { addresseeId: userId, status: { in: ["ACCEPTED", "PENDING"] } },
      ],
    },
    include: PARTICIPANTS,
    orderBy: { createdAt: "desc" },
  });
}
