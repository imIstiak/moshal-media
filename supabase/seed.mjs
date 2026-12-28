// Adds the news, portals, topics, home page and settings of seed.json to the live database, once. Vercel runs this before it builds the site.
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";

const { VERCEL_ENV, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;

const addNews = async () => {
  const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  const { settings, categories, portals, home_blocks, stories, topics } = JSON.parse(await readFile(new URL("seed.json", import.meta.url), "utf8"));

  // The times of saving come along, and only headlines from this file have exactly these.
  const times = [...new Set(stories.map(({ created_at }) => created_at))];
  const { data: added } = await db.from("stories").select("id").in("created_at", times).limit(1).throwOnError();
  if (added.length) return "The news of seed.json was added before, so nothing was changed.";
  // The site archives news after a month, and by then the settings in this file are out of date too.
  if (Date.now() - Math.max(...times.map(Date.parse)) > 30 * 24 * 60 * 60 * 1000) return "seed.json is older than a month, so nothing was added.";

  await db.from("categories").upsert(categories).throwOnError();
  await db.from("home_blocks").upsert(home_blocks).throwOnError();
  await db.from("settings").update(settings).eq("id", true).throwOnError();

  // The database numbers portals and stories itself, so the numbers in the file are swapped for the new ones.
  const withoutId = (row) => {
    const copy = { ...row };
    delete copy.id;
    return copy;
  };
  const newIds = (rows, saved, name) => {
    const ids = new Map(saved.map((row) => [row[name], row.id]));
    return new Map(rows.map((row) => [row.id, ids.get(row[name])]));
  };
  const savedPortals = await db.from("portals").upsert(portals.map(withoutId), { onConflict: "feed" }).select("id, feed").throwOnError();
  const portalIds = newIds(portals, savedPortals.data, "feed");
  // All in one request, so that a failure leaves none behind and the next deployment tries again.
  // Headlines that the live site found itself are updated, but stay archived or in drafts if someone put them there.
  const newStories = stories.map((story) => ({ ...withoutId(story), portal_id: portalIds.get(story.portal_id) }));
  const savedStories = await db.from("stories").upsert(newStories, { onConflict: "url" }).select("id, url").throwOnError();
  const storyIds = newIds(stories, savedStories.data, "url");
  const newTopics = topics.map((topic) => ({ ...withoutId(topic), story_ids: topic.story_ids.map((id) => storyIds.get(id)).filter(Boolean) }));
  await db.from("topics").upsert(newTopics, { onConflict: "found_as" }).throwOnError();
  const { count } = await db.from("stories").select("id", { count: "exact", head: true }).throwOnError();
  return `Added ${stories.length} headlines and ${portals.length} news feeds. The database now has ${count} headlines.`;
};

if (VERCEL_ENV !== "production") console.log("Not the live site, so no news was added.");
else if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) console.log("SUPABASE_URL or SUPABASE_SECRET_KEY is missing in Vercel, so the site is built without news.");
else
  try {
    console.log(await addNews());
  } catch ({ message }) {
    console.error(`The news could not be added: ${message}
- "Invalid API key" or "permission denied": SUPABASE_URL and SUPABASE_SECRET_KEY in Vercel must come from the same Supabase project.
- "Could not find the table": first run the files in supabase/migrations/ on that project.`);
    process.exitCode = 1;
  }
