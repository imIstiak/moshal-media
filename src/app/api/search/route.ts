import type { NextRequest } from "next/server";
import { hasLocale } from "@/data/dictionary";
import { getArticles } from "@/lib/content";

// Bangla letters such as "য়" can be typed as one character or two; normalize() makes them match.
const searchable = (text: string) => text.normalize().toLowerCase();

/** Used by the search box in the header. */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  const locale = searchParams.get("locale") ?? "";
  const text = searchable((searchParams.get("text") ?? "").trim());
  if (!hasLocale(locale) || !text) return Response.json([]);

  const articles = await getArticles(locale);
  return Response.json(articles.filter(({ title, excerpt }) => searchable(`${title} ${excerpt}`).includes(text)).slice(0, 30));
}
