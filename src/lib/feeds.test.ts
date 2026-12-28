import assert from "node:assert/strict";
import { test } from "node:test";
import { isAllowed, isInternal, parseFeed } from "./feeds.ts";

const base = "https://news.example/rss.xml";
const rss = (items: string) => `<?xml version="1.0"?><rss version="2.0"><channel><title>Example News</title>${items}</channel></rss>`;
const item = (title: string, link: string, date = "Mon, 28 Dec 2026 10:00:00 GMT") => `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate></item>`;
const first = (xml: string) => parseFeed(xml, base)?.stories[0];

test("reads RSS, newest story first", () => {
  const feed = parseFeed(rss(item("Old", "/old", "Sun, 27 Dec 2026 10:00:00 GMT") + item("New", "/new")), base);
  assert.equal(feed?.name, "Example News");
  assert.deepEqual(feed?.stories.map(({ title }) => title), ["New", "Old"]);
  assert.deepEqual(feed?.stories[0], { title: "New", url: "https://news.example/new", publishedAt: "2026-12-28T10:00:00.000Z" });
});

test("reads RDF, Atom and news sitemaps", () => {
  const date = "2026-12-28T10:00:00Z";
  assert.equal(first(`<rdf:RDF><channel><title>X</title></channel><item><title>A</title><link>https://a.example/1</link><dc:date>${date}</dc:date></item></rdf:RDF>`)?.url, "https://a.example/1");
  assert.equal(first(`<feed><title>X</title><entry><title type="html">A</title><link rel="self" href="/self"/><link href="/story"/><updated>${date}</updated></entry></feed>`)?.url, "https://news.example/story");
  assert.equal(first(`<urlset><url><loc>https://a.example/2</loc><news:news><news:title>খবর</news:title><news:publication_date>${date}</news:publication_date></news:news></url></urlset>`)?.title, "খবর");
});

test("cleans headlines", () => {
  assert.equal(first(rss(item("<![CDATA[ <b>Rice</b> &amp; fish ]]>", "/a")))?.title, "Rice & fish");
  assert.equal(first(rss(item('<a href="/a" hreflang="en">Raw HTML</a>', "/a")))?.title, "Raw HTML");
  assert.equal(first(rss(item("Dhaka&amp;#8217;s day", "/a")))?.title, "Dhaka’s day");
});

test("drops links that could run code, and stories without a date", () => {
  assert.equal(first(rss(item("Bad", "javascript:alert(1)"))), undefined);
  assert.equal(first(rss(item("Undated", "/a", ""))), undefined);
});

test("reads the ways outlets write a time, and takes one without a zone as Bangladesh time", () => {
  for (const date of ["2026-12-28 16:00:00", "2026-12-28T16:00:00", "2026-12-28T16:00:00+06:00", "Mon, 28 Dec 26 16:00:00 +0600", "Mon, 28 Dec 2026 10:00:00 GMT", "2026-12-28T10:00:00.000Z"])
    assert.equal(first(rss(item("A", "/a", date)))?.publishedAt, "2026-12-28T10:00:00.000Z", date);
});

test("is not fooled by an ordinary web page", () => {
  assert.equal(parseFeed("<!DOCTYPE html><html><body><p>Hello</p></body></html>", base), null);
});

test("follows robots.txt", () => {
  const robots = "User-agent: *\nDisallow: /private\nDisallow: /*.xml$\nAllow: /private/feed\n\nUser-agent: OtherBot\nDisallow: /";
  assert.equal(isAllowed(robots, "/feed"), true);
  assert.equal(isAllowed(robots, "/private/a"), false);
  assert.equal(isAllowed(robots, "/private/feed"), true);
  assert.equal(isAllowed(robots, "/rss.xml"), false);
  assert.equal(isAllowed("User-agent: *\nDisallow: /feed$", "/feed/all"), true);
  assert.equal(isAllowed("User-agent: *\nDisallow:", "/feed"), true);
  assert.equal(isAllowed("User-agent: NewsFeedReader\nDisallow: /", "/feed"), false);
});

test("knows addresses inside a private network", () => {
  for (const address of ["127.0.0.1", "10.1.2.3", "192.168.1.1", "169.254.169.254", "::1", "fd00::1", "::ffff:127.0.0.1"]) assert.equal(isInternal(address), true, address);
  for (const address of ["1.1.1.1", "151.101.0.81", "2606:4700::1111"]) assert.equal(isInternal(address), false, address);
});
