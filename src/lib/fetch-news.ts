import "server-only";
import { db, type Portal } from "./db";
import { readFeed } from "./feeds";

const KEEP_DAYS = 30;

/** Reads every portal that is switched on and saves its new headlines. Returns how many are new or reworded. */
export const fetchNews = async () => {
  const { data: portals } = await db()
    .from("portals")
    .select("id, feed")
    .eq("active", true)
    .overrideTypes<Pick<Portal, "id" | "feed">[], { merge: false }>()
    .throwOnError();

  const results = await Promise.all(
    portals.map(async ({ id, feed }) => {
      try {
        const { stories } = await readFeed(feed);
        return { id, error: null, stories: stories.map(({ title, url, publishedAt }) => ({ portal_id: id, title, url, published_at: publishedAt })) };
      } catch (error) {
        return { id, error: error instanceof Error ? error.message : "Unknown error.", stories: [] };
      }
    }),
  );

  // Two feeds of one outlet often carry the same story. The first portal in the list keeps it.
  const items = [...new Map(results.flatMap(({ stories }) => stories).reverse().map((story) => [story.url, story])).values()];
  const { data: changed } = await db().rpc("save_stories", { items }).throwOnError();

  const checked_at = new Date().toISOString();
  const failed = results.filter(({ error }) => error);
  const worked = results.filter(({ error }) => !error).map(({ id }) => id);
  await Promise.all([
    db().from("portals").update({ checked_at, error: null }).in("id", worked).throwOnError(),
    ...failed.map(({ id, error }) => db().from("portals").update({ checked_at, error }).eq("id", id).throwOnError()),
    db().from("stories").delete().lt("shown_at", new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString()).throwOnError(),
  ]);

  return { portals: portals.length, failed: failed.length, changed: Number(changed) };
};
