import "server-only";
import { starterArticles, starterAuthors, starterBlocks, starterPins } from "@/data/starter";
import { db } from "./db";

export const hasOwner = async () => {
  const { count } = await db()
    .from("admins")
    .select("id, role:roles!inner(is_owner)", { count: "exact", head: true })
    .match({ active: true, "role.is_owner": true })
    .throwOnError();
  return Boolean(count);
};

/** Copies the example content into the database, once. Safe to repeat if it stopped halfway. */
export const addStarterContent = async () => {
  const { data: settings } = await db().from("settings").select("ready").single().throwOnError();
  if (settings.ready) return;

  const { data: authors } = await db().from("authors").upsert(starterAuthors, { onConflict: "slug" }).select("id, slug").throwOnError();
  const { data: articles } = await db()
    .from("articles")
    .upsert(
      starterArticles.map(({ author, ...article }) => ({ ...article, author_id: authors.find(({ slug }) => slug === author)?.id })),
      { onConflict: "slug" },
    )
    .select("id, slug")
    .throwOnError();
  await db().from("home_blocks").upsert(starterBlocks).throwOnError();
  await db()
    .from("home_pins")
    .upsert(
      starterPins.map(({ block, article }, position) => ({ block, position, article_id: articles.find(({ slug }) => slug === article)?.id })),
      { onConflict: "block,article_id" },
    )
    .throwOnError();
  await db().from("settings").update({ ready: true }).eq("id", true).throwOnError();
};
