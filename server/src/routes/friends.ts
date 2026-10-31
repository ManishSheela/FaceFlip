import { Router } from "express";
import { requireSession } from "../auth.ts";
import { ACCOUNT_RATE_LIMIT, ERRORS } from "../config.ts";
import {
  firstName,
  listFriendships,
  removeFriendship,
  respondToFriendRequest,
} from "../friends.ts";
import { rateLimitByUser } from "../rate-limit.ts";

interface FriendsRouterOptions {
  isUserOnline: (userId: string) => boolean;
  notifyUser: (userId: string, event: string, payload: unknown) => void;
}

interface Participant {
  id: string;
  name: string;
}

interface FriendshipWithPeople {
  id: string;
  requesterId: string;
  requester: Participant;
  addressee: Participant;
}

export function createFriendsRouter({ isUserOnline, notifyUser }: FriendsRouterOptions) {
  const router = Router();
  router.use(requireSession, rateLimitByUser(ACCOUNT_RATE_LIMIT));

  function toPublicFriend(friendship: FriendshipWithPeople, userId: string) {
    const friend =
      friendship.requesterId === userId ? friendship.addressee : friendship.requester;
    return {
      friendshipId: friendship.id,
      name: friend.name,
      online: isUserOnline(friend.id),
    };
  }

  router.get("/", async (_req, res) => {
    const userId: string = res.locals.userId;
    const friendships = await listFriendships(userId);
    res.json({
      friends: friendships
        .filter((friendship) => friendship.status === "ACCEPTED")
        .map((friendship) => toPublicFriend(friendship, userId)),
      requests: friendships
        .filter((friendship) => friendship.status === "PENDING")
        .map((friendship) => ({
          friendshipId: friendship.id,
          name: firstName(friendship.requester.name),
        })),
    });
  });

  router.post("/:friendshipId/respond", async (req, res) => {
    const accept = req.body?.accept;
    if (typeof accept !== "boolean") {
      res.status(400).json({ error: ERRORS.invalidRequest });
      return;
    }

    const friendship = await respondToFriendRequest(
      res.locals.userId,
      req.params.friendshipId,
      accept,
    );
    if (!friendship) {
      res.status(404).json({ error: ERRORS.notFound });
      return;
    }

    if (accept) {
      notifyUser(friendship.requesterId, "friend:accepted", {
        friendshipId: friendship.id,
        name: firstName(friendship.addressee.name),
      });
    }
    res.json({ ok: true });
  });

  router.delete("/:friendshipId", async (req, res) => {
    const removed = await removeFriendship(res.locals.userId, req.params.friendshipId);
    if (!removed) {
      res.status(404).json({ error: ERRORS.notFound });
      return;
    }
    res.json({ ok: true });
  });

  return router;
}
