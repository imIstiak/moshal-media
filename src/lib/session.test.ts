import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createSession, isPassword, isSession, isTimer } from "./session.ts";

const secret = "a-long-enough-password";
beforeEach(() => {
  process.env.ADMIN_PASSWORD = secret;
  process.env.CRON_SECRET = secret;
});

test("accepts only the right password, and none at all when it is short or missing", () => {
  assert.equal(isPassword(secret), true);
  assert.equal(isPassword(`${secret}!`), false);
  process.env.ADMIN_PASSWORD = "short";
  assert.equal(isPassword("short"), false);
  delete process.env.ADMIN_PASSWORD;
  assert.equal(isPassword(""), false);
});

test("accepts only sessions it signed, until they end or the password changes", (t) => {
  const session = createSession();
  const [expires, signature] = session.split(".");
  assert.equal(isSession(session), true);
  assert.equal(isSession(`${Number(expires) + 1}.${signature}`), false);
  for (const forged of [undefined, "", ".", expires, `${expires}.`]) assert.equal(isSession(forged), false);

  t.mock.timers.enable({ apis: ["Date"], now: Number(expires) + 1 });
  assert.equal(isSession(session), false);
  t.mock.timers.reset();

  process.env.ADMIN_PASSWORD = "another-long-password";
  assert.equal(isSession(session), false);
});

test("lets only the timer start a fetch", () => {
  assert.equal(isTimer(`Bearer ${secret}`), true);
  assert.equal(isTimer(secret), false);
  assert.equal(isTimer(null), false);
  process.env.CRON_SECRET = "";
  assert.equal(isTimer("Bearer "), false);
});
