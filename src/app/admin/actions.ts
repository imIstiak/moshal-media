"use server";

import { refresh, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dictionary, hasLocale } from "@/data/dictionary";
import { db } from "@/lib/db";
import { readFeed } from "@/lib/feeds";
import { fetchNews } from "@/lib/fetch-news";
import { createSession, isPassword, isSession, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/session";

// Actions can be called without the page, so each one checks the login itself.
const requireAdmin = async () => {
  if (!isSession((await cookies()).get(SESSION_COOKIE)?.value)) redirect("/admin");
};

const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

const showChanges = () => {
  updateTag("stories");
  refresh();
};

export async function logIn(form: FormData) {
  if (!isPassword(value(form, "password"))) redirect("/admin?error=password");
  (await cookies()).set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });
  redirect("/admin");
}

export async function logOut() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function addPortal(form: FormData) {
  await requireAdmin();
  const [name, feed, locale, section] = ["name", "feed", "locale", "section"].map((field) => value(form, field));
  const isComplete = name && name.length <= 80 && hasLocale(locale) && section in dictionary.en.sections && form.has("terms");
  // The form can be changed in the browser, so the feed is read once more.
  if (!isComplete || !(await readFeed(feed).catch(() => null))) redirect("/admin?error=portal");

  const { error } = await db().from("portals").insert({ name, feed, locale, section });
  if (error?.code === "23505") redirect("/admin?error=duplicate");
  if (error) throw error;

  await fetchNews();
  updateTag("stories");
  redirect("/admin");
}

/** Switches one portal on or off, or all of them when the form names none. */
export async function switchPortals(form: FormData) {
  await requireAdmin();
  const update = db().from("portals").update({ active: value(form, "active") === "true" });
  await (form.has("id") ? update.eq("id", Number(value(form, "id"))) : update.gt("id", 0)).throwOnError();
  refresh();
}

export async function removePortal(form: FormData) {
  await requireAdmin();
  await db().from("portals").delete().eq("id", Number(value(form, "id"))).throwOnError();
  showChanges();
}

export async function hideStory(form: FormData) {
  await requireAdmin();
  await db()
    .from("stories")
    .update({ hidden: value(form, "hidden") === "true" })
    .eq("id", Number(value(form, "id")))
    .throwOnError();
  showChanges();
}

export async function fetchNow() {
  await requireAdmin();
  await fetchNews();
  showChanges();
}
