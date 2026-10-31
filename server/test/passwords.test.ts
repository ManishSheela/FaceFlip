import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "../src/passwords.ts";

test("a hashed password verifies only with the right password", async () => {
  const hash = await hashPassword("correct horse");
  assert.equal(await verifyPassword("correct horse", hash), true);
  assert.equal(await verifyPassword("wrong horse", hash), false);
});

test("hashes are salted", async () => {
  assert.notEqual(await hashPassword("same"), await hashPassword("same"));
});

test("accounts without a password never verify", async () => {
  assert.equal(await verifyPassword("anything", null), false);
});
