import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Badge, Empty, field, fieldLabel, statuses, Table, time } from "@/components/shared/AdminUi";
import { Filter } from "@/components/shared/Filter";
import { dictionary, hasLocale, locales } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { newsSlug } from "@/lib/article-text";
import { getCategories } from "@/lib/content";
import { db, storyColumns, type Status, type Story } from "@/lib/db";
import { can } from "@/lib/permissions";
import { changeStories } from "../actions";
import { changesFor } from "../changes";
import { SelectionBar } from "../SelectionBar";

const PAGE = 50;

export const metadata: Metadata = { title: "Fetched news" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function NewsPage({ params, searchParams }: PageProps<"/admin/news/[status]">) {
  const [{ role }, { status: address }, search] = await Promise.all([requireAdmin(), params, searchParams]);
  if (!(address in statuses)) notFound();
  const status = address as Status;
  const path = `/admin/news/${status}`;
  const get = (name: string) => String(search[name] ?? "").trim();
  const page = Math.max(1, Math.floor(Number(get("page"))) || 1);

  let query = db().from("stories").select(`${storyColumns}, pins:home_pins(id)`, { count: "exact" }).eq("status", status);
  if (get("text")) query = query.ilike("title", `%${get("text").replace(/[\\%_]/g, "\\$&")}%`);
  if (hasLocale(get("language"))) query = query.eq("portal.locale", get("language"));
  if (get("category")) query = query.eq("section", get("category"));
  if (Number(get("portal"))) query = query.eq("portal_id", Number(get("portal")));

  const [stories, categories, portals] = await Promise.all([
    query
      .order("shown_at", { ascending: false })
      .order("id")
      .range((page - 1) * PAGE, page * PAGE - 1)
      .overrideTypes<(Story & { pins: { id: number }[] })[], { merge: false }>(),
    getCategories("en"),
    db().from("portals").select("id, name, section").order("name").throwOnError(),
  ]);
  // The page no longer exists, for example because its last headline was just moved.
  if (stories.error?.code === "PGRST103") redirect(path);
  if (stories.error) throw stories.error;

  const count = stories.count ?? 0;
  const pageLink = (page: number) =>
    `${path}?${new URLSearchParams([...Object.entries(search).flatMap(([name, value]) => (name === "page" || !value ? [] : [[name, String(value)]])), ["page", String(page)]])}`;
  const nameOf = (section: string) => categories.find(({ slug }) => slug === section)?.name;
  const isEditor = can(role, "news");
  const isPinner = can(role, "home") && status === "published";
  const language = get("language");
  const chosen = [
    get("text") && `“${get("text")}”`,
    hasLocale(language) && dictionary[language].language,
    get("category") && nameOf(get("category")),
    get("portal") && portals.data.find(({ id }) => String(id) === get("portal"))?.name,
  ].filter((text) => typeof text === "string" && text !== "") as string[];

  const changes = changesFor(status);
  const range = `${(page - 1) * PAGE + 1}–${Math.min(page * PAGE, count)} of ${count.toLocaleString("en")}`;

  return (
    <>
      <Filter path={path} chosen={chosen}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={`sm:col-span-2 ${fieldLabel}`}>
            Words in the headline
            <input type="search" name="text" defaultValue={get("text")} className={field} />
          </label>
          <label className={fieldLabel}>
            Language
            <select name="language" defaultValue={language} className={field}>
              <option value="">All languages</option>
              {locales.map((locale) => (
                <option key={locale} value={locale}>
                  {dictionary[locale].language}
                </option>
              ))}
            </select>
          </label>
          <label className={fieldLabel}>
            Category
            <select name="category" defaultValue={get("category")} className={field}>
              <option value="">All categories</option>
              {categories.map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className={`sm:col-span-2 ${fieldLabel}`}>
            Portal
            <select name="portal" defaultValue={get("portal")} className={field}>
              <option value="">All portals</option>
              {portals.data.map(({ id, name, section }) => (
                <option key={id} value={id}>
                  {name} ({nameOf(section)})
                </option>
              ))}
            </select>
          </label>
        </div>
      </Filter>

      {count === 0 ? (
        <Empty>{chosen.length ? "No headlines match this filter." : "Nothing here."}</Empty>
      ) : (
        <ActionForm action={changeStories}>
          {(isEditor || isPinner) && (
            <SelectionBar side={range}>
              {isEditor &&
                changes.map(({ status, name }) => (
                  <ActionButton key={status} name="do" value={status}>
                    {name}
                  </ActionButton>
                ))}
              {isPinner && (
                <>
                  <ActionButton name="do" value="pin-top">
                    Pin to top stories
                  </ActionButton>
                  <ActionButton name="do" value="pin">
                    Pin to headlines
                  </ActionButton>
                </>
              )}
            </SelectionBar>
          )}

          <Table head={["", "Headline", "Category", "Time", ""]}>
            {stories.data.map(({ id, title, url, section, shown_at, portal, pins }) => (
              <tr key={id} className="hover:bg-amber-50">
                <td className="w-10 pr-0!">{(isEditor || isPinner) && <input type="checkbox" name="id" value={id} aria-label={`Select: ${title}`} className="mt-px tick-box" />}</td>
                <td className="min-w-72">
                  <Link href={`${path}/${encodeURIComponent(newsSlug({ id, title }))}`} lang={portal.locale} className="font-medium hover:underline">
                    {title}
                  </Link>
                  <span className="mt-0.5 block text-muted">
                    <a href={url} target="_blank" rel="noopener" aria-label={`${portal.name}: original story, opens in a new tab`} className="hover:underline">
                      {portal.name} ↗
                    </a>{" "}
                    {pins.length > 0 && <Badge tone="wait">Pinned to home page</Badge>}
                  </span>
                </td>
                <td>{nameOf(section)}</td>
                <td className="whitespace-nowrap">{time(shown_at)}</td>
                <td>
                  {isEditor && (
                    <span className="flex justify-end gap-2">
                      {changes.map(({ status, name, short }) => (
                        <ActionButton key={status} name="do" value={`${status}:${id}`} aria-label={`${name}: ${title}`}>
                          {short}
                        </ActionButton>
                      ))}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </ActionForm>
      )}

      {count > PAGE && (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm">
          <span className="text-muted">{range}</span>
          <span className="flex gap-4">
            {page > 1 && (
              <Link href={pageLink(page - 1)} className="underline underline-offset-4">
                Newer
              </Link>
            )}
            {page * PAGE < count && (
              <Link href={pageLink(page + 1)} className="underline underline-offset-4">
                Older
              </Link>
            )}
          </span>
        </nav>
      )}
    </>
  );
}
