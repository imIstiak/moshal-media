import { revalidateTag } from "next/cache";
import { fetchNews } from "@/lib/fetch-news";
import { isTimer } from "@/lib/session";

/** Called by the database's timer every 15 minutes (see supabase/migrations). */
export async function POST(request: Request) {
  if (!isTimer(request.headers.get("authorization"))) return new Response("Unauthorized", { status: 401 });

  const result = await fetchNews();
  if (result.changed) revalidateTag("stories", "max");
  return Response.json(result);
}
