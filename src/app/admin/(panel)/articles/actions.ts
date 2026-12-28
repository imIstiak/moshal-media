"use server";

import { randomUUID } from "node:crypto";
import { statuses } from "@/components/shared/AdminUi";
import { dictionary, locales } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { toMinutes, toSlug } from "@/lib/article-text";
import type { Texts } from "@/lib/content";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";

const parts = { title: "headline", excerpt: "summary", alt: "photo description", body: "text" };
const MAX_PHOTO = 3_500_000;

const photos = () => db().storage.from("photos");

const removePhoto = async (image?: string) => {
  if (image) await photos().remove([image]);
};

const isJpeg = async (file: File) => {
  const [a, b, c] = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return a === 0xff && b === 0xd8 && c === 0xff;
};

/** What is still missing before an article can be published. */
const findGaps = (texts: Texts, hasPhoto: boolean) => {
  const missing = locales.map((locale) => ({
    locale,
    gaps: Object.entries(parts).flatMap(([part, name]) => (texts[`${part as keyof typeof parts}_${locale}`] ? [] : [name])),
  }));
  const started = missing.filter(({ gaps }) => gaps.length < Object.keys(parts).length);
  if (!started.length) return "Write the article in at least one language first.";
  const unfinished = started.find(({ gaps }) => gaps.length);
  if (unfinished) return `Not published. The ${dictionary[unfinished.locale].language} version still needs: ${unfinished.gaps.join(", ")}.`;
  if (!hasPhoto) return "Not published. Add a photo first.";
};

export async function saveArticle(form: FormData): Promise<Answer> {
  await requireAdmin("articles");
  const id = Number(text(form, "id"));
  const status = text(form, "status");
  if (!(status in statuses)) return { error: "Unknown status." };

  const texts = Object.fromEntries(
    locales.flatMap((locale) => Object.keys(parts).map((part) => [`${part}_${locale}`, text(form, `${part}_${locale}`)])),
  ) as Texts;
  if (!texts.title_en && !texts.title_bn) return { error: "Write a headline first." };

  const { data: old } = await db().from("articles").select("slug, image, published_at").eq("id", id).maybeSingle().throwOnError();
  if (id && !old) return { error: "Someone deleted this article. Copy your text before you leave this page." };

  const photo = form.get("photo");
  const upload = photo instanceof File && photo.size > 0 ? photo : null;
  if (upload && (upload.size > MAX_PHOTO || !(await isJpeg(upload)))) return { error: "This photo cannot be used. Try another one." };

  const gap = status === "published" && findGaps(texts, Boolean(upload || old?.image));
  if (gap) return { error: gap };
  const credit = text(form, "credit");
  if (status === "published" && !credit) return { error: "Not published. Fill in the photo courtesy: who took the photo, or where it is from." };

  let image = old?.image ?? "";
  if (upload) {
    image = `${randomUUID()}.jpg`;
    const { error } = await photos().upload(image, upload, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw error;
  }

  // The address follows the headline until readers have seen it.
  const slug = old?.published_at ? old.slug : toSlug(texts.title_en) || (old?.slug.startsWith("story-") ? old.slug : `story-${Date.now().toString(36)}`);
  const article = {
    ...texts,
    status,
    image,
    credit,
    section: text(form, "section"),
    author_id: Number(text(form, "author")),
    minutes: Math.max(toMinutes(texts.body_en), toMinutes(texts.body_bn)),
    published_at: old?.published_at ?? (status === "published" ? new Date().toISOString() : null),
    updated_at: new Date().toISOString(),
  };
  const save = (slug: string) => {
    const row = { ...article, slug };
    const articles = db().from("articles");
    // The time check stops two people from overwriting each other's work.
    return (id ? articles.update(row).eq("id", id).eq("updated_at", text(form, "updated_at")) : articles.insert(row)).select("id");
  };

  let { data, error } = await save(slug);
  if (error?.code === "23505") ({ data, error } = await save(`${slug}-${randomUUID().slice(0, 4)}`));
  if (error || !data?.length) {
    if (upload) await removePhoto(image);
    if (error) throw error;
    return { error: "Not saved: someone else changed this article after you opened it. Copy your text, open the article again and add it." };
  }
  if (upload) await removePhoto(old?.image);

  showChanges("content");
  return { message: status === "published" ? "Saved. Readers see this version now." : `Saved under ${statuses[status as keyof typeof statuses].name}. Readers do not see it.` };
}

export async function deleteArticle(form: FormData): Promise<Answer> {
  await requireAdmin("articles");
  const { data } = await db().from("articles").delete().eq("id", Number(text(form, "id"))).select("image").throwOnError();
  await removePhoto(data[0]?.image);
  showChanges("content");
  return { message: "The article was deleted." };
}
