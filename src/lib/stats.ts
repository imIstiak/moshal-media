import "server-only";
import { db } from "./db";

type Named = { name: string; value: number };

type Stats = {
  /** Of the chosen period, or the last 14 days. The day is a date without a time, in Bangladesh. */
  days: { day: string; en: number; bn: number }[];
  categories: Named[];
  /** Of the chosen period, or the last 7 days. Empty when nothing was fetched then. */
  portals: Named[] | null;
};

/** The numbers on the dashboard. */
export const getStats = async (period?: { from: string; to: string }) =>
  (await db().rpc("dashboard_stats", period && { from_day: period.from, to_day: period.to }).throwOnError()).data as Stats;
