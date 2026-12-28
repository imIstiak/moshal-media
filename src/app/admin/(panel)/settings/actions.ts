"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";

export async function setAutoPublish(form: FormData): Promise<Answer> {
  await requireAdmin("settings");
  const auto_publish = text(form, "on") === "true";
  await db().from("settings").update({ auto_publish }).eq("id", true).throwOnError();
  refresh();
  return { message: `Automatic publishing is ${auto_publish ? "on" : "off"}.` };
}
