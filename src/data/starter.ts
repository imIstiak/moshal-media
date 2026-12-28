import { dictionary } from "@/data/dictionary";
import type { HomeBlock } from "@/data/home";

// The categories and home page blocks that a new site starts with, as rows for the database. It uses these until the first owner of /admin is made.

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
