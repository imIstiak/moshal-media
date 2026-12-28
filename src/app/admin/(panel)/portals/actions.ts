"use server";

import { refresh } from "next/cache";
import { hasLocale } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { readFeed } from "@/lib/feeds";
import { fetchNews } from "@/lib/fetch-news";
import { text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

// In the database, a portal is one feed with one category. An outlet has as many as it has categories, so a form can name several.
const idsOf = (form: FormData) => form.getAll("id").map(Number);

/** What is wrong with a feed. A form can be changed in the browser, so a new address is always read here as well. */
const problemOf = (feed: string) => readFeed(feed).then(() => null, (error: Error) => `This feed could not be read: ${feed} ${error.message}`);

const isTaken = (error: { code: string } | null) => {
  if (error && error.code !== "23505") throw error;
  return Boolean(error);
};

/** Adds a feed. */
export async function addPortal(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const [name, feed, locale, section] = ["name", "feed", "locale", "section"].map((field) => text(form, field));
  if (!name || !hasLocale(locale) || !section) return { error: "Fill in every field." };
  if (!form.has("terms")) return { error: "Check the outlet's terms of use first." };
  const problem = await problemOf(feed);
  if (problem) return { error: problem };

  const { error } = await db().from("portals").insert({ name, feed, locale, section });
  if (isTaken(error)) return { error: "This feed is already in the list." };
  await fetchNews();
  showChanges("stories");
  return { message: `${name} was added.` };
}

/** Changes the name and language of an outlet, and the category and address of each of its feeds. */
export async function saveOutlet(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const [name, locale] = ["name", "locale"].map((field) => text(form, field));
  const { data: feeds } = await db().from("portals").select("id, name, feed, section").in("id", idsOf(form)).throwOnError();
  const changes = feeds.map((old) => ({ old, feed: text(form, `feed-${old.id}`), section: text(form, `section-${old.id}`) }));
  if (!name || !hasLocale(locale) || changes.some(({ feed, section }) => !feed || !section)) return { error: "Fill in every field." };

  const problems = await Promise.all(changes.map(({ old, feed }) => (feed === old.feed ? null : problemOf(feed))));
  const problem = problems.find(Boolean);
  if (problem) return { error: problem };

  for (const { old, feed, section } of changes) {
    // A feed with a name of its own, such as BBC Sport, keeps it.
    const { error } = await db().from("portals").update({ name: old.name === text(form, "was") ? name : old.name, locale, feed, section }).eq("id", old.id);
    if (isTaken(error)) return { error: `This feed is already in the list: ${feed}` };
    if (section !== old.section) await db().from("stories").update({ section }).eq("portal_id", old.id).throwOnError();
  }
  showChanges("stories");
  return { message: `${name} was saved.` };
}

/** Switches the feeds in the form on or off, or all of them when it names none. */
export async function switchPortals(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const update = db().from("portals").update({ active: text(form, "active") === "true" });
  await (form.has("id") ? update.in("id", idsOf(form)) : update.gt("id", 0)).throwOnError();
  refresh();
}

/** Allows or forbids the whole texts of an outlet. When forbidden, the ones we have are erased. */
export async function switchText(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  const full_text = text(form, "on") === "true";
  await db().from("portals").update({ full_text }).in("id", idsOf(form)).throwOnError();
  if (!full_text) await db().from("stories").update({ body: "" }).in("portal_id", idsOf(form)).neq("body", "").throwOnError();
  showChanges("stories");
}

/** Shows or hides the photos of an outlet. They are on its own server, so there is nothing to erase. */
export async function switchPhotos(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  await db().from("portals").update({ photos: text(form, "on") === "true" }).in("id", idsOf(form)).throwOnError();
  showChanges("stories");
}

export async function removePortals(form: FormData): Promise<Answer> {
  await requireAdmin("portals");
  await db().from("portals").delete().in("id", idsOf(form)).throwOnError();
  showChanges("stories");
  return { message: "Deleted, with its headlines." };
}

export async function fetchNow(): Promise<Answer> {
  await requireAdmin("portals");
  const { portals, failed, changed } = await fetchNews();
  showChanges("stories");
  return { message: `Read ${portals} feeds: ${changed} new or changed headlines${failed ? `, ${failed} feeds could not be read` : ""}.` };
}
