import assert from "node:assert/strict";
import { test } from "node:test";
import { isCompatible, MatchQueue, type QueueEntry } from "../src/matching/queue.ts";

function entry(socketId: string, overrides: Partial<QueueEntry> = {}): QueueEntry {
  return {
    socketId,
    userId: null,
    ipKey: `ip:${socketId}`,
    gender: "Male",
    seek: null,
    blockedUserIds: new Set(),
    blockedSocketIds: new Set(),
    avoidSocketId: null,
    avoidUntil: 0,
    ...overrides,
  };
}

test("second user matches the first waiting user", () => {
  const queue = new MatchQueue();
  assert.equal(queue.enqueue(entry("a")), null);
  assert.equal(queue.enqueue(entry("b"))?.socketId, "a");
  assert.equal(queue.size, 0);
});

test("gender filters apply in both directions", () => {
  const seeker = entry("a", { seek: "Female" });
  assert.equal(isCompatible(seeker, entry("b", { gender: "Male" })), false);
  assert.equal(isCompatible(seeker, entry("c", { gender: "Female" })), true);
  assert.equal(
    isCompatible(seeker, entry("d", { gender: "Female", seek: "Female" })),
    false,
  );
});

test("couples only match people filtering for everyone", () => {
  const couple = entry("a", { gender: "Couple" });
  assert.equal(isCompatible(couple, entry("b")), true);
  assert.equal(isCompatible(couple, entry("c", { seek: "Male" })), false);
});

test("blocks apply whoever did the blocking", () => {
  const blocker = entry("a", { blockedUserIds: new Set(["u2"]) });
  assert.equal(isCompatible(blocker, entry("b", { userId: "u2" })), false);
  assert.equal(isCompatible(entry("b", { userId: "u2" }), blocker), false);
  assert.equal(
    isCompatible(entry("c", { blockedSocketIds: new Set(["d"]) }), entry("d")),
    false,
  );
});

test("the same account never matches itself", () => {
  assert.equal(
    isCompatible(entry("a", { userId: "u1" }), entry("b", { userId: "u1" })),
    false,
  );
});

test("previous partners rematch only after the cooldown", () => {
  const queue = new MatchQueue();
  const avoidUntil = 1_000;
  queue.enqueue(entry("a", { avoidSocketId: "b", avoidUntil }), 500);
  assert.equal(queue.enqueue(entry("b", { avoidSocketId: "a", avoidUntil }), 500), null);
  assert.equal(queue.pairWaiting(500).length, 0);

  const pairs = queue.pairWaiting(1_001);
  assert.equal(pairs.length, 1);
  assert.equal(queue.size, 0);
});

test("removed entries are never matched", () => {
  const queue = new MatchQueue();
  queue.enqueue(entry("a"));
  queue.remove("a");
  assert.equal(queue.enqueue(entry("b")), null);
});
