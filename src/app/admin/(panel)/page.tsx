import Link from "next/link";
import nextPackage from "next/package.json";
import { version as reactVersion } from "react";
import { Badge, Card, Empty, Section, statuses, Table, time } from "@/components/shared/AdminUi";
import { Architecture } from "@/components/shared/Architecture";
import { Bars, Columns } from "@/components/shared/Charts";
import { requireAdmin } from "@/lib/admins";
import { db, storyColumns, type Portal, type Status, type Story } from "@/lib/db";
import { fileSize } from "@/lib/numbers";
import { getStats, isLate } from "@/lib/stats";

const countOf = async (table: "stories" | "articles", status: Status) =>
  (await db().from(table).select("id", { count: "exact", head: true }).eq("status", status).throwOnError()).count ?? 0;

const isLocal = /\/\/(127\.0\.0\.1|localhost)[:/]/.test(`${process.env.SUPABASE_URL}/`);

const tableNames: Record<string, string> = {
  stories: "Headlines",
  articles: "Articles",
  authors: "Authors",
  categories: "Categories",
  portals: "News portals",
  home_blocks: "Home page blocks",
  home_pins: "Pinned news",
  admins: "Users",
  roles: "Roles",
  settings: "Settings",
};

/** When something last ran: the time is enough unless it is late. */
const ran = (iso: string) => (isLate(iso) ? time(iso) : `Ran ${time(iso).split(", ")[1]}`);

const dayName = (day: string) => new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const Facts = ({ facts }: { facts: [string, string][] }) => (
  <Table head={["Name", "Now"]}>
    {facts.map(([name, value]) => (
      <tr key={name}>
        <td className="py-2!">{name}</td>
        <td className="py-2! font-medium">{value}</td>
      </tr>
    ))}
  </Table>
);

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const [published, drafts, archived, articles, articleDrafts, settings, portals, newest, stats] = await Promise.all([
    countOf("stories", "published"),
    countOf("stories", "draft"),
    countOf("stories", "archived"),
    countOf("articles", "published"),
    countOf("articles", "draft"),
    db().from("settings").select("auto_publish").single().throwOnError(),
    db().from("portals").select("id, name, active, error, checked_at").overrideTypes<Pick<Portal, "id" | "name" | "active" | "error" | "checked_at">[], { merge: false }>().throwOnError(),
    db().from("stories").select(storyColumns).in("status", ["published", "draft"]).order("shown_at", { ascending: false }).limit(8).overrideTypes<Story[], { merge: false }>().throwOnError(),
    getStats(),
  ]);

  const active = portals.data.filter((portal) => portal.active);
  const broken = active.filter(({ error }) => error);
  const checked = active.flatMap(({ checked_at }) => checked_at ?? []).toSorted().at(-1);

  const { days, tables, database, photos, timer } = stats;
  const rowsOf = (table: string) => tables.find(({ name }) => name === table)?.rows ?? 0;
  const today = days[days.length - 1];

  const numbers = [
    { name: "Headlines from today", value: today.en + today.bn, href: "/admin/news/published" },
    { name: "Published headlines", value: published, href: "/admin/news/published" },
    { name: "Headlines waiting in drafts", value: drafts, href: "/admin/news/draft" },
    { name: "Archived headlines", value: archived, href: "/admin/news/archived" },
    { name: "Our published articles", value: articles, href: "/admin/articles" },
    { name: "Our article drafts", value: articleDrafts, href: "/admin/articles?status=draft" },
  ];

  return (
    <>
      <p className="text-sm text-muted">
        Welcome, {admin.name}. New headlines are {settings.data.auto_publish ? "published automatically" : "waiting in drafts until someone publishes them"}.{" "}
        {checked ? `Last check of the portals: ${time(checked)}.` : "No portal has been checked yet."}
      </p>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {numbers.map(({ name, value, href }) => (
          <li key={name}>
            <Link href={href} className="block h-full border border-black/10 bg-white p-5 transition-colors hover:border-black/40">
              <span className="block text-3xl font-semibold tabular-nums">{value.toLocaleString("en")}</span>
              <span className="mt-1 block text-sm text-muted">{name}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 *:min-w-0 lg:grid-cols-[2fr_1fr]">
        <Card title="Headlines per day" text="By the time they appeared, in the last 14 days. Point at a day for its numbers.">
          <Columns
            items={days.map(({ day, en, bn }) => ({
              key: day,
              name: dayName(day),
              value: en + bn,
              note: `${(en + bn).toLocaleString("en")} headlines: ${en.toLocaleString("en")} English, ${bn.toLocaleString("en")} Bangla`,
            }))}
          />
          <details className="text-sm">
            <summary className="w-fit cursor-pointer underline underline-offset-4">Show as a table</summary>
            <div className="mt-3">
              <Table head={["Day", "English", "Bangla", "Together"]}>
                {days.toReversed().map(({ day, en, bn }) => (
                  <tr key={day} className="tabular-nums">
                    <td>{dayName(day)}</td>
                    <td>{en.toLocaleString("en")}</td>
                    <td>{bn.toLocaleString("en")}</td>
                    <td>{(en + bn).toLocaleString("en")}</td>
                  </tr>
                ))}
              </Table>
            </div>
          </details>
        </Card>
        <Card title="Published by category" text="Headlines that readers see now.">
          <Bars items={stats.categories} />
        </Card>
      </div>

      <Card title="How the site works" text="Every part of the site, what travels between them, and how each one is doing now.">
        <Architecture
          portals={{
            name: "News portals",
            text: "The news feeds of other outlets",
            state: !active.length ? "off" : broken.length ? "wait" : "good",
            now: !active.length ? "All off" : broken.length ? `${broken.length} of ${active.length} fail` : `${active.length} on, all work`,
          }}
          reader={{
            name: "Feed reader",
            text: "Collects titles and links. Part of the Next.js app",
            state: !checked || !active.length ? "off" : isLate(checked) ? "bad" : "good",
            now: !checked ? "Has not run yet" : ran(checked),
          }}
          people={{ name: "You and your team", text: "Owner, editors and other roles", state: "good", now: `${rowsOf("admins")} user${rowsOf("admins") === 1 ? "" : "s"}` }}
          dashboard={{ name: "Dashboard", text: "These pages. Part of the Next.js app", state: "good", now: settings.data.auto_publish ? "Auto-publish on" : "Auto-publish off" }}
          supabase={{
            text: isLocal ? "Runs on this computer" : "Runs in the cloud",
            parts: [
              { name: "Database", text: "News, articles and settings", state: "good", now: "Connected" },
              {
                name: "Timer",
                text: "Starts the feed reader every 15 minutes",
                state: !timer.connected || !timer.last_at ? "off" : timer.failed || isLate(timer.last_at) ? "bad" : "good",
                now: !timer.connected ? "Not set up yet" : !timer.last_at ? "Has not run yet" : timer.failed ? `${timer.failed} failed today` : ran(timer.last_at),
              },
              { name: "Login", text: "Keeps the passwords", state: "good", now: `${rowsOf("admins")} account${rowsOf("admins") === 1 ? "" : "s"}` },
              { name: "Photo storage", text: "Photos of your own articles", state: "good", now: `${photos.count.toLocaleString("en")} files, ${fileSize(photos.bytes)}` },
            ],
          }}
          site={{ name: "Public site", text: "Ready-made pages, made again after every change. Part of the Next.js app", state: "good", now: process.env.VERCEL ? "On Vercel" : "This computer" }}
          readers={{ name: "Readers", text: "They choose their language", state: "good", now: "English, বাংলা" }}
        />
      </Card>

      <div className="grid items-start gap-6 *:min-w-0 lg:grid-cols-[2fr_1fr]">
        <Section title="Database">
          <dl className="mb-4 grid grid-cols-2 gap-px bg-black/10 p-px xl:grid-cols-4">
            {[
              ["Status", <Badge key="" tone="good">Connected</Badge>, `Answered in ${stats.milliseconds} ms`],
              ["Size", fileSize(database.bytes), `${tables.length} tables of the site and Supabase's own`],
              ["Connections", database.connections, `of ${database.max_connections} at most`],
              ["Running since", time(database.started_at), `PostgreSQL ${database.version}`],
            ].map(([name, value, text]) => (
              <div key={String(name)} className="bg-white p-4 text-sm">
                <dt className="text-muted">{name}</dt>
                <dd>
                  <span className="mt-1 block text-base font-semibold">{value}</span>
                  <span className="mt-0.5 block text-xs text-muted">{text}</span>
                </dd>
              </div>
            ))}
          </dl>
          <Table head={["Table", "Rows", "Size"]}>
            {tables.map(({ name, rows, bytes }) => (
              <tr key={name} className="tabular-nums hover:bg-black/2">
                <td className="py-2! font-medium">{tableNames[name] ?? name}</td>
                <td className="py-2!">{rows.toLocaleString("en")}</td>
                <td className="py-2!">{fileSize(bytes)}</td>
              </tr>
            ))}
          </Table>
        </Section>

        <div className="space-y-6">
          <Section title="Storage">
            <Facts
              facts={[
                ["Photos", photos.count.toLocaleString("en")],
                ["Space used", fileSize(photos.bytes)],
                ["Last upload", photos.last_at ? time(photos.last_at) : "None yet"],
                ["Largest allowed photo", "5 MB, JPEG"],
              ]}
            />
          </Section>
          <Section title="Software">
            <Facts
              facts={[
                ["Next.js", nextPackage.version],
                ["React", reactVersion.split("-")[0]],
                ["Node.js", process.versions.node],
                ["PostgreSQL", database.version],
              ]}
            />
          </Section>
        </div>
      </div>

      <div className="grid items-start gap-6 *:min-w-0 lg:grid-cols-[2fr_1fr]">
        <Section title="Newest headlines">
          {newest.data.length ? (
            <Table head={["Headline", "Time", "State"]}>
              {newest.data.map(({ id, title, url, portal, shown_at, status }) => (
                <tr key={id} className="hover:bg-black/2">
                  <td className="min-w-64">
                    <a href={url} target="_blank" rel="noopener" lang={portal.locale} className="font-medium hover:underline">
                      {title}
                    </a>
                    <span className="mt-0.5 block text-muted">{portal.name}</span>
                  </td>
                  <td className="whitespace-nowrap">{time(shown_at)}</td>
                  <td>
                    <Badge tone={statuses[status].tone}>{statuses[status].name}</Badge>
                  </td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty>No headlines yet. Turn on some portals first.</Empty>
          )}
        </Section>

        <div className="space-y-6">
          <Card title="Busiest outlets" text="Headlines in the last 7 days.">
            {stats.portals ? <Bars items={stats.portals} /> : <Empty>No headlines this week.</Empty>}
          </Card>
          <Card title="News portals" side={<Link href="/admin/portals" className="text-sm underline underline-offset-4">Manage</Link>}>
            <p className="text-sm">
              {active.length} of {portals.data.length} are on.
            </p>
            {broken.length > 0 && (
              <ul className="mt-4 space-y-3 text-sm">
                {broken.map(({ id, name, error }) => (
                  <li key={id} className="bg-red-50 p-3 text-red-900">
                    <strong className="font-medium">{name}</strong>
                    <span className="block">{error}</span>
                  </li>
                ))}
              </ul>
            )}
            {active.length > 0 && !broken.length && <p className="mt-2 text-sm text-green-800">All of them work.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
