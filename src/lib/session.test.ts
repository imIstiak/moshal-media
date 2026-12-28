import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createSession, isSetupPassword, isTimer, readSession } from "./session.ts";

const secret = "a-long-enough-secret";
beforeEach(() => {
  process.env.SUPABASE_SECRET_KEY = "the-database-key";
  process.env.ADMIN_PASSWORD = secret;
  process.env.CRON_SECRET = secret;
});

test("reads only sessions it signed, until they end or the key changes", (t) => {
  const session = createSession("someone", 3);
  const [id, version, expires, signature] = session.split(".");
  assert.deepEqual(readSession(session), { id: "someone", version: 3 });

  const forged = [undefined, "", "...", `${id}.${version}.${expires}`, `other.${version}.${expires}.${signature}`, `${id}.4.${expires}.${signature}`, `${id}.${version}.${Number(expires) + 1}.${signature}`];
  for (const cookie of forged) assert.equal(readSession(cookie), null, cookie);

  t.mock.timers.enable({ apis: ["Date"], now: Number(expires) + 1 });
  assert.equal(readSession(session), null);
  t.mock.timers.reset();

  process.env.SUPABASE_SECRET_KEY = "another-key";
  assert.equal(readSession(session), null);
  delete process.env.SUPABASE_SECRET_KEY;
  assert.equal(readSession(session), null);
});

test("accepts only the right setup password, and none at all when it is short or missing", () => {
  assert.equal(isSetupPassword(secret), true);
  assert.equal(isSetupPassword(`${secret}!`), false);
  process.env.ADMIN_PASSWORD = "short";
  assert.equal(isSetupPassword("short"), false);
  delete process.env.ADMIN_PASSWORD;
  assert.equal(isSetupPassword(""), false);
});

test("lets only the timer start a fetch", () => {
  assert.equal(isTimer(`Bearer ${secret}`), true);
  assert.equal(isTimer("Bearer wrong"), false);
  assert.equal(isTimer(null), false);
  process.env.CRON_SECRET = "";
  assert.equal(isTimer("Bearer "), false);
});
