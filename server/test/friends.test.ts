import assert from "node:assert/strict";
import { test } from "node:test";

process.env.DATABASE_URL ??= "file:./test.db";
process.env.JWT_SECRET ??= "test-secret";

const { decideFriendRequest, firstName } = await import("../src/friends.ts");

test("creates a request when nothing exists", () => {
  assert.deepEqual(decideFriendRequest(null, "me"), { action: "create", state: "sent" });
});

test("existing friends are reported without writing", () => {
  assert.deepEqual(
    decideFriendRequest({ status: "ACCEPTED", requesterId: "them" }, "me"),
    { action: "none", state: "friends" },
  );
});

test("a pending request is idempotent for its sender", () => {
  assert.deepEqual(
    decideFriendRequest({ status: "PENDING", requesterId: "me" }, "me"),
    { action: "none", state: "sent" },
  );
});

test("a pending request from them surfaces as incoming", () => {
  assert.deepEqual(
    decideFriendRequest({ status: "PENDING", requesterId: "them" }, "me"),
    { action: "none", state: "incoming" },
  );
});

test("a declined requester cannot send again", () => {
  assert.deepEqual(
    decideFriendRequest({ status: "DECLINED", requesterId: "me" }, "me"),
    { action: "none", state: "sent" },
  );
});

test("the person who declined can reopen", () => {
  assert.deepEqual(
    decideFriendRequest({ status: "DECLINED", requesterId: "them" }, "me"),
    { action: "reopen", state: "sent" },
  );
});

test("firstName keeps the first word", () => {
  assert.equal(firstName("  Asha Rao "), "Asha");
  assert.equal(firstName(""), "");
});
