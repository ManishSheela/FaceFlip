import { test } from "node:test";
import assert from "node:assert/strict";
import { MatchmakingQueue, isCompatible } from "../src/matching/matchmaking-queue.js";

function entry(socketId, overrides = {}) {
  return {
    socketId,
    userId: null,
    gender: "other",
    preferGender: "any",
    blockedUserIds: new Set(),
    blockedSocketIds: new Set(),
    lastPartnerSocketId: null,
    ...overrides,
  };
}

test("first user waits, second user matches the oldest waiting user", () => {
  const queue = new MatchmakingQueue();
  assert.equal(queue.enqueue(entry("a")), null);
  assert.equal(queue.enqueue(entry("b")).socketId, "a");
  assert.equal(queue.size, 0);
});

test("pairs users in arrival order and removes both from the queue", () => {
  const queue = new MatchmakingQueue();
  queue.enqueue(entry("a", { preferGender: "female" }));
  queue.enqueue(entry("b"));

  const partner = queue.enqueue(entry("c"));
  assert.equal(partner.socketId, "b");
  assert.equal(queue.size, 1);
  assert.equal(queue.isWaiting("a"), true);
});

test("respects gender preference in both directions", () => {
  const seeker = entry("a", { gender: "male", preferGender: "female" });
  assert.equal(isCompatible(seeker, entry("b", { gender: "male" })), false);
  assert.equal(isCompatible(seeker, entry("c", { gender: "female" })), true);
  assert.equal(
    isCompatible(seeker, entry("d", { gender: "female", preferGender: "female" })),
    false,
  );
});

test("never rematches the previous partner", () => {
  const a = entry("a", { lastPartnerSocketId: "b" });
  assert.equal(isCompatible(a, entry("b")), false);
  assert.equal(isCompatible(entry("b", { lastPartnerSocketId: "a" }), entry("a")), false);
});

test("never matches blocked sockets or accounts, whoever did the blocking", () => {
  const blocker = entry("a", { userId: "u1", blockedUserIds: new Set(["u2"]) });
  const blocked = entry("b", { userId: "u2" });
  assert.equal(isCompatible(blocker, blocked), false);
  assert.equal(isCompatible(blocked, blocker), false);

  const guest = entry("c", { blockedSocketIds: new Set(["d"]) });
  assert.equal(isCompatible(entry("d"), guest), false);
});

test("re-enqueueing the same socket does not match it with itself", () => {
  const queue = new MatchmakingQueue();
  queue.enqueue(entry("a"));
  assert.equal(queue.enqueue(entry("a")), null);
  assert.equal(queue.size, 1);
});
