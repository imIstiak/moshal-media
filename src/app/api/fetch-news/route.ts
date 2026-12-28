import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { locales } from "@/data/dictionary";
import { fetchNews } from "@/lib/fetch-news";
import { isTimer } from "@/lib/session";

/** Called by the database's timer every 15 minutes (see supabase/migrations). */
export async function POST(request: Request) {
  if (!isTimer(request.headers.get("authorization"))) return new Response("Unauthorized", { status: 401 });

  const result = await fetchNews();
  revalidateTag("stories", "max");
  // The first visit after a change still gets the old page while the new one is made. The site makes that visit to its front page itself, so no reader has to.
  after(() => Promise.all(locales.map(async (locale) => (await fetch(new URL("/", request.url), { headers: { cookie: `locale=${locale}` }, cache: "no-store" })).text())));
  return Response.json(result);
}
