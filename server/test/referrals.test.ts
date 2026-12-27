import assert from "node:assert/strict";
import { test } from "node:test";

// Configure the service before importing it; these unit tests never query the database.
process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/newfaces_test";
process.env.JWT_SECRET ??= "test-secret";

const { extendPremium, normalizeReferralCode } = await import("../src/referrals.ts");

const HOUR_MS = 60 * 60 * 1000;

test("a user without Premium gets the reward from now", () => {
  const now = new Date("2026-11-01T00:00:00Z");
  assert.equal(extendPremium(null, now).getTime(), now.getTime() + 48 * HOUR_MS);
  assert.equal(
    extendPremium(new Date(now.getTime() - HOUR_MS), now).getTime(),
    now.getTime() + 48 * HOUR_MS,
  );
});

test("rewards stack on top of remaining Premium", () => {
  const now = new Date("2026-11-01T00:00:00Z");
  const until = new Date(now.getTime() + 10 * HOUR_MS);
  assert.equal(extendPremium(until, now).getTime(), now.getTime() + 58 * HOUR_MS);
});

test("referral codes are normalized and validated", () => {
  assert.equal(normalizeReferralCode(" AbC12345 "), "abc12345");
  assert.equal(normalizeReferralCode("no spaces!"), null);
  assert.equal(normalizeReferralCode(undefined), null);
});
