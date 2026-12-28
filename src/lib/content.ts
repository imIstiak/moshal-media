import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Article } from "@/data/articles";
import type { Locale } from "@/data/dictionary";
import type { HomeBlock, HomePin } from "@/data/home";
import { starterArticles, starterAuthors, starterBlocks, starterCategories, starterPins } from "@/data/starter";
import { toParagraphs } from "./article-text";
import { db, isDatabaseSet, readStory, storyColumns, type Story, type Topic } from "./db";
import { fillBlocks, fillTopics, mixOutlets } from "./home";
import { inOrder, mentions } from "./topics";

// What readers see. Every answer is kept until an action in /admin or a fetch changes it.
// A database error is thrown on purpose: visitors then keep getting the last good page instead of an empty one.

export type Texts = Record<`${"title" | "excerpt" | "alt" | "body"}_${Locale}`, string>;
type Author = Record<`${"name" | "bio"}_${Locale}`, string> & { slug: string };
type Row = Omit<Texts, "body_en" | "body_bn"> & {
  slug: string;
  section: string;
  image: string;
  minutes: number;
  published_at: string;
  ready_en: boolean;
  ready_bn: boolean;
  author: Pick<Author, "slug" | "name_en" | "name_bn">;
};

const columns =
  "slug, section, image, minutes, published_at, ready_en, ready_bn, title_en, title_bn, excerpt_en, excerpt_bn, alt_en, alt_bn, author:authors!inner(slug, name_en, name_bn)";

/** An uploaded photo is saved by its file name, an example one by its full address. */
export const photoUrl = (image: string) =>
  image.startsWith("https://") ? image : `${process.env.SUPABASE_URL}/storage/v1/object/public/photos/${image}`;

const starterRows = starterArticles.map((article) => ({
  ...article,
  ready_en: true,
  ready_bn: true,
  author: starterAuthors.find(({ slug }) => slug === article.author)!,
}));

const isSetUp = async () => isDatabaseSet() && (await db().from("settings").select("ready").single().throwOnError()).data.ready;

// shortcut: lists and search know the newest 500 articles, ask the database per list once there are more.
const readContent = async (): Promise<{ categories: typeof starterCategories; authors: Author[]; articles: Row[]; blocks: HomeBlock[]; pins: HomePin[] }> => {
  "use cache";
  cacheTag("content");
  cacheLife("hours");

  if (!(await isSetUp()))
    return {
      categories: starterCategories,
      authors: starterAuthors,
      articles: starterRows.toSorted((a, b) => b.published_at.localeCompare(a.published_at)),
      blocks: starterBlocks,
      pins: starterPins,
    };

  const [categories, authors, articles, blocks, pins] = await Promise.all([
    db().from("categories").select("slug, name_en, name_bn, visible, on_home").order("position").order("slug").throwOnError(),
    db().from("authors").select("slug, name_en, name_bn, bio_en, bio_bn").order("id").throwOnError(),
    db().from("articles").select(columns).eq("status", "published").order("published_at", { ascending: false }).limit(500).overrideTypes<Row[], { merge: false }>().throwOnError(),
    db().from("home_blocks").select().overrideTypes<HomeBlock[], { merge: false }>().throwOnError(),
    readPins(),
  ]);
  return { categories: categories.data, authors: authors.data, articles: articles.data, blocks: blocks.data, pins };
};

export const readPins = async () => {
  const { data } = await db()
    .from("home_pins")
    .select("id, block, story:story_id, article:articles(slug)")
    .order("position")
    .order("id")
    .overrideTypes<{ id: number; block: HomePin["block"]; story: number | null; article: { slug: string } | null }[], { merge: false }>()
    .throwOnError();
  return data.map(({ article, ...pin }) => ({ ...pin, article: article?.slug ?? null }));
};

const toArticle = (row: Row, locale: Locale, categories: typeof starterCategories): Article => ({
  slug: row.slug,
  href: `/articles/${row.slug}`,
  section: row.section,
  sectionName: categories.find(({ slug }) => slug === row.section)?.[`name_${locale}`] ?? "",
  date: new Date(row.published_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" }),
  minutes: row.minutes,
  image: photoUrl(row.image),
  title: row[`title_${locale}`],
  excerpt: row[`excerpt_${locale}`],
  alt: row[`alt_${locale}`],
  author: row.author[`name_${locale}`],
  authorSlug: row.author.slug,
});

/** The articles written in a language, newest first. */
export const getArticles = async (locale: Locale) => {
  const { articles, categories } = await readContent();
  return articles.filter((row) => row[`ready_${locale}`]).map((row) => toArticle(row, locale, categories));
};

/** One article with its text. If it was not written in the reader's language, they get the other one. */
export const getArticle = async (slug: string, readerLocale: Locale) => {
  "use cache";
  cacheTag("content");
  cacheLife("hours");

  const row = (await isSetUp())
    ? (await db().from("articles").select(`${columns}, body_en, body_bn`).eq("slug", slug).eq("status", "published").maybeSingle().overrideTypes<Row & Texts, { merge: false }>().throwOnError()).data
    : starterRows.find((article) => article.slug === slug);
  if (!row) return null;

  const locale = row[`ready_${readerLocale}`] ? readerLocale : readerLocale === "en" ? "bn" : "en";
  const { categories } = await readContent();
  return { ...toArticle(row, locale, categories), locale, paragraphs: toParagraphs(row[`body_${locale}`]) };
};

/** Every category, by name. Hidden ones keep their page but are left out of the menus. */
export const getCategories = async (locale: Locale) =>
  (await readContent()).categories.map(({ slug, visible, on_home, [`name_${locale}` as const]: name }) => ({ slug, visible, onHome: on_home, name }));

export const getMenu = async (locale: Locale) => (await getCategories(locale)).filter(({ visible }) => visible);

export type Category = Awaited<ReturnType<typeof getMenu>>[number];

export const getAuthors = async (locale: Locale) =>
  (await readContent()).authors.map((author) => ({ slug: author.slug, name: author[`name_${locale}`], bio: author[`bio_${locale}`] }));

/** What each block of the home page shows. A block that is switched off has no items. */
export const getHome = async (locale: Locale) => {
  const [{ blocks, pins }, articles, categories, topics] = await Promise.all([readContent(), getArticles(locale), getCategories(locale), getTopics(locale)]);
  const blockOf = (key: HomeBlock["key"]) => blocks.find((block) => block.key === key);
  const isHot = mentions(topics.flatMap(({ words }) => words));
  const items = fillBlocks(blocks, pins, articles, ({ title }) => isHot(title));
  const show = (key: HomeBlock["key"]) => {
    const block = blockOf(key);
    return { items: items.get(key) ?? [], title: block?.[`title_${locale}`] || categories.find(({ slug }) => slug === block?.section)?.name };
  };

  const headlines = blockOf("headlines");
  const pinned = headlines?.shown ? pins.flatMap(({ block, story }) => (block === "headlines" && story) || []) : [];
  const hotBlock = blockOf("topics");
  const subjects = await Promise.all(
    categories
      .filter(({ onHome }) => onHome && hotBlock?.shown)
      .map(async (category) => ({ ...category, stories: mixOutlets(await getStories(locale, { section: category.slug, count: 24 })) })),
  );
  const hot = fillTopics(topics, hotBlock?.shown ? hotBlock.count : 0, subjects, pinned);
  const above = [...hot.bangladesh, ...hot.world, ...hot.subjects].flatMap(({ stories }) => stories.map(({ id }) => id));

  const headlineOptions = () => {
    if (!headlines?.shown) return null;
    const { count, auto, hot_first } = headlines;
    const section = headlines.section ?? undefined;
    const used = new Set([...pinned, ...above]);
    // One headline per topic: otherwise the hottest one would fill the whole block.
    const next = auto && hot_first ? topics.flatMap(({ stories }) => stories.find((story) => !used.has(story.id) && (!section || story.section === section))?.id ?? []) : [];
    return { section, count, auto, first: [...new Set([...pinned, ...next])], skip: above };
  };
  return { show, hot, headlines: headlineOptions() };
};

/** The hot topics that have news in a language, the hottest first. */
const getTopics = async (locale: Locale) => {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");

  if (!isDatabaseSet()) return [];
  const { data } = await db().from("topics").select().eq("hidden", false).neq(`words_${locale}`, "{}").overrideTypes<Topic[], { merge: false }>().throwOnError();
  const ids = data.flatMap(({ story_ids }) => story_ids);
  const { data: stories } = ids.length
    ? await db().from("stories").select(storyColumns).in("id", ids).eq("status", "published").eq("portal.locale", locale).order("shown_at", { ascending: false }).overrideTypes<Story[], { merge: false }>().throwOnError()
    : { data: [] };

  return inOrder(data)
    .map((topic) => ({
      id: topic.id,
      scope: topic.scope,
      name: topic[`name_${locale}`] || topic[`words_${locale}`][0],
      words: topic[`words_${locale}`],
      stories: stories.filter(({ id }) => topic.story_ids.includes(id)),
    }))
    .filter(({ stories }) => stories.length);
};

/** One fetched story with its text. An archived one has left the lists, but links to it keep working. */
export const getStory = async (id: number) => {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");

  const story = id && isDatabaseSet() ? await readStory(id) : null;
  return story?.status === "draft" ? null : story;
};

/** `first` and `skip` are the numbers of stories to show before the others, and not at all. */
export type StoryOptions = { section?: string; count?: number; auto?: boolean; first?: number[]; skip?: number[] };

/** Published headlines in a language: first the chosen ones, then, when "auto" is on, the newest. */
export const getStories = async (locale: Locale, { section, count = 12, auto = true, first: chosen = [], skip = [] }: StoryOptions = {}): Promise<Story[]> => {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");

  if (!isDatabaseSet()) return [];
  const published = () => db().from("stories").select(storyColumns).eq("status", "published").eq("portal.locale", locale);
  const first = chosen.length ? (await published().in("id", chosen).overrideTypes<Story[], { merge: false }>().throwOnError()).data : [];
  first.sort((a, b) => chosen.indexOf(a.id) - chosen.indexOf(b.id));
  if (!auto || first.length >= count) return first.slice(0, count);

  let query = published();
  if (section) query = query.eq("section", section);
  const others = [...first.map(({ id }) => id), ...skip];
  if (others.length) query = query.not("id", "in", `(${others})`);
  const { data } = await query.order("shown_at", { ascending: false }).limit(count - first.length).overrideTypes<Story[], { merge: false }>().throwOnError();
  return [...first, ...data];
};
