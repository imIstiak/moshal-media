"use server";

import { requireAdmin } from "@/lib/admins";
import { toSlug } from "@/lib/article-text";
import { db } from "@/lib/db";
import { isChecked, text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

export async function addCategory(form: FormData): Promise<Answer> {
  await requireAdmin("categories");
  const [name_en, name_bn] = [text(form, "name_en"), text(form, "name_bn")];
  const slug = toSlug(name_en);
  if (!slug || !name_bn) return { error: "Fill in both names. The English one becomes the address, so it needs letters from a to z." };

  const { error } = await db().from("categories").insert({ slug, name_en, name_bn });
  if (error?.code === "23505") return { error: "There is already a category with this address." };
  if (error) throw error;
  showChanges("content", "stories");
  return { message: `${name_en} was added at the end of the menu.` };
}

/** Moves a category one place, with the "up" or "down" button. */
export async function moveCategory(form: FormData): Promise<Answer> {
  await requireAdmin("categories");
  const { data } = await db().from("categories").select("slug").order("position").order("slug").throwOnError();
  const order = data.map((category) => category.slug);
  const from = order.indexOf(text(form, "slug"));
  const to = from + (text(form, "do") === "up" ? -1 : 1);
  if (from < 0 || !order[to]) return { error: "It cannot move further." };
  [order[from], order[to]] = [order[to], order[from]];
  await Promise.all(order.map((slug, position) => db().from("categories").update({ position }).eq("slug", slug).throwOnError()));
  showChanges("content", "stories");
}

export async function saveCategory(form: FormData): Promise<Answer> {
  await requireAdmin("categories");
  const [name_en, name_bn] = [text(form, "name_en"), text(form, "name_bn")];
  if (!name_en || !name_bn) return { error: "Fill in both names." };
  await db().from("categories").update({ name_en, name_bn, visible: isChecked(form, "visible") }).eq("slug", text(form, "slug")).throwOnError();
  showChanges("content", "stories");
  return { message: `${name_en} was saved.` };
}

export async function removeCategory(form: FormData): Promise<Answer> {
  await requireAdmin("categories");
  const [old_slug, new_slug] = [text(form, "slug"), text(form, "target")];
  if (!new_slug || new_slug === old_slug) return { error: "Choose where its news should go." };
  await db().rpc("remove_category", { old_slug, new_slug }).throwOnError();
  showChanges("content", "stories");
  return { message: "The category was deleted. Its news has moved." };
}
