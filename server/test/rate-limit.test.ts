import assert from "node:assert/strict";
import { test } from "node:test";

process.env.DATABASE_URL ??= "file:./test.db";
process.env.JWT_SECRET ??= "test-secret";

const { createRateLimiter } = await import("../src/rate-limit.ts");

test("allows up to the limit per key, then blocks", () => {
  const allow = createRateLimiter({ max: 2, windowMs: 60_000 });
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), false);
  assert.equal(allow("b"), true);
});

test("resets after the window passes", async () => {
  const allow = createRateLimiter({ max: 1, windowMs: 5 });
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), false);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(allow("a"), true);
});
