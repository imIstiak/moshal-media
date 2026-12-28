// Puts the news of seed.json into a live database that has none yet. Vercel runs this before it builds the site.
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";

const { VERCEL_ENV, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;

const addNews = async () => {
  const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  for (const table of ["stories", "articles"]) {
    const { data } = await db.from(table).select("id").limit(1).throwOnError();
    if (data.length) return "The database already has news, so nothing was added.";
  }

  const { settings, categories, portals, home_blocks, stories, topics } = JSON.parse(await readFile(new URL("seed.json", import.meta.url), "utf8"));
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
  const newStories = stories.map((story) => ({ ...withoutId(story), portal_id: portalIds.get(story.portal_id) }));
  const savedStories = await db.from("stories").insert(newStories).select("id, url").throwOnError();
  const storyIds = newIds(stories, savedStories.data, "url");
  const newTopics = topics.map((topic) => ({ ...withoutId(topic), story_ids: topic.story_ids.map((id) => storyIds.get(id)).filter(Boolean) }));
  await db.from("topics").upsert(newTopics, { onConflict: "found_as" }).throwOnError();
  return `Added ${stories.length} headlines from ${portals.length} news feeds.`;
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
