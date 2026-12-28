"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";

export async function setAutoPublish(form: FormData): Promise<Answer> {
  await requireAdmin("settings");
  await db().from("settings").update({ auto_publish: text(form, "on") === "true" }).eq("id", true).throwOnError();
  refresh();
}
