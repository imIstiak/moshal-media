import { XMLParser } from "fast-xml-parser";
import { lookup } from "node:dns/promises";
import { BlockList } from "node:net";

/** Reads news feeds from the open internet. Everything that comes in here is untrusted. */

/**
 * `body` is only there when the feed has more than the summary. Both are plain text with an empty line between paragraphs.
 * `image` is the address of the photo, or empty.
 */
export type FeedStory = { title: string; url: string; publishedAt: string; summary: string; body: string; image: string };

const AGENT = "NewsFeedReader";
const TIMEOUT = 10_000;
const MAX_BYTES = 5_000_000;
const MAX_REDIRECTS = 5;
const NEWEST = 50;
const MAX_SUMMARY = 500;
const MAX_BODY = 30_000;
const MAX_PHOTO = 2_000_000;
const MAX_AGE = 3 * 24 * 60 * 60 * 1000;

// Addresses inside a private network, which a feed address must never reach.
const internal = new BlockList();
for (const [network, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]] as const)
  internal.addSubnet(network, bits);
for (const [network, bits] of [["::", 127], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as const)
  internal.addSubnet(network, bits, "ipv6");

export const isInternal = (address: string) => internal.check(address, address.includes(":") ? "ipv6" : "ipv4");

const readBody = async (response: Response) => {
  if (!response.body) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Error("The page is too large.");
    chunks.push(chunk);
  }
  const charset = /charset=["']?([\w-]+)/i.exec(response.headers.get("content-type") ?? "")?.[1];
  try {
    return new TextDecoder(charset).decode(Buffer.concat(chunks));
  } catch {
    return Buffer.concat(chunks).toString();
  }
};

/** Fetches a public https page. Each redirect is checked again, since it could point anywhere. */
const load = async (address: string | URL) => {
  let url = new URL(address);
  const signal = AbortSignal.timeout(TIMEOUT);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (url.protocol === "http:") url.protocol = "https:";
    if (url.protocol !== "https:" || url.port) throw new Error("Only ordinary https addresses are allowed.");
    // shortcut: the name is looked up again by fetch, so a hostile DNS server could still switch the address in between. Pin the address if people other than the admin can ever add feeds.
    const addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ""), { all: true }).catch(() => {
      throw new Error(`${url.hostname} was not found.`);
    });
    if (addresses.some(({ address }) => isInternal(address))) throw new Error("This address is not on the public internet.");

    const response = await fetch(url, {
      signal,
      redirect: "manual",
      cache: "no-store",
      headers: { "user-agent": `${AGENT}/1.0`, accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8" },
    }).catch((error: Error) => {
      throw new Error(error.name === "TimeoutError" ? `${url.hostname} took too long to answer.` : `${url.hostname} could not be reached safely.`);
    });

    const next = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && next) {
      await response.body?.cancel();
      url = new URL(next, url);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`${url.hostname} refused the request (${response.status}).`);
    }
    return { text: await readBody(response), url };
  }
  throw new Error("Too many redirects.");
};

/** Whether a robots.txt pattern covers a path: "*" stands for anything and a "$" at the end for the end of the path. */
const covers = (pattern: string, path: string) => {
  const parts = pattern.replace(/\$$/, "").split("*");
  if (!path.startsWith(parts[0])) return false;
  let at = parts[0].length;
  for (const part of parts.slice(1)) {
    const found = path.indexOf(part, at);
    if (found < 0) return false;
    at = found + part.length;
  }
  return !pattern.endsWith("$") || (parts.length > 1 ? path.endsWith(parts.at(-1)!) : at === path.length);
};

/** Whether a robots.txt lets us read a path: the group for us, or else for everyone, and in it the longest matching rule. */
export const isAllowed = (robots: string, path: string) => {
  const groups: { agents: string[]; rules: { allow: boolean; pattern: string }[] }[] = [];
  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line) ?? [];
    if (!key) continue;
    let group = groups.at(-1);
    if (key.toLowerCase() === "user-agent") {
      if (!group || group.rules.length) groups.push((group = { agents: [], rules: [] }));
      group.agents.push(value.trim().toLowerCase());
    } else group?.rules.push({ allow: key.toLowerCase() === "allow", pattern: value.trim() });
  }

  const named = (agent: string) => groups.filter(({ agents }) => agents.includes(agent));
  const ours = named(AGENT.toLowerCase());
  const matches = (ours.length ? ours : named("*"))
    .flatMap(({ rules }) => rules)
    .filter(({ pattern }) => pattern && covers(pattern, path))
    .sort((a, b) => b.pattern.length - a.pattern.length || Number(b.allow) - Number(a.allow));
  return matches[0]?.allow ?? true;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  parseTagValue: false,
  htmlEntities: true,
  isArray: (name) => ["item", "entry", "url", "link"].includes(name),
});

// A tag with attributes or tags inside is parsed into an object. Attribute names start with "@".
const text = (value: unknown): string =>
  typeof value === "object" && value !== null
    ? Object.entries(value).map(([name, inner]) => (name.startsWith("@") ? "" : text(inner))).join(" ")
    : String(value ?? "");

const entities: Record<string, string> = { quot: '"', apos: "'", amp: "&", nbsp: " ", lt: "<", gt: ">", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…", zwj: "\u200d", zwnj: "\u200c", lrm: "", rlm: "" };

const decode = (html: string) =>
  html
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => String.fromCodePoint(Math.min(Number(code.replace(/^x/i, "0x")), 0x10ffff)))
    .replace(/&([a-z]+);/g, (whole, name: string) => entities[name] ?? whole);

// Some feeds encode their text two or three times. The parser has undone the first.
const withoutTags = (html: string) => decode(decode(html.replace(/<[^>]+>/g, "")));

const cleanTitle = (value: unknown) =>
  withoutTags(text(value).slice(0, 2000))
    .replace(/\s+/g, " ")
    .trim()
    // The national agency sometimes leaves its number in: "BSS–83 Ministers meet", "বাসস দেশ-৮০ : ".
    .replace(/^(BSS|বাসস)( \S{1,20}?)? ?[-–] ?\d+ ?:? ?(?=\S)/, "")
    .replace(/^বাসস( \S{1,20}?)? ?[-–] ?[০-৯]+ ?:? ?(?=\S)/, "")
    .slice(0, 300);

/** Turns the HTML of a feed into plain paragraphs. */
const toPlain = (value: unknown) =>
  withoutTags(
    text(value)
      .slice(0, MAX_BODY * 4)
      .replace(/<(head|style|script|figure|footer|iframe)\b[\s\S]*?<\/\1>/gi, "")
      // Outside of tags, a line break in HTML is only a space.
      .replace(/\s+/g, " ")
      .replace(/<(br|\/?(p|div|li|ul|ol|h\d|blockquote|tr))\b[^>]*>/gi, "\n"),
  )
    // How the national agency opens its reports: "ZCZC BSS-82 … DHAKA, Dec 28, 2026 (BSS) – ".
    .replace(/^\s*(ZCZC[\s\S]{0,600}?)?[A-Z][A-Za-z ,.'’-]{1,60}, [A-Z][a-z]{2,8}\.? \d{1,2}, 20\d\d\s*(\([^)]{1,30}\))?\s*[-–—:]+/, "")
    .replace(/^[^()]{1,60}\((বাসস|BSS)[^)]{0,20}\)\s*[-–—:]+/, "")
    .replace(/^[\s–—-]+/, "")
    // The links to the rest that some feeds put at the end.
    .replace(/(Continue reading\.*|Read more\.*|বিস্তারিত|The post .{1,300} appeared first on .{1,100}\.?)\s*$/i, "")
    .replace(/ Details\s*$/, "")
    .replace(/[,\s]*\.{3}\s*$/, "…")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n")
    .slice(0, MAX_BODY);

/** Cuts a long text after its last whole sentence that fits. */
const toSummary = (plain: string) => {
  if (plain.length <= MAX_SUMMARY) return plain;
  const start = plain.slice(0, MAX_SUMMARY);
  return /^[\s\S]*[.!?।](?=\s)/.exec(start)?.[0] ?? `${start.replace(/\s+\S*$/, "")}…`;
};

const toDate = (value: unknown) => {
  // "28 Dec 26" is not understood, "28 Dec 2026" is.
  let written = text(value).trim().replace(/( [a-z]{3}) (\d\d) /i, "$1 20$2 ");
  // A time without a zone comes from an outlet in Bangladesh; elsewhere they all name one.
  if (/\d:\d\d/.test(written) && !/([+-]\d\d:?\d\d|[a-z]+)$/i.test(written)) written = `${written.replace("T", " ")} +06:00`;
  const date = new Date(written);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const toLink = (value: unknown, base: string) => {
  const url = URL.parse(text(value).trim(), base);
  // Anything else, such as "javascript:", would run when a reader clicks the headline.
  if (!url || !/^https?:$/.test(url.protocol)) return null;
  url.hash = "";
  return url.href;
};

type Node = Record<string, unknown>;
const list = (value: unknown) => (Array.isArray(value) ? (value as Node[]) : []);
/** Tags that may be there once or several times. */
const nodes = (value: unknown) => [value].flat().filter((node) => typeof node === "object" && node !== null) as Node[];

/** The address of a story's photo: the largest in the tags that feeds have for it, or else the first in its HTML. */
const toImage = (item: Node, html: string, base: string) => {
  const tags = (name: string) => [item, ...nodes(item["media:group"])].flatMap((node) => nodes(node[name]));
  // Readers load it from there as it is, and an animation can have 12 MB.
  const isPhoto = (tag: Node) => /^image/.test(String(tag["@medium"] ?? tag["@type"] ?? "image")) && Number(tag["@length"] ?? tag["@fileSize"] ?? 0) < MAX_PHOTO;
  const largest = (name: string) => tags(name).filter(isPhoto).toSorted((a, b) => Number(b["@width"] ?? 0) - Number(a["@width"] ?? 0))[0]?.["@url"];
  const found =
    largest("media:content") ??
    largest("enclosure") ??
    tags("image:image")[0]?.["image:loc"] ??
    largest("media:thumbnail") ??
    decode(/<img\b[^>]{0,2000}?\ssrc=["']?([^"'\s>]+)/i.exec(html)?.[1] ?? "");

  return (found && toLink(found, base) || "")
    .replace(/^http:/, "https:")
    // Some systems put a small copy or the original in the feed, and have the same photo in the size for a page.
    .replace(/(?<=^https:\/\/ichef\.bbci\.co\.uk\/ace\/standard\/)240(?=\/)/, "1024")
    .replace(/(?<=\/contents\/cache\/images\/)300x300x1(?=\/)/, "1100x618x1")
    .replace(/(?<=^https:\/\/www\.tbsnews\.net\/sites\/default\/files\/styles\/)big_1(?=\/)/, "very_big_1")
    .replace(/(?<=^https:\/\/substackcdn\.com\/image\/fetch\/[^/]*,)(?=f_auto,)/, "w_1456,c_limit,");
};

/** Reads RSS, RDF, Atom and Google News sitemaps. Returns null when the text is none of them. */
export const parseFeed = (xml: string, base: string): { name: string; stories: FeedStory[] } | null => {
  let root;
  try {
    root = parser.parse(xml);
  } catch {
    return null;
  }

  const channel = root.rss?.channel ?? root["rdf:RDF"]?.channel;
  const raw = [
    ...list(root.rss?.channel?.item ?? root["rdf:RDF"]?.item).map((item) => ({
      item,
      title: item.title,
      link: list(item.link)[0] ?? item.guid,
      date: item.pubDate ?? item["dc:date"],
      short: item.description,
      long: item["content:encoded"],
    })),
    ...list(root.feed?.entry).map((entry) => ({
      item: entry,
      title: entry.title,
      link: (list(entry.link).find((link) => (link["@rel"] ?? "alternate") === "alternate") ?? {})["@href"],
      date: entry.published ?? entry.updated,
      short: entry.summary,
      long: entry.content,
    })),
    ...list(root.urlset?.url)
      .filter((entry) => entry["news:news"])
      .map((entry) => {
        const news = entry["news:news"] as Node;
        return { item: entry, title: news["news:title"], link: entry.loc, date: news["news:publication_date"], short: "", long: "" };
      }),
  ];
  if (!channel && !root.feed && !raw.length) return null;

  const stories = raw.flatMap(({ item, title, link, date, short, long }) => {
    const texts = [toPlain(short), toPlain(long)];
    const summary = toSummary(texts[0] || texts[1]);
    const body = texts[0].length > texts[1].length ? texts[0] : texts[1];
    const image = toImage(item, text(long) + text(short), base);
    const story = { title: cleanTitle(title), url: toLink(link, base), publishedAt: toDate(date), summary, body: body.length > MAX_SUMMARY ? body : "", image };
    // Without a date we could be passing off an old story as news.
    return story.title && story.url && story.publishedAt ? [story as FeedStory] : [];
  });
  stories.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const sitemapName = ((list(root.urlset?.url)[0]?.["news:news"] as Node | undefined)?.["news:publication"] as Node | undefined)?.["news:name"];
  return { name: cleanTitle(channel?.title ?? root.feed?.title ?? sitemapName), stories: stories.slice(0, NEWEST) };
};

const robotsFor = (url: URL) => load(new URL("/robots.txt", url)).then(({ text }) => text, () => "");

/** The stories of the last three days in a feed. Throws an error the admin can understand. */
export const readFeed = async (address: string) => {
  const url = new URL(address);
  if (!isAllowed(await robotsFor(url), url.pathname + url.search)) throw new Error(`${url.hostname} asks automatic readers to stay away from this feed.`);
  const page = await load(url);
  const feed = parseFeed(page.text, page.url.href);
  if (!feed) throw new Error("This address is not a news feed.");
  const stories = feed.stories.filter(({ publishedAt }) => Date.parse(publishedAt) > Date.now() - MAX_AGE);
  if (!stories.length) throw new Error("The feed has no stories from the last three days.");
  return { ...feed, stories };
};

const COMMON_PATHS = ["/feed", "/rss.xml", "/rss", "/rss/rss.xml", "/feed.xml", "/news_sitemap.xml", "/news-sitemap.xml"];

/** Finds the feed of a portal from its address, which may also be the address of a feed itself. */
export const findFeed = async (address: string) => {
  const start = URL.parse(address.includes("://") ? address : `https://${address}`);
  if (!start) throw new Error("This is not a web address.");
  const page = await load(start);
  if (parseFeed(page.text, page.url.href)) return { feed: page.url.href, ...(await readFeed(page.url.href)) };

  const announced = [...page.text.matchAll(/<link\b[^>]{0,1000}>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => /type=["']?application\/(rss|atom)\+xml/i.test(tag))
    .flatMap((tag) => /href=["']?([^"'\s>]+)/i.exec(tag)?.[1].replaceAll("&amp;", "&") ?? []);
  const candidates = new Set([...announced.slice(0, 3), ...COMMON_PATHS].flatMap((path) => URL.parse(path, page.url)?.href ?? []));

  // One at a time, to go easy on the site.
  for (const feed of candidates) {
    const found = await readFeed(feed).catch(() => null);
    if (found) return { feed, ...found };
  }
  throw new Error(`No news feed was found on ${page.url.hostname}. If you know its address, paste that instead.`);
};
