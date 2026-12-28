"use server";

import { homeBlocks, type BlockKey } from "@/data/home";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { isChecked, text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

const pins = () => db().from("home_pins");

export async function saveBlock(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  const key = text(form, "block") as BlockKey;
  const count = Number(text(form, "count"));
  if (!(key in homeBlocks) || !Number.isInteger(count) || count < 1 || count > homeBlocks[key].max) return { error: "Choose how many news to show." };

  await db()
    .from("home_blocks")
    .update({
      shown: isChecked(form, "shown"),
      auto: isChecked(form, "auto"),
      hot_first: isChecked(form, "hot_first"),
      count,
      section: text(form, "section") || null,
      title_en: text(form, "title_en"),
      title_bn: text(form, "title_bn"),
    })
    .eq("key", key)
    .throwOnError();
  showChanges("content");
  return { message: "Saved. The home page is updated." };
}

/** Pins the article with a given title or address. */
export async function pinArticle(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  const block = text(form, "block");
  const [column, wanted] = ["slug", "title_en", "title_bn"].flatMap((name) => (text(form, name) ? [[name, text(form, name)]] : []))[0] ?? [];
  if (!column) return { error: "Choose an article first." };

  const { data } = await db().from("articles").select("id").eq(column, wanted).eq("status", "published").order("published_at", { ascending: false }).limit(1).throwOnError();
  if (!data.length) return { error: "No published article has this title. Choose one from the list." };
  await pins().upsert({ block, article_id: data[0].id }, { onConflict: "block,article_id", ignoreDuplicates: true }).throwOnError();
  showChanges("content");
  return { message: "The article is pinned." };
}

/** "unpin:3" removes a pin, "swap:3:5" lets two pins trade places. */
export async function changePins(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  const [change, a, b] = text(form, "do").split(":");

  if (change === "unpin") await pins().delete().eq("id", Number(a)).throwOnError();
  if (change === "swap") {
    const { data } = await pins().select("id").eq("block", text(form, "block")).order("position").order("id").throwOnError();
    const order = data.map(({ id }) => (id === Number(a) ? Number(b) : id === Number(b) ? Number(a) : id));
    await Promise.all(order.map((id, position) => pins().update({ position }).eq("id", id).throwOnError()));
  }
  showChanges("content");
}

/** Unpins everything, so that every block fills itself. */
export async function makeAutomatic(): Promise<Answer> {
  await requireAdmin("home");
  await pins().delete().gt("id", 0).throwOnError();
  await db().from("home_blocks").update({ auto: true }).neq("key", "").throwOnError();
  showChanges("content");
  return { message: "Done. Every block now fills itself with the newest news." };
}
