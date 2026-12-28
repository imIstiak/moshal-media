"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admins";
import { toSlug } from "@/lib/article-text";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

/** Adds an author, or changes the one whose id is in the form. */
export async function saveAuthor(form: FormData): Promise<Answer> {
  await requireAdmin("articles");
  const id = Number(text(form, "id"));
  const [name_en, name_bn, bio_en, bio_bn] = ["name_en", "name_bn", "bio_en", "bio_bn"].map((name) => text(form, name));
  if (!name_en || !name_bn) return { error: "Fill in the name in both languages." };

  const author = { name_en, name_bn, bio_en, bio_bn };
  if (id) await db().from("authors").update(author).eq("id", id).throwOnError();
  else {
    const slug = toSlug(name_en) || "author";
    const { data: taken } = await db().from("authors").select("id").eq("slug", slug).maybeSingle().throwOnError();
    await db().from("authors").insert({ ...author, slug: taken ? `${slug}-${randomUUID().slice(0, 4)}` : slug }).throwOnError();
  }
  showChanges("content");
  if (id) redirect("/admin/authors");
  return { message: `${name_en} was added.` };
}

export async function removeAuthor(form: FormData): Promise<Answer> {
  await requireAdmin("articles");
  const { error } = await db().from("authors").delete().eq("id", Number(text(form, "id")));
  if (error?.code === "23503") return { error: "This author still has articles. Give those to another author first." };
  if (error) throw error;
  showChanges("content");
}
