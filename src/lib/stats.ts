import "server-only";
import { db } from "./db";

type Named = { name: string; value: number };

type Stats = {
  /** The day is a date without a time, in Bangladesh. */
  days: { day: string; en: number; bn: number }[];
  categories: Named[];
  /** Empty when nothing was fetched for a week. */
  portals: Named[] | null;
  tables: { name: string; rows: number; bytes: number }[];
  database: { version: string; bytes: number; started_at: string; connections: number; max_connections: number };
  photos: { count: number; bytes: number; last_at: string | null };
  timer: { connected: boolean; last_at: string | null; failed: number };
};

/** Everything the database knows about itself, and how long it took to answer. */
export const getStats = async () => {
  const start = performance.now();
  const { data } = await db().rpc("dashboard_stats").throwOnError();
  return { ...(data as Stats), milliseconds: Math.round(performance.now() - start) };
};

/** The timer calls every 15 minutes, so an hour without a check means that something is wrong. */
export const isLate = (checked_at: string) => Date.now() - Date.parse(checked_at) > 60 * 60 * 1000;
