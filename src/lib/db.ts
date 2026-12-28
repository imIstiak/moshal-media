import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Locale } from "@/data/dictionary";
import type { Scope } from "./topics";

export type Portal = {
  id: number;
  name: string;
  feed: string;
  locale: Locale;
  section: string;
  active: boolean;
  /** The outlet lets us show its whole texts. */
  full_text: boolean;
  /** Its feed had more than summaries at the last check. */
  has_text: boolean;
  error: string | null;
  checked_at: string | null;
};

export type Status = "published" | "draft" | "archived";

/** A fetched story, as lists show it. */
export type Story = {
  id: number;
  title: string;
  url: string;
  section: string;
  status: Status;
  shown_at: string;
  portal: Pick<Portal, "name" | "locale">;
};

export const storyColumns = "id, title, url, section, status, shown_at, portal:portals!inner(name, locale)";

/** A fetched story with its text, for its own page. */
export type FullStory = Omit<Story, "portal"> & { summary: string; body: string; portal: Pick<Portal, "name" | "locale" | "full_text"> };

/** Works for every status, so check that the person may see it. */
export const readStory = async (id: number) =>
  (
    await db()
      .from("stories")
      .select("id, title, url, section, status, shown_at, summary, body, portal:portals!inner(name, locale, full_text)")
      .eq("id", id)
      .maybeSingle()
      .overrideTypes<FullStory, { merge: false }>()
      .throwOnError()
  ).data;

/** Something that Bangladesh or the world talks about. See supabase/migrations for what each field means. */
export type Topic = Record<`name_${Locale}`, string> &
  Record<`words_${Locale}`, string[]> & {
    id: number;
    scope: Scope;
    found_as: string | null;
    hidden: boolean;
    top_at: string | null;
    outlets: number;
    stories: number;
    story_ids: number[];
  };

export const isDatabaseSet = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

/** Full access to the database, so for the server only. */
export const db = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false },
    // Next.js would keep every answer for 15 minutes, even into the next build. What readers get is already kept in content.ts, until it changes.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
