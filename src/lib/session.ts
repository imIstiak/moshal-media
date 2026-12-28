import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

// There is no limit on attempts for these two secrets, so only ones too long to guess are accepted.
const MIN_LENGTH = 16;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Compares without revealing, through the time it takes, how much of a secret was right. */
const isSame = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

const sign = (content: string) => createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(`admin session ${content}`).digest("hex");

/** The cookie names a person and holds its own end time, signed. The version lets one person be logged out everywhere. */
export const createSession = (id: string, version: number) => {
  const content = `${id}.${version}.${Date.now() + SESSION_SECONDS * 1000}`;
  return `${content}.${sign(content)}`;
};

export const readSession = (cookie = "") => {
  const [id, version, expires, signature = ""] = cookie.split(".");
  const isValid = process.env.SUPABASE_SECRET_KEY && isSame(signature, sign(`${id}.${version}.${expires}`)) && Number(expires) > Date.now();
  return isValid ? { id, version: Number(version) } : null;
};

const matches = (attempt: string, secret = "") => secret.length >= MIN_LENGTH && isSame(attempt, secret);

/** ADMIN_PASSWORD proves that someone runs this site. It is only asked for when there is no owner yet. */
export const isSetupPassword = (attempt: string) => matches(attempt, process.env.ADMIN_PASSWORD);

/** Whether a request comes from our own timer. */
export const isTimer = (authorization: string | null) => matches(authorization?.replace(/^Bearer /, "") ?? "", process.env.CRON_SECRET);
