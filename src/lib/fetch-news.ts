import "server-only";
import { db, type Portal, type Topic } from "./db";
import { readFeed } from "./feeds";
import { isGeneral, subjectOf } from "./subjects";
import { countTopic, findNames, type Headline } from "./topics";

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const ARCHIVE_DAYS = 30;
const DELETE_DAYS = 180;

/** Reads every portal that is switched on and saves its news. Returns how many stories are new, changed or archived. */
export const fetchNews = async () => {
  const { data: portals } = await db()
    .from("portals")
    .select("id, feed, section, full_text")
    .eq("active", true)
    .order("id")
    .overrideTypes<Pick<Portal, "id" | "feed" | "section" | "full_text">[], { merge: false }>()
    .throwOnError();
  // Two feeds of one outlet often carry the same story. The first keeps it, so a feed on one subject goes before a general one.
  portals.sort((a, b) => Number(isGeneral(a.section)) - Number(isGeneral(b.section)));

  const results = await Promise.all(
    portals.map(async ({ id, feed, section, full_text }) => {
      try {
        const { stories } = await readFeed(feed);
        return {
          id,
          error: null,
          has_text: stories.some(({ body }) => body),
          has_photos: stories.some(({ image }) => image),
          // The whole text of an outlet that did not allow it is not even kept.
          stories: stories.map(({ title, url, summary, body, image, publishedAt }) => ({
            portal_id: id,
            title,
            url,
            summary,
            body: full_text ? body : "",
            image,
            published_at: publishedAt,
            section: isGeneral(section) ? subjectOf(url) : section,
          })),
        };
      } catch (error) {
        return { id, error: error instanceof Error ? error.message : "Unknown error.", has_text: false, has_photos: false, stories: [] };
      }
    }),
  );

  const items = [...new Map(results.flatMap(({ stories }) => stories).reverse().map((story) => [story.url, story])).values()];
  const { data: changed } = await db().rpc("save_stories", { items }).throwOnError();

  const checked_at = new Date().toISOString();
  const failed = results.filter(({ error }) => error);
  // One update for all portals that get the same values.
  const worked = Map.groupBy(results.filter(({ error }) => !error), ({ has_text, has_photos }) => `${has_text} ${has_photos}`);
  const stories = () => db().from("stories");
  const [{ count: archived }] = await Promise.all([
    stories().update({ status: "archived" }, { count: "exact" }).eq("status", "published").lt("shown_at", daysAgo(ARCHIVE_DAYS)).throwOnError(),
    stories().delete().lt("shown_at", daysAgo(DELETE_DAYS)).throwOnError(),
    ...[...worked.values()].map((group) => {
      const [{ has_text, has_photos }] = group;
      return db().from("portals").update({ checked_at, error: null, has_text, has_photos }).in("id", group.map(({ id }) => id)).throwOnError();
    }),
    ...failed.map(({ id, error }) => db().from("portals").update({ checked_at, error }).eq("id", id).throwOnError()),
  ]);

  await refreshTopics();

  return { portals: portals.length, failed: failed.length, changed: Number(changed) + (archived ?? 0) };
};

/** Looks for new hot topics in the lists where that is switched on, lets go of the ones that cooled down, and counts every topic again. */
export const refreshTopics = async () => {
  const topics = () => db().from("topics");
  const all = async () => (await topics().select().overrideTypes<Topic[], { merge: false }>().throwOnError()).data;
  // shortcut: every fetch loads all titles of three days, about 0.5 MB. Count inside the database once there are many more portals.
  const [{ data }, { data: settings }, { data: subjects }, before] = await Promise.all([
    db().rpc("recent_headlines").throwOnError(),
    db().from("settings").select("auto_bangladesh, auto_world").single().throwOnError(),
    db().from("categories").select("slug").eq("on_home", true).throwOnError(),
    all(),
  ]);
  const headlines = data as Headline[];

  const byHand = before.filter(({ found_as }) => !found_as);
  // Film stars and cricketers have a place of their own on the home page, and would crowd out the news here.
  const news = headlines.filter(({ section }) => !subjects.some(({ slug }) => slug === section));
  const found = findNames(news, byHand).filter(({ scope }) => settings[`auto_${scope}`]);
  const gone = before.filter((topic) => topic.found_as && !found.some(({ found_as }) => found_as === topic.found_as));
  if (gone.length) await topics().delete().in("id", gone.map(({ id }) => id)).not("found_as", "is", null).throwOnError();
  if (found.length) await topics().upsert(found, { onConflict: "found_as" }).throwOnError();

  await db().rpc("count_topics", { items: (await all()).map((topic) => ({ id: topic.id, ...countTopic(headlines, topic) })) }).throwOnError();
};
