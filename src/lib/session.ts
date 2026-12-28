import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

// There is no limit on login attempts, so only a password too long to guess is accepted.
const MIN_LENGTH = 16;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Compares without revealing, through the time it takes, how much of a secret was right. */
const isSame = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

const password = () => process.env.ADMIN_PASSWORD ?? "";
const sign = (expires: string) => createHmac("sha256", password()).update(`admin session ${expires}`).digest("hex");

export const isPasswordSet = () => password().length >= MIN_LENGTH;
export const isPassword = (attempt: string) => isPasswordSet() && isSame(attempt, password());

/** The cookie holds its own end time, signed with the password. Changing the password logs everyone out. */
export const createSession = () => {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
};

export const isSession = (cookie = "") => {
  const [expires, signature = ""] = cookie.split(".");
  return isPasswordSet() && isSame(signature, sign(expires)) && Number(expires) > Date.now();
};

/** Whether a request comes from our own timer. */
export const isTimer = (authorization: string | null) => {
  const secret = process.env.CRON_SECRET ?? "";
  return secret.length >= MIN_LENGTH && isSame(authorization ?? "", `Bearer ${secret}`);
};
