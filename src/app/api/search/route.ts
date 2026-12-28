import type { NextRequest } from "next/server";
import { hasLocale } from "@/data/dictionary";
import { findStories, fromArticle, getArticles } from "@/lib/content";

// Bangla letters such as "য়" can be typed as one character or two; normalize() makes them match.
const searchable = (text: string) => text.normalize().toLowerCase();

/** Used by the search box in the header. */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  const locale = searchParams.get("locale") ?? "";
  const text = searchable((searchParams.get("text") ?? "").trim().slice(0, 100));
  if (!hasLocale(locale) || !text) return Response.json([]);

  const isMatch = (other: string) => searchable(other).includes(text);
  const [articles, stories] = await Promise.all([getArticles(locale), findStories(locale, text, isMatch)]);
  const ours = articles.filter(({ title, excerpt }) => isMatch(`${title} ${excerpt}`)).map((article) => fromArticle(article, locale));
  return Response.json([...ours, ...stories].slice(0, 30));
}
