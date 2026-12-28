import "server-only";
import { starterBlocks } from "@/data/starter";
import { db } from "./db";

export const hasOwner = async () => {
  const { count } = await db()
    .from("admins")
    .select("id, role:roles!inner(is_owner)", { count: "exact", head: true })
    .match({ active: true, "role.is_owner": true })
    .throwOnError();
  return Boolean(count);
};

/** Adds the blocks of the home page, once. Safe to repeat if it stopped halfway. */
export const addHomeBlocks = async () => {
  const { data: settings } = await db().from("settings").select("ready").single().throwOnError();
  if (settings.ready) return;

  await db().from("home_blocks").upsert(starterBlocks).throwOnError();
  await db().from("settings").update({ ready: true }).eq("id", true).throwOnError();
};
