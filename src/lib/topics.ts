import { commonWords, partWords } from "../data/common-words.ts";
import type { Locale } from "../data/dictionary.ts";
import { isForeign, outletOf } from "../data/sources.ts";

// Finds what the news is about: names that several outlets put in their headlines on the same day.

export const scopes = ["bangladesh", "world"] as const;
export type Scope = (typeof scopes)[number];
export type Headline = { id: number; title: string; url: string; section: string; locale: Locale; shown_at: string };
type Words = Record<`words_${Locale}`, string[]>;

const DAY = 24 * 60 * 60 * 1000;
const PER_LIST = 6;
const MIN_OUTLETS = 3;
const MIN_STORIES = 4;
const NEWEST = 12;

const wordsOf = (title: string) =>
  title
    .normalize()
    // Invisible marks inside Bangla words, and the English "'s".
    .replace(/[\u200c\u200d]|['’]s\b/g, "")
    .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];

/** Checks whether a title names one of the words or phrases. An ending may follow, so "Iran" also finds "Iranian". */
export const mentions = (words: string[]) => {
  if (!words.length) return () => false;
  const patterns = words.map((word) => {
    const pattern = word.normalize().trim().replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&").replace(/\s+/g, "\\s+");
    // Short ones would find too much: "ban" is also the start of "Bangladesh".
    return /^[a-z\d]{1,3}$/i.test(word) ? `${pattern}(?![\\p{L}\\p{N}])` : pattern;
  });
  const search = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${patterns.join("|")})`, "iu");
  return (title: string) => search.test(title.normalize());
};

const isWorld = ({ section, url }: Headline) =>
  section === "world" || (section !== "bangladesh" && isForeign(url)) || /\/(world|foreign|international)(-news)?\//.test(url);

const isNew = (now: number) => (story: Headline) => Date.parse(story.shown_at) > now - DAY;

// Bangla has no capital letters, but most verbs end like this.
const verb = /(ছে|ছেন|ছিল|ছিলেন|লেন|বেন|বে|তে|নো)$/;
const ending = /(দের|ের|কে|র|য়|ে)$/u;

/** The names in each title, as single words and as phrases of two or three. "হাসিনার" counts as "হাসিনা" when both are in use. */
const namesIn = (stories: Headline[], locale: Locale) => {
  const titles = stories.map(({ title }) => wordsOf(title));
  const uses = new Map<string, { all: number; small: number }>();
  for (const word of titles.flat()) {
    const use = uses.get(word.toLowerCase()) ?? { all: 0, small: 0 };
    use.all++;
    if (word === word.toLowerCase()) use.small++;
    uses.set(word.toLowerCase(), use);
  }

  const toStem = (word: string) => {
    const stem = locale === "bn" ? word.replace(ending, "") : word;
    return stem !== word && [...stem].length > 2 && (uses.has(stem) || commonWords.has(stem)) ? stem : word;
  };
  const isName = (word: string) => {
    if ([...word].length < 3 || /^\p{N}/u.test(word) || commonWords.has(word.toLowerCase())) return false;
    if (locale === "bn") return !verb.test(word);
    const { all, small } = uses.get(word.toLowerCase())!;
    return small <= all / 10;
  };

  return titles.map((title) => {
    // Checked before and after its ending is cut, since only one of the two may be on the list.
    const words = title.map((word) => (isName(word) && isName(toStem(word)) ? toStem(word) : null));
    const names = new Map<string, string>();
    words.forEach((_, start) => {
      for (let end = start + 1; end <= start + 3 && words[end - 1]; end++) {
        const name = words.slice(start, end).join(" ");
        if (!partWords.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
      }
    });
    return names;
  });
};

/** The hottest names per list and language, without what the topics made by hand already cover. A hidden topic counts as one of these. */
export const findNames = (headlines: Headline[], byHand: Words[], now = Date.now()) =>
  (["en", "bn"] as const).flatMap((locale) => {
    const stories = headlines.filter((story) => story.locale === locale);
    const isRecent = isNew(now);
    const taken = byHand.flatMap((topic) => topic[`words_${locale}`]);

    const found = new Map<string, { spellings: string[]; stories: Headline[]; before: number }>();
    namesIn(stories, locale).forEach((names, i) => {
      for (const [key, spelling] of names) {
        const name = found.get(key) ?? { spellings: [], stories: [], before: 0 };
        if (isRecent(stories[i])) {
          name.stories.push(stories[i]);
          name.spellings.push(spelling);
        } else name.before++;
        found.set(key, name);
      }
    });

    const today = stories.filter(isRecent).length;
    const earlier = stories.length - today;
    const ranked = [...found]
      .map(([key, { spellings, stories, before }]) => {
        const outlets = new Set(stories.map(({ url }) => outletOf(url))).size;
        // A name that is always in the news counts less than one that rises. With few older headlines nobody can tell.
        const rise = earlier > 300 && before ? Math.min(1, stories.length / today / ((2 * before) / earlier)) : 1;
        // "Sheikh Hasina" says more than "Hasina".
        const score = outlets * rise * (key.includes(" ") ? 1.35 : 1);
        return { key, spellings, stories, outlets, score };
      })
      .filter(({ outlets, stories }) => outlets >= MIN_OUTLETS && stories.length >= MIN_STORIES)
      .sort((a, b) => b.score - a.score || b.stories.length - a.stories.length || a.key.localeCompare(b.key));

    const chosen: ((typeof ranked)[number] & { scope: Scope })[] = [];
    for (const name of ranked) {
      const abroad = name.stories.filter(isWorld).length;
      // Not half: what happens in Bangladesh is often in the foreign press just as much.
      const scope = abroad / name.stories.length > 0.6 ? "world" : "bangladesh";
      // "Hasina" and "Sheikh Hasina".
      const isSame = (word: string) => mentions([name.key])(word) || mentions([word])(name.key);
      const isRepeat = chosen.some((other) => isSame(other.key) || name.stories.filter((story) => other.stories.includes(story)).length * 2 > name.stories.length);
      if (isRepeat || taken.some(isSame) || chosen.filter((other) => other.scope === scope).length === PER_LIST) continue;
      chosen.push({ ...name, scope });
    }

    return chosen.map(({ key, spellings, scope }) => {
      const most = (spelling: string) => spellings.filter((other) => other === spelling).length;
      const name = spellings.reduce((best, spelling) => (most(spelling) > most(best) ? spelling : best));
      return { scope, found_as: `${locale}:${key}`, name_en: "", name_bn: "", words_en: [], words_bn: [], [`name_${locale}`]: name, [`words_${locale}`]: [name] };
    });
  });

/** How hot a topic is, and its newest headlines in each language. */
export const countTopic = (headlines: Headline[], topic: Words, now = Date.now()) => {
  const stories = (["en", "bn"] as const).map((locale) => {
    const isAbout = mentions(topic[`words_${locale}`]);
    return headlines.filter((story) => story.locale === locale && isAbout(story.title));
  });
  const recent = stories.flat().filter(isNew(now));
  return {
    outlets: new Set(recent.map(({ url }) => outletOf(url))).size,
    stories: recent.length,
    story_ids: stories.flatMap((list) => list.slice(0, NEWEST).map(({ id }) => id)),
  };
};

type Ranked = { id: number; top_at: string | null; found_as: string | null; outlets: number; stories: number };

/** Put on top by hand, then added by hand, then the hottest. */
export const inOrder = <T extends Ranked>(topics: T[]) =>
  topics.toSorted(
    (a, b) =>
      (b.top_at ?? "").localeCompare(a.top_at ?? "") || Number(Boolean(a.found_as)) - Number(Boolean(b.found_as)) || b.outlets - a.outlets || b.stories - a.stories || a.id - b.id,
  );
