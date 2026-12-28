import { homeBlocks, type BlockKey, type HomeBlock, type HomePin } from "../data/home.ts";
import { outletOf } from "../data/sources.ts";
import type { Scope } from "./topics.ts";

type Item = { slug: string; section: string };

/** Which articles each block shows: pinned ones first, then those on hot topics, then the newest. None appears twice. `articles` must be newest first. */
export const fillBlocks = <T extends Item>(blocks: HomeBlock[], pins: HomePin[], articles: T[], isHot: (article: T) => boolean = () => false) => {
  const filled = new Map<BlockKey, T[]>();
  const pinnedIn = (key: BlockKey) =>
    pins.flatMap(({ block, article }) => (block === key && article && articles.find(({ slug }) => slug === article)) || []);

  const active = blocks.filter(({ key, shown }) => shown && key !== "headlines" && key !== "topics");
  // The two stories beside the flame only point to an article, so it may still appear below.
  const used = new Set(active.filter(({ key }) => key !== "flame").flatMap(({ key, count }) => pinnedIn(key).slice(0, count)));

  // Blocks for one category choose before blocks that take anything, which would otherwise empty them. Then the page order counts.
  const pageOrder = Object.keys(homeBlocks);
  const order = ({ key, section }: HomeBlock) => (key === "top" ? 0 : section ? 100 : 200) + pageOrder.indexOf(key);
  for (const { key, auto, hot_first, count, section } of active.toSorted((a, b) => order(a) - order(b))) {
    const items = pinnedIn(key).slice(0, count);
    if (auto) {
      const free = articles.filter((article) => !used.has(article) && !items.includes(article) && (!section || article.section === section));
      const wanted = hot_first ? [...free.filter(isHot), ...free.filter((article) => !isHot(article))] : free;
      items.push(...wanted.slice(0, count - items.length));
    }
    filled.set(key, items);
    if (key !== "flame") for (const item of items) used.add(item);
  }
  return filled;
};

/** Moves the first story of each outlet to the front, so an outlet that publishes a lot does not fill a list alone. */
export const mixOutlets = <T extends { url: string }>(stories: T[]) => {
  const first = new Map(stories.toReversed().map((story) => [outletOf(story.url), story]));
  const isFirst = (story: T) => first.get(outletOf(story.url)) === story;
  return [...stories.filter(isFirst), ...stories.filter((story) => !isFirst(story))];
};

/**
 * Fetched news for the top of the page, one story of each group, in the order of the groups. The newest with a summary wins,
 * from an outlet that is not there yet if possible. A group that has a story on the page already waits until the others had their turn.
 */
export const pickLeads = <S extends { id: number; url: string; summary: string }>(groups: { name: string; stories: S[] }[], count: number, used: Set<number>) => {
  const leads: { name: string; story: S }[] = [];
  const isUsed = ({ id }: S) => used.has(id) || leads.some(({ story }) => story.id === id);
  const isNewOutlet = ({ url }: S) => !leads.some(({ story }) => outletOf(story.url) === outletOf(url));
  const waits = ({ stories }: { stories: S[] }) => Number(stories.some(({ id }) => used.has(id)));

  for (const { name, stories } of groups.toSorted((a, b) => waits(a) - waits(b))) {
    if (leads.length >= count) break;
    const free = stories.filter((story) => !isUsed(story));
    const told = free.filter(({ summary }) => summary);
    const story = told.find(isNewOutlet) ?? told[0] ?? free[0];
    if (story) leads.push({ name, story });
  }
  return leads;
};

const PER_TOPIC = 3;

type WithStories = { stories: { id: number }[] };

/** The hot topics block: the first `count` topics of each list that have news, then every subject that has news. No headline appears twice, or when it is used elsewhere on the page. */
export const fillTopics = <T extends WithStories & { scope: Scope }, S extends WithStories>(topics: T[], count: number, subjects: S[], elsewhere: Iterable<number> = []) => {
  const used = new Set(elsewhere);
  const take = <L extends WithStories>(list: L[], max: number) => {
    const filled: L[] = [];
    for (const topic of list) {
      if (filled.length === max) break;
      const stories = topic.stories.filter(({ id }) => !used.has(id)).slice(0, PER_TOPIC);
      for (const { id } of stories) used.add(id);
      if (stories.length) filled.push({ ...topic, stories });
    }
    return filled;
  };
  const inList = (scope: Scope) => topics.filter((topic) => topic.scope === scope);
  return { bangladesh: take(inList("bangladesh"), count), world: take(inList("world"), count), subjects: take(subjects, subjects.length) };
};
