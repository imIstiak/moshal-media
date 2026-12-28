"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { readFeed } from "@/lib/feeds";
import { fetchNews } from "@/lib/fetch-news";
import { text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

/** Adds a portal, or changes the one whose id is in the form. */
export async function savePortal(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const id = Number(text(form, "id"));
  const [name, feed, locale, section] = ["name", "feed", "locale", "section"].map((field) => text(form, field));
  if (!name || !hasLocale(locale) || !section) return { error: "Fill in every field." };
  if (!id && !form.has("terms")) return { error: "Check the outlet's terms of use first." };

  const { data: old } = await db().from("portals").select("feed, section").eq("id", id).maybeSingle().throwOnError();
  // A form can be changed in the browser, so a new feed address is read here as well.
  const problem = feed !== old?.feed && (await readFeed(feed).then(() => null, (error: Error) => error.message));
  if (problem) return { error: `This feed could not be read. ${problem}` };

  const portal = { name, feed, locale, section };
  const { error } = id ? await db().from("portals").update(portal).eq("id", id) : await db().from("portals").insert(portal);
  if (error?.code === "23505") return { error: "This feed is already in the list." };
  if (error) throw error;

  if (!old) await fetchNews();
  else if (old.section !== section) await db().from("stories").update({ section }).eq("portal_id", id).throwOnError();
  showChanges("stories");
  redirect("/admin/portals");
}

/** Switches one portal on or off, or all of them when the form names none. */
export async function switchPortals(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const update = db().from("portals").update({ active: text(form, "active") === "true" });
  await (form.has("id") ? update.eq("id", Number(text(form, "id"))) : update.gt("id", 0)).throwOnError();
  refresh();
}

/** Allows or forbids the whole texts of a portal. When forbidden, the ones we have are erased. */
export async function switchText(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const id = Number(text(form, "id"));
  const full_text = text(form, "on") === "true";
  await db().from("portals").update({ full_text }).eq("id", id).throwOnError();
  if (!full_text) await db().from("stories").update({ body: "" }).eq("portal_id", id).neq("body", "").throwOnError();
  showChanges("stories");
}

export async function removePortal(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  await db().from("portals").delete().eq("id", Number(text(form, "id"))).throwOnError();
  showChanges("stories");
}

export async function fetchNow(): Promise<Answer> {
  await requireAdmin("portals");
  const { portals, failed, changed } = await fetchNews();
  showChanges("stories");
  return { message: `Read ${portals} portals: ${changed} new or changed headlines${failed ? `, ${failed} portals could not be read` : ""}.` };
}
