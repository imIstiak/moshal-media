import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale, SectionSlug } from "@/data/dictionary";

export type Portal = {
  id: number;
  name: string;
  feed: string;
  locale: Locale;
  section: SectionSlug;
  active: boolean;
  error: string | null;
  checked_at: string | null;
};

export type Story = { id: number; title: string; url: string; shown_at: string; hidden: boolean; portal: { name: string } };

export const isDatabaseSet = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

/** Full access to the database, so for the server only. */
export const db = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

/** The newest headlines in a language. Kept until the next fetch brings something new. */
export const getStories = async (locale: Locale, section?: SectionSlug, count = 12): Promise<Story[]> => {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");

  if (!isDatabaseSet()) return [];
  let query = db()
    .from("stories")
    .select("id, title, url, shown_at, hidden, portal:portals!inner(name)")
    .eq("hidden", false)
    .eq("portal.locale", locale);
  if (section) query = query.eq("portal.section", section);
  // An error is thrown on purpose: visitors then keep getting the last good page instead of an empty list.
  const { data } = await query.order("shown_at", { ascending: false }).limit(count).overrideTypes<Story[], { merge: false }>().throwOnError();
  return data;
};
