import assert from "node:assert/strict";
import { test } from "node:test";
import { countTopic, findNames, inOrder, mentions, type Headline } from "./topics.ts";

const now = Date.parse("2026-12-28T12:00:00Z");
const hosts = ["www.thedailystar.net", "www.dhakatribune.com", "www.tbsnews.net", "bdnews24.com"];
const abroad = ["www.aljazeera.com", "www.bbc.co.uk", "www.nytimes.com", "www.france24.com"];
let id = 0;
const headline = (title: string, host: string, rest: Partial<Headline> = {}): Headline => ({ id: ++id, title, url: `https://${host}/news/${id}`, section: "bangladesh", locale: "en", shown_at: "2026-12-28T10:00:00Z", ...rest });
const names = (...input: Parameters<typeof findNames>) => findNames(input[0], input[1], now).map(({ scope, found_as }) => `${scope} ${found_as}`);

test("finds names that several outlets share, in the right list and language", () => {
  const news = [
    ...hosts.map((host, i) => headline(`${["Court", "Police", "Crowd", "Party"][i]} rejects plea of Khaleda Zia`, host)),
    ...abroad.map((host, i) => headline(`${["Ships", "Planes", "Troops", "Allies"][i]} near Cuba as talks fail`, host, { section: "world" })),
    ...hosts.map((host) => headline("শেখ হাসিনার বিচার", host, { locale: "bn" })),
    headline("শেখ হাসিনা কোথায়", hosts[0], { locale: "bn" }),
  ];
  assert.deepEqual(names(news, []), ["bangladesh en:khaleda zia", "world en:cuba", "bangladesh bn:শেখ হাসিনা"]);
});

test("one outlet alone makes no topic, and neither does yesterday's news", () => {
  assert.deepEqual(names([1, 2, 3, 4, 5].map(() => headline("Fans cheer Mustafiz", hosts[0])), []), []);
  assert.deepEqual(names(hosts.map((host) => headline("Fans cheer Mustafiz", host, { shown_at: "2026-12-27T10:00:00Z" })), []), []);
});

test("a topic made by hand, or hidden, is not found again", () => {
  const news = [...hosts.map((host) => headline("Fans cheer Mustafizur Rahman", host)), headline("Why fans wait", hosts[0]), headline("Two fans hurt", hosts[1])];
  assert.deepEqual(names(news, []), ["bangladesh en:mustafizur rahman"]);
  for (const words_en of [["mustafiz"], ["Mustafizur Rahman"], ["Rahman", "cricket"]]) assert.deepEqual(names(news, [{ words_en, words_bn: [] }]).filter((name) => name.endsWith("mustafizur rahman")), []);
  // A broad keyword in the same headlines does not push a name out.
  assert.deepEqual(names(news, [{ words_en: ["cheer"], words_bn: [] }]), ["bangladesh en:mustafizur rahman"]);
});

test("matches whole words and their endings, but short words only exactly", () => {
  assert.equal(mentions(["Iran", "World Cup"])("New Iranian minister"), true);
  assert.equal(mentions(["world cup"])("The World  Cup starts"), true);
  assert.equal(mentions(["হাসিনা"])("শেখ হাসিনার বিচার"), true);
  assert.equal(mentions(["ban"])("Bangladesh wins"), false);
  assert.equal(mentions(["art"])("A new start"), false);
  assert.equal(mentions(["C++ (language)"])("Why C++ (language) stays"), true);
  assert.equal(mentions([])("Anything"), false);
});

test("counts one day, but lists the newest headlines of all days", () => {
  const news = [headline("Cuba today", abroad[0]), headline("Cuban voices", abroad[0]), headline("Cuba earlier", abroad[1], { shown_at: "2026-12-26T10:00:00Z" }), headline("Peru", abroad[1])];
  assert.deepEqual(countTopic(news, { words_en: ["Cuba"], words_bn: [] }, now), { outlets: 1, stories: 2, story_ids: news.slice(0, 3).map(({ id }) => id) });
});

test("orders topics: on top, by hand, then the hottest", () => {
  const topic = (id: number, top_at: string | null, found_as: string | null, outlets: number) => ({ id, top_at, found_as, outlets, stories: 0 });
  const topics = [topic(1, null, "en:a", 3), topic(2, null, "en:b", 9), topic(3, null, null, 0), topic(4, "2026-12-27", null, 1), topic(5, "2026-12-28", null, 1)];
  assert.deepEqual(inOrder(topics).map(({ id }) => id), [5, 4, 3, 2, 1]);
});
