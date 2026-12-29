import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { dictionary, type Locale } from "@/data/dictionary";
import type { BlockKey, HomeBlock, HomePin } from "@/data/home";
import { sourceOf } from "@/data/sources";
import { starterBlocks, starterCategories } from "@/data/starter";
import { newsHref, toParagraphs } from "./article-text";
import { db, isDatabaseSet, readStory, storyColumns, type Story, type Topic } from "./db";
import { fillBlocks, fillTopics, mixOutlets, pickLeads } from "./home";
import { inOrder, mentions } from "./topics";

// What readers see. Every answer is kept until an action in /admin or a fetch changes it.
// A database error is thrown on purpose: visitors then keep getting the last good page instead of an empty one.

export type Texts = Record<`${"title" | "excerpt" | "alt" | "body"}_${Locale}`, string>;
/** An article in one language, as the pages show it. */
type Article = {
  slug: string;
  href: string;
  section: string;
  sectionName: string;
  /** ISO date, formatted per language by `dictionary[locale].date`. */
  date: string;
  minutes: number;
  image: string;
  title: string;
  excerpt: string;
  /** Describes the photo. */
  alt: string;
  /** Whom the photo is from. */
  credit: string;
  author: string;
  authorSlug: string;
};

type Author = Record<`${"name" | "bio"}_${Locale}`, string> & { slug: string };
type Row = Omit<Texts, "body_en" | "body_bn"> & {
  slug: string;
  section: string;
  image: string;
  credit: string;
  minutes: number;
  published_at: string;
  ready_en: boolean;
  ready_bn: boolean;
  author: Pick<Author, "slug" | "name_en" | "name_bn">;
};

const columns =
  "slug, section, image, credit, minutes, published_at, ready_en, ready_bn, title_en, title_bn, excerpt_en, excerpt_bn, alt_en, alt_bn, author:authors!inner(slug, name_en, name_bn)";

/** An uploaded photo is saved by its file name. */
export const photoUrl = (image: string) => `${process.env.SUPABASE_URL}/storage/v1/object/public/photos/${image}`;

const isSetUp = async () => isDatabaseSet() && (await db().from("settings").select("ready").single().throwOnError()).data.ready;

// shortcut: lists and search know the newest 500 articles, ask the database per list once there are more.
const readContent = async (): Promise<{ categories: typeof starterCategories; authors: Author[]; articles: Row[]; blocks: HomeBlock[]; pins: HomePin[] }> => {
  "use cache";
  cacheTag("content");
  cacheLife("hours");

  if (!(await isSetUp()))
    return { categories: starterCategories, authors: [], articles: [], blocks: starterBlocks, pins: [] };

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
  credit: row.credit,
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

  const row = isDatabaseSet()
    ? (await db().from("articles").select(`${columns}, body_en, body_bn`).eq("slug", slug).eq("status", "published").maybeSingle().overrideTypes<Row & Texts, { merge: false }>().throwOnError()).data
    : null;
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

/** A story in a list: one of our articles, or a fetched one. */
export type Lead = Pick<Article, "href" | "title" | "excerpt" | "section" | "sectionName"> & {
  /** As pins name it: the slug of an article, or the number of a fetched story. */
  id: string | number;
  byline: string;
  /** The byline for a small photo, which has no room for a courtesy line: it also names whom the photo is from. */
  credits: string;
  /** When it was published, for machines and for people. */
  date: string;
  time: string;
  /** How long one of our articles takes to read. */
  minutes?: string;
  /** The one of a fetched story comes straight from the server of its outlet, and can be gone. */
  photo?: { src: string; alt: string; courtesy?: string };
  /** Stands in for a fetched story without a photo: its topic in large letters, with the outlet's logo. */
  poster?: { word: string; outlet: string; logo?: { src: string; width: number; height: number } };
};

export const fromArticle = ({ slug, href, title, excerpt, section, sectionName, author, date, minutes, image, alt, credit }: Article, locale: Locale): Lead => {
  const t = dictionary[locale];
  const byline = t.author(author);
  const courtesy = credit ? t.courtesy(credit) : undefined;
  const credits = courtesy ? `${byline} · ${courtesy}` : byline;
  return { id: slug, href, title, excerpt, section, sectionName, byline, credits, date, time: t.date(date), minutes: t.minutes(minutes), photo: { src: image, alt, courtesy } };
};

const hasPhoto = ({ image, portal }: Story) => portal.photos && image !== "";

const fromStory = (story: Story, word: string, sectionName: string, locale: Locale): Lead => {
  const { id, title, url, summary, section, shown_at, portal } = story;
  const { courtesy, news: t } = dictionary[locale];
  const photo = hasPhoto(story) ? { src: story.image, alt: "", courtesy: courtesy(portal.name) } : undefined;
  const byline = t.source(portal.name);
  const credits = photo ? t.sourceAndPhoto(portal.name) : byline;
  const poster = { word, outlet: portal.name, logo: sourceOf(url)?.logo };
  return { id, href: newsHref(story), title, excerpt: summary, section, sectionName, byline, credits, date: shown_at, time: t.time(shown_at), photo, poster };
};

const OWN_DAYS = 3;

/** The first day whose articles are still new, compared with the newest fetched story. Without one, every article is new. */
const newSince = (newest?: Story) => (newest ? new Date(Date.parse(newest.shown_at) - OWN_DAYS * 24 * 60 * 60 * 1000).toISOString() : "");

const photosFirst = (stories: Story[]) => stories.toSorted((a, b) => Number(hasPhoto(b)) - Number(hasPhoto(a)));

const IN_SECTION = 7;

/** The page of a category: its new articles and the newest fetched stories, then its older articles. Beside that, news from elsewhere. */
export const getSection = async (locale: Locale, section: string) => {
  const [articles, categories, inside, all] = await Promise.all([getArticles(locale), getCategories(locale), getStories(locale, { section, count: 48 }), getStories(locale, { count: 96 })]);
  const nameOf = (section: string) => categories.find(({ slug }) => slug === section)?.name ?? "";
  const toLeads = (stories: Story[]) => photosFirst(mixOutlets(stories)).map((story) => fromStory(story, nameOf(story.section), nameOf(story.section), locale));

  const since = newSince(all[0]);
  const own = articles.filter((article) => article.section === section);
  const isNew = ({ date }: Article) => date >= since;
  // The one on top has room for a summary.
  const stories = [...inside.filter(({ summary }) => summary), ...inside.filter(({ summary }) => !summary)];
  const newest = [...own.filter(isNew).map((article) => fromArticle(article, locale)), ...toLeads(stories)].slice(0, IN_SECTION);
  return {
    items: [...newest, ...own.filter((article) => !isNew(article)).map((article) => fromArticle(article, locale))],
    elsewhere: [
      ...articles.filter((article) => article.section !== section && isNew(article)).map((article) => fromArticle(article, locale)),
      ...toLeads(all.filter((story) => story.section !== section)),
    ].slice(0, 4),
    /** The numbers of the fetched stories above, so that no list repeats them. */
    shown: newest.flatMap(({ id }) => (typeof id === "number" ? id : [])),
  };
};

/** Published stories with these words in the title or summary, newest first. `isMatch` has the last word. */
export const findStories = async (locale: Locale, text: string, isMatch: (text: string) => boolean) => {
  if (!isDatabaseSet()) return [];
  // Outlets write Bangla letters such as "য়" as one character or two, so here the letter may be any.
  const pattern = JSON.stringify(`%${text.replace(/[\\%_]/g, "\\$&").replace(/.\u09bc/g, "_%")}%`);
  // shortcut: reads all headlines of the last month, add a trigram index once that gets slow.
  const { data } = await db()
    .from("stories")
    .select(storyColumns)
    .eq("status", "published")
    .eq("portal.locale", locale)
    .or(`title.ilike.${pattern},summary.ilike.${pattern}`)
    .order("shown_at", { ascending: false })
    .limit(100)
    .overrideTypes<Story[], { merge: false }>()
    .throwOnError();
  const categories = await getCategories(locale);
  const nameOf = (section: string) => categories.find(({ slug }) => slug === section)?.name ?? "";
  return data.filter(({ title, summary }) => isMatch(`${title} ${summary}`)).map((story) => fromStory(story, nameOf(story.section), nameOf(story.section), locale));
};

/** What each block of the home page shows. A block that is switched off has no items. */
export const getHome = async (locale: Locale) => {
  const [{ blocks, pins }, articles, categories, topics, [newest]] = await Promise.all([
    readContent(),
    getArticles(locale),
    getCategories(locale),
    getTopics(locale),
    getStories(locale, { count: 1 }),
  ]);
  const blockOf = (key: BlockKey) => blocks.find((block) => block.key === key);
  const nameOf = (section?: string | null) => categories.find(({ slug }) => slug === section)?.name;
  const isHot = mentions(topics.flatMap(({ words }) => words));
  // The page fills itself with fetched news. Articles only do that on a site that has none yet.
  const fromUs = fillBlocks(newest ? blocks.map((block) => ({ ...block, auto: false })) : blocks, pins, articles, ({ title }) => isHot(title));

  const pinnedIn = (key: BlockKey) => (blockOf(key)?.shown ? pins.flatMap(({ block, story }) => (block === key && story) || []) : []);
  // The stories that are on the page already. No block repeats them.
  const used = new Set(blocks.flatMap(({ key }) => pinnedIn(key)));

  // A new article of our own does get a place further down for its first days.
  const since = newSince(newest);
  let ours = articles.filter(({ slug, date }) => date >= since && !pins.some(({ article }) => article === slug));

  const fill = async (key: BlockKey) => {
    const block = blockOf(key);
    if (!block?.shown) return [];
    const own = fromUs.get(key) ?? [];
    if (!newest) return own.map((article) => fromArticle(article, locale));

    const toLead = (story: Story, word?: string) => fromStory(story, word ?? nameOf(story.section) ?? "", nameOf(story.section) ?? "", locale);
    const chosen = pinnedIn(key);
    const stories = await getStories(locale, { first: chosen, count: chosen.length, auto: false });
    const leads = pins
      .filter((pin) => pin.block === key)
      .flatMap((pin) => {
        const article = own.find(({ slug }) => slug === pin.article);
        const story = stories.find(({ id }) => id === pin.story);
        return article ? fromArticle(article, locale) : story ? toLead(story, topics.find((topic) => topic.stories.some(({ id }) => id === story.id))?.name) : [];
      })
      .slice(0, block.count);
    if (!block.auto) return leads;

    const section = block.section ?? undefined;
    if (key !== "top" && key !== "flame") {
      const next = ours.filter((article) => !section || article.section === section).slice(0, block.count - leads.length);
      ours = ours.filter((article) => !next.includes(article));
      leads.push(...next.map((article) => fromArticle(article, locale)));
    }
    if (leads.length === block.count) return leads;

    // The two beside the flame are the only ones without a photo.
    const inLine = (stories: Story[]) => (key === "flame" ? stories : photosFirst(stories));
    const latest = inLine(mixOutlets(await getStories(locale, { section, count: 48 })));
    // Sports and other subjects have their own place on the page, so a match is not the news about a country here.
    const fits = (story: Story) => (section ? story.section === section : !categories.some(({ slug, onHome }) => onHome && slug === story.section));
    const groups = [
      ...(block.hot_first ? topics.map(({ name, stories }) => ({ name, stories: inLine(stories.filter(fits)) })) : []),
      ...[...latest.filter(({ summary }) => summary), ...latest.filter(({ summary }) => !summary)].map((story) => ({ name: nameOf(story.section) ?? "", stories: [story] })),
    ];
    for (const { name, story } of pickLeads(groups, block.count - leads.length, used)) {
      used.add(story.id);
      leads.push(toLead(story, name));
    }
    return leads;
  };

  // One after the other, so that no story is in two blocks. The slider chooses first.
  const filled = new Map<BlockKey, Lead[]>();
  for (const key of ["top", "flame"] as const) filled.set(key, await fill(key));

  const hotBlock = blockOf("topics");
  const subjects = await Promise.all(
    categories
      .filter(({ onHome }) => onHome && hotBlock?.shown)
      .map(async (category) => ({ ...category, stories: mixOutlets(await getStories(locale, { section: category.slug, count: 24 })) })),
  );
  const hot = fillTopics(topics, hotBlock?.shown ? hotBlock.count : 0, subjects, used);
  for (const { stories } of [...hot.bangladesh, ...hot.world, ...hot.subjects]) for (const { id } of stories) used.add(id);

  // Blocks for one category choose before a block that takes anything, which could otherwise empty them.
  const below = (["latest", "list", "photos", "feature", "bottom"] as const).toSorted((a, b) => Number(!blockOf(a)?.section) - Number(!blockOf(b)?.section));
  for (const key of below) filled.set(key, await fill(key));

  const show = (key: BlockKey) => {
    const block = blockOf(key);
    return { items: filled.get(key) ?? [], title: block?.[`title_${locale}`] || nameOf(block?.section) };
  };

  const headlineOptions = () => {
    const headlines = blockOf("headlines");
    if (!headlines?.shown) return null;
    const { count, auto, hot_first } = headlines;
    const section = headlines.section ?? undefined;
    // One headline per topic: otherwise the hottest one would fill the whole block.
    const next = auto && hot_first ? topics.flatMap(({ stories }) => stories.find((story) => !used.has(story.id) && (!section || story.section === section))?.id ?? []) : [];
    return { section, count, auto, first: [...new Set([...pinnedIn("headlines"), ...next])], skip: [...used] };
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

const ARCHIVE_PAGE = 30;

/** One page of the archived stories, newest first. Those in the reader's language come before the others. */
export const getArchive = async (locale: Locale, page: number, section?: string) => {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");

  if (!isDatabaseSet()) return { stories: [], hasMore: false };
  let query = db().from("stories").select(storyColumns).eq("status", "archived");
  if (section) query = query.eq("section", section);
  // One more than fits, which tells whether there is a next page.
  const { data } = await query
    .order("portal(locale)", { ascending: locale === "bn" })
    .order("shown_at", { ascending: false })
    .order("id")
    .range((page - 1) * ARCHIVE_PAGE, page * ARCHIVE_PAGE)
    .overrideTypes<Story[], { merge: false }>()
    .throwOnError();
  return { stories: data.slice(0, ARCHIVE_PAGE), hasMore: data.length > ARCHIVE_PAGE };
};

/** One fetched story with its text. An archived one is only listed in the archive, but links to it keep working. */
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
