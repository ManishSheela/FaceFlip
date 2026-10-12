import { test } from "node:test";
import assert from "node:assert/strict";
import { createRateLimiter } from "../src/rate-limit.js";

test("allows up to the limit per key, then blocks", () => {
  const allow = createRateLimiter({ max: 2, windowMs: 60_000 });
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), false);
  assert.equal(allow("b"), true);
});

test("resets after the window passes", (t) => {
  t.mock.timers.enable({ apis: ["Date", "setInterval"] });
  const allow = createRateLimiter({ max: 1, windowMs: 1_000 });

  assert.equal(allow("a"), true);
  assert.equal(allow("a"), false);
  t.mock.timers.tick(1_000);
  assert.equal(allow("a"), true);
});
