import { articles, authors } from "@/data/articles";
import { bodies } from "@/data/bodies";
import { dictionary } from "@/data/dictionary";
import type { HomeBlock, HomePin } from "@/data/home";

// The example content, as rows for the database. The site shows it until the first owner of /admin is made, who gets a copy to work on.

const { en, bn } = dictionary;

// Also on the home page, below the hot topics.
const onHome = new Set(["health", "tech", "sports", "entertainment", "fashion", "arts", "lifestyle", "education"]);

export const starterCategories = Object.entries(en.sections).map(([slug, name_en]) => ({
  slug,
  name_en,
  name_bn: bn.sections[slug as keyof typeof bn.sections],
  visible: true,
  on_home: onHome.has(slug),
}));

export const starterAuthors = Object.entries(authors).map(([slug, author]) => ({
  slug,
  name_en: author.en.name,
  name_bn: author.bn.name,
  bio_en: author.en.bio,
  bio_bn: author.bn.bio,
}));

export const starterArticles = articles.map(({ slug, section, author, date, minutes, image, ...text }, i) => ({
  slug,
  status: "published",
  section,
  author,
  image,
  minutes,
  title_en: text.en.title,
  title_bn: text.bn.title,
  excerpt_en: text.en.excerpt,
  excerpt_bn: text.bn.excerpt,
  alt_en: text.en.alt,
  alt_bn: text.bn.alt,
  body_en: bodies[slug].en.join("\n\n"),
  body_bn: bodies[slug].bn.join("\n\n"),
  // Noon in Dhaka. The seconds keep articles of one day in the order of the list.
  published_at: new Date(Date.parse(`${date}T06:00:00Z`) - i * 1000).toISOString(),
}));

const block = (key: HomeBlock["key"], count: number, section: string | null = null, title_en = "", title_bn = ""): HomeBlock => ({
  key,
  shown: true,
  auto: true,
  hot_first: true,
  count,
  section,
  title_en,
  title_bn,
});

export const starterBlocks = [
  block("flame", 2),
  block("top", 5),
  block("topics", 4),
  block("headlines", 12),
  block("latest", 3),
  block("list", 5, "world", en.aroundTheWorld, bn.aroundTheWorld),
  block("photos", 6, "finance", en.latestFinance, bn.latestFinance),
  block("feature", 4, "sports", en.moreSports, bn.moreSports),
  block("bottom", 5, "economy"),
];

export const starterPins: HomePin[] = [
  ...["the-last-neon-sign-makers", "what-a-wind-farm-means-for-a-small-town"].map((article) => ({ block: "flame" as const, article, story: null })),
  ...articles.filter(({ featured }) => featured).map(({ slug }) => ({ block: "top" as const, article: slug, story: null })),
];
