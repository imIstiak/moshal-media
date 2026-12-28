"use server";

import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { refreshTopics } from "@/lib/fetch-news";
import { text, type Answer } from "@/lib/form";
import { showChanges } from "@/lib/show-changes";
import type { Scope } from "@/lib/topics";

const topics = () => db().from("topics");
const isScope = (scope: string): scope is Scope => scope === "bangladesh" || scope === "world";

// Every change counts the headlines again, so the home page follows at once and not only after the next fetch.
const finish = async () => {
  await refreshTopics();
  showChanges("stories", "content");
};

/** Adds a topic, or changes the one whose id is in the form. */
export async function saveTopic(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  const scope = text(form, "scope");
  if (!isScope(scope)) return { error: "Choose a list." };

  const read = (locale: "en" | "bn") => {
    const name = text(form, `name_${locale}`).slice(0, 60);
    const words = text(form, `words_${locale}`)
      .split(/[,،\n]/)
      .map((word) => word.trim().slice(0, 60))
      // One letter would match half of all headlines.
      .filter((word) => (word.match(/[\p{L}\p{N}]/gu)?.length ?? 0) > 1);
    return { name, words: words.length || name.length < 2 ? [...new Set(words)].slice(0, 20) : [name] };
  };
  const [en, bn] = [read("en"), read("bn")];
  if (!en.words.length && !bn.words.length) return { error: "Give the topic a name in at least one language." };

  // Without "found_as" it is a person's topic, and the automatic search leaves it alone.
  const topic = { scope, name_en: en.name, name_bn: bn.name, words_en: en.words, words_bn: bn.words, found_as: null };
  const id = Number(text(form, "id"));
  await (id ? topics().update(topic).eq("id", id) : topics().insert(topic)).throwOnError();
  await finish();
  if (id) return { message: "The topic was saved." };
  return { message: "Added. If no headline names it yet, it appears on the home page as soon as one does." };
}

/** "top:3" puts a topic on top of its list, "untop:3", "hide:3" and "show:3" do what they say, "delete:3" removes it. */
export async function changeTopic(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  const [change, id] = text(form, "do").split(":");
  const changes: Record<string, object> = {
    top: { top_at: new Date().toISOString(), hidden: false },
    untop: { top_at: null },
    hide: { hidden: true, top_at: null },
    show: { hidden: false },
  };

  if (change === "delete") await topics().delete().eq("id", Number(id)).throwOnError();
  else if (Object.hasOwn(changes, change)) await topics().update({ ...changes[change], found_as: null }).eq("id", Number(id)).throwOnError();
  await finish();
  if (change === "delete") return { message: "The topic was deleted." };
}

/** Shows a category among the subjects on the home page, or takes it off. */
export async function switchSubject(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  await db().from("categories").update({ on_home: text(form, "on") === "true" }).eq("slug", text(form, "slug")).throwOnError();
  await finish();
}

export async function switchAutomatic(form: FormData): Promise<Answer> {
  await requireAdmin("home");
  const scope = text(form, "scope");
  if (!isScope(scope)) return { error: "Choose a list." };
  await db().from("settings").update({ [`auto_${scope}`]: text(form, "on") === "true" }).eq("id", true).throwOnError();
  await finish();
}
