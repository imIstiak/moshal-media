"use server";

import { statuses } from "@/components/shared/AdminUi";
import { homeBlocks } from "@/data/home";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

/** Changes the ticked stories, or one story when its own button was used ("archived:12"). */
export async function changeStories(form: FormData): Promise<Answer> {
  const [change, id] = text(form, "do").split(":");
  const block = change === "pin" ? "headlines" : change === "pin-top" ? "top" : null;
  await requireAdmin(block ? "home" : "news");
  const ids = (id ? [id] : form.getAll("id")).map(Number);
  if (!ids.length) return { error: "Tick at least one headline first." };

  if (block)
    await db()
      .from("home_pins")
      .upsert(ids.map((story_id) => ({ block, story_id })), { onConflict: "block,story_id", ignoreDuplicates: true })
      .throwOnError();
  else if (!Object.hasOwn(statuses, change)) return { error: "Unknown change." };
  else await db().from("stories").update({ status: change }).in("id", ids).throwOnError();

  showChanges("stories", "content");
  if (block) return { message: `Pinned to the home page, under ${homeBlocks[block].name}.` };
  return { message: `${ids.length === 1 ? "1 headline" : `${ids.length} headlines`} moved to ${statuses[change as keyof typeof statuses]?.name}.` };
}
