import assert from "node:assert/strict";
import { test } from "node:test";
import type { BlockKey, HomeBlock } from "../data/home.ts";
import { fillBlocks, fillTopics, mixOutlets, pickLeads } from "./home.ts";

const articles = ["w1 world", "s1 sports", "w2 world", "h1 health", "w3 world", "s2 sports"].map((line) => {
  const [slug, section] = line.split(" ");
  return { slug, section };
});
const block = (key: BlockKey, count: number, rest: Partial<HomeBlock> = {}): HomeBlock => ({ key, count, shown: true, auto: true, hot_first: true, section: null, title_en: "", title_bn: "", ...rest });
const pin = (block: BlockKey, article: string) => ({ block, article, story: null });
const fill = (...input: Parameters<typeof fillBlocks>) => Object.fromEntries([...fillBlocks(...input)].map(([key, items]) => [key, items.map(({ slug }) => slug).join(" ")]));

test("pinned news comes first and the rest fills itself, without repeats", () => {
  const blocks = [block("flame", 1), block("top", 2), block("latest", 3), block("list", 2, { section: "world" })];
  assert.deepEqual(fill(blocks, [pin("top", "h1"), pin("flame", "w3")], articles), { flame: "w3", top: "h1 w1", latest: "s1 s2", list: "w2 w3" });
});

test("of two blocks for one category, the higher one on the page chooses first", () => {
  assert.deepEqual(fill([block("bottom", 1, { section: "sports" }), block("list", 1, { section: "sports" })], [], articles), { list: "s1", bottom: "s2" });
});

test("a block filled by hand shows only what is pinned, in that order", () => {
  assert.deepEqual(fill([block("top", 3, { auto: false })], [pin("top", "s2"), pin("top", "gone"), pin("top", "w1")], articles), { top: "s2 w1" });
  assert.deepEqual(fill([block("top", 1, { auto: false })], [pin("top", "s2"), pin("top", "w1")], articles), { top: "s2" });
});

test("news pinned in a later block is not taken by an earlier one, and a hidden block takes nothing", () => {
  assert.deepEqual(fill([block("top", 1), block("list", 1)], [pin("list", "w1")], articles), { top: "s1", list: "w1" });
  assert.deepEqual(fill([block("top", 1, { shown: false }), block("latest", 1)], [pin("top", "w1")], articles), { latest: "w1" });
});

test("news on hot topics comes after pinned news and before the rest, unless the block switched that off", () => {
  const isHot = ({ slug }: { slug: string }) => slug === "s2" || slug === "w3";
  assert.deepEqual(fill([block("top", 3)], [pin("top", "h1")], articles, isHot), { top: "h1 w3 s2" });
  assert.deepEqual(fill([block("top", 2, { hot_first: false })], [], articles, isHot), { top: "w1 s1" });
  assert.deepEqual(fill([block("list", 2, { section: "world" })], [], articles, isHot), { list: "w3 w1" });
});

test("the hot topics block fills its lists and subjects without repeating a headline", () => {
  const topic = (name: string, scope: "bangladesh" | "world", ...ids: number[]) => ({ name, scope, stories: ids.map((id) => ({ id })) });
  const topics = [topic("a", "bangladesh", 1, 2, 3, 4), topic("b", "world", 2, 5), topic("c", "bangladesh", 1, 3), topic("d", "bangladesh", 9, 4), topic("e", "bangladesh", 8)];
  // Subjects have no limit, and one without news of its own is left out.
  const subjects = ["sports 5 6 7 8 10", "fashion 1 6", "arts 11"].map((line) => {
    const [name, ...ids] = line.split(" ");
    return { name, stories: ids.map((id) => ({ id: Number(id) })) };
  });
  const filled = fillTopics(topics, 2, subjects, [9]);
  assert.deepEqual([...filled.bangladesh, ...filled.world, ...filled.subjects].map(({ name, stories }) => `${name} ${stories.map(({ id }) => id)}`), ["a 1,2,3", "d 4", "b 5", "sports 6,7,8", "arts 11"]);
});

test("a list starts with one story of each outlet, the newest first", () => {
  const stories = ["www.a.com/1", "a.com/2", "b.com/3", "a.com/4", "c.com/5"].map((path) => ({ url: `https://${path}` }));
  assert.equal(mixOutlets(stories).map(({ url }) => url.at(-1)).join(""), "13524");
});

test("the top of the page takes one story of each topic, with a summary and from different outlets if possible", () => {
  const story = (line: string) => {
    const [id, outlet, summary = ""] = line.split(" ");
    return { id: Number(id), url: `https://${outlet}/${id}`, summary };
  };
  const group = (name: string, ...lines: string[]) => ({ name, stories: lines.map(story) });
  const groups = [group("a", "1 x.com", "2 x.com told"), group("b", "3 x.com told", "2 x.com told", "4 y.com told"), group("c", "5 x.com told"), group("d", "2 x.com told"), group("e", "6 z.com")];
  const pick = (count: number, ...used: number[]) => pickLeads(groups, count, new Set(used)).map(({ name, story }) => name + story.id).join(" ");
  assert.equal(pick(9), "a2 b4 c5 e6");
  assert.equal(pick(2), "a2 b4");
  // "a", "b" and "d" have a story on the page already, so the others go first.
  assert.equal(pick(3, 2), "c5 e6 a1");
});
