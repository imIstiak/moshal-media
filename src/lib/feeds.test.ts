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
  assert.deepEqual(feed?.stories[0], { title: "New", url: "https://news.example/new", publishedAt: "2026-12-28T10:00:00.000Z", summary: "", body: "", image: "" });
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
  assert.equal(first(rss(item("BSS–83 Ministers meet", "/a")))?.title, "Ministers meet");
  assert.equal(first(rss(item("বাসস দেশ-৮০ : বিক্ষোভ", "/a")))?.title, "বিক্ষোভ");
  assert.equal(first(rss(item("BSS turns 55", "/a")))?.title, "BSS turns 55");
});

test("reads the summary as plain text, and a longer text only as the body", () => {
  const story = (inner: string) => first(rss(item("A", "/a").replace("</item>", `${inner}</item>`)));
  const short = story("<description>&lt;p&gt;One &amp;ldquo;two&amp;rdquo;.&lt;/p&gt;&lt;img src=x onerror=alert(1)&gt;&lt;p&gt;Three.&lt;/p&gt; Continue reading...</description>");
  assert.deepEqual([short?.summary, short?.body], ["One “two”.\n\nThree.", ""]);

  const paragraph = `<p>${"A whole sentence. ".repeat(20)}</p>`;
  const long = story(`<content:encoded><![CDATA[<style>p{}</style>${paragraph.repeat(3)}<figure><img><figcaption>Photo</figcaption></figure>]]></content:encoded>`);
  assert.ok(long!.summary.length <= 500 && long!.summary.endsWith("sentence."));
  assert.equal(long?.body.split("\n\n").length, 3);
  assert.doesNotMatch(long!.body, /Photo|[<>]/);
});

test("leaves out what feeds and agencies put around a text", () => {
  const summary = (text: string) => first(rss(item("A", "/a").replace("</item>", `<description>${text}</description></item>`)))?.summary;
  assert.equal(summary("ZCZC BSS-76 NAVY Navy holds seminar DHAKA, Dec 28, 2026 (BSS) &amp;ndash; Bangladesh Navy &amp;amp;quot;today&amp;amp;quot; met."), 'Bangladesh Navy "today" met.');
  assert.equal(summary("PARIS, France, Dec 28, 2026 (BSS/AFP) - Macron spoke."), "Macron spoke.");
  assert.equal(summary("ঢাকা, ২৮ ডিসেম্বর, ২০২৬ (বাসস) : তিনি বলেন।"), "তিনি বলেন।");
  assert.equal(summary("তিনি এ কথা জানান। এতে বলা হয়,... বিস্তারিত"), "তিনি এ কথা জানান। এতে বলা হয়…");
  assert.equal(summary("No one was hurt in the incident Details"), "No one was hurt in the incident");
  assert.equal(summary("In Dhaka, on Dec 28, 2026 - the day it opened - people came."), "In Dhaka, on Dec 28, 2026 - the day it opened - people came.");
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

test("finds the photo of a story, the largest one, and never a sound file", () => {
  const image = (inner: string) => first(rss(item("A", "/a").replace("</item>", `${inner}</item>`)))?.image;
  assert.equal(image('<media:content width="140" url="https://a.example/s.jpg"/><media:content width="700" url="https://a.example/l.jpg?a=1&amp;b=2"/>'), "https://a.example/l.jpg?a=1&b=2");
  assert.equal(image('<media:group><media:content medium="video" url="https://a.example/v.mp4"/><media:content medium="image" url="/i.jpg"/></media:group>'), "https://news.example/i.jpg");
  assert.equal(image('<enclosure url="https://a.example/a.mp3" type="audio/mpeg"/><enclosure url="http://a.example/a.jpg" type="image/jpeg"/>'), "https://a.example/a.jpg");
  assert.equal(image('<description><![CDATA[<img width="150" src="https://a.example/h.jpg?a=1&amp;b=2"> Text]]></description>'), "https://a.example/h.jpg?a=1&b=2");
  assert.equal(image('<enclosure url="https://a.example/a.gif" type="image/jpeg" length="11701729"/>'), "");
  assert.equal(image('<enclosure url="https://substackcdn.com/image/fetch/$s_!y!,f_auto,q_auto:good/https%3A%2F%2Fa.jpg" type="image/jpeg" length="0"/>'), "https://substackcdn.com/image/fetch/$s_!y!,w_1456,c_limit,f_auto,q_auto:good/https%3A%2F%2Fa.jpg");
  assert.equal(image('<description><![CDATA[<img src="javascript:alert(1)"> Text]]></description>'), "");
  assert.equal(image('<media:thumbnail width="240" url="https://ichef.bbci.co.uk/ace/standard/240/x/240/y.jpg"/>'), "https://ichef.bbci.co.uk/ace/standard/1024/x/240/y.jpg");
  assert.equal(image('<media:content url="https://www.tbsnews.net/sites/default/files/styles/big_1/public/images/a.jpg"/>'), "https://www.tbsnews.net/sites/default/files/styles/very_big_1/public/images/a.jpg");
  assert.equal(first(`<urlset><url><loc>https://a.example/2</loc><news:news><news:title>A</news:title><news:publication_date>2026-12-28T10:00:00Z</news:publication_date></news:news><image:image><image:loc>https://a.example/m.jpg</image:loc></image:image></url></urlset>`)?.image, "https://a.example/m.jpg");
});
