import Link from "next/link";
import { Card, Empty, field, fieldLabel } from "@/components/shared/AdminUi";
import { Bars, Columns } from "@/components/shared/Charts";
import { Filter } from "@/components/shared/Filter";
import { requireAdmin } from "@/lib/admins";
import { db, type Status } from "@/lib/db";
import { FIRST_DAY, groupDays, readPeriod, today } from "@/lib/period";
import { getStats } from "@/lib/stats";

// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

const dayName = (day: string, year?: "numeric") => new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year, timeZone: "UTC" });

const span = (first: string, last: string, year?: "numeric") => (first === last ? dayName(first, year) : `${dayName(first, year)} – ${dayName(last, year)}`);

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const [, search] = await Promise.all([requireAdmin(), searchParams]);
  const period = readPeriod(search);
  const countOf = async (table: "stories" | "articles", status: Status) => {
    const query = db().from(table).select("id", { count: "exact", head: true }).eq("status", status);
    const date = table === "stories" ? "shown_at" : status === "draft" ? "updated_at" : "published_at";
    // Bangladesh has no summer time.
    return (await (period ? query.gte(date, `${period.from}T00:00:00+06:00`).lte(date, `${period.to}T23:59:59.999999+06:00`) : query).throwOnError()).count ?? 0;
  };

  const [published, drafts, archived, articles, articleDrafts, stats] = await Promise.all([
    countOf("stories", "published"),
    countOf("stories", "draft"),
    countOf("stories", "archived"),
    countOf("articles", "published"),
    countOf("articles", "draft"),
    getStats(period),
  ]);

  const { size, groups } = groupDays(stats.days);
  const columns = groups.map((days) => {
    const [en, bn] = [days.reduce((sum, { en }) => sum + en, 0), days.reduce((sum, { bn }) => sum + bn, 0)];
    const [first, last] = [days[0].day, days[days.length - 1].day];
    return {
      key: first,
      name: dayName(first),
      value: en + bn,
      note: `${span(first, last)}: ${(en + bn).toLocaleString("en")} headlines: ${en.toLocaleString("en")} English, ${bn.toLocaleString("en")} Bangla`,
    };
  });

  const numbers = [
    {
      name: period ? "Headlines in this period" : "Headlines from today",
      value: (period ? columns : columns.slice(-1)).reduce((sum, { value }) => sum + value, 0),
      href: "/admin/news/published",
    },
    { name: "Published headlines", value: published, href: "/admin/news/published" },
    { name: "Headlines waiting in drafts", value: drafts, href: "/admin/news/draft" },
    { name: "Archived headlines", value: archived, href: "/admin/news/archived" },
    { name: "Our published articles", value: articles, href: "/admin/articles" },
    { name: "Our article drafts", value: articleDrafts, href: "/admin/articles?status=draft" },
  ];

  return (
    <>
      <Filter path="/admin" chosen={period ? [span(period.from, period.to, "numeric")] : []}>
        <div className="grid grid-cols-2 gap-4">
          {([["from", "From"], ["to", "To"]] as const).map(([name, text]) => (
            <label key={name} className={`${fieldLabel} min-w-0`}>
              {text}
              <input type="date" name={name} required min={FIRST_DAY} max={today()} defaultValue={period?.[name]} className={`${field} h-9.5 min-w-0`} />
            </label>
          ))}
        </div>
      </Filter>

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

      <Card title={`Headlines per ${size === 1 ? "day" : size === 7 ? "week" : `${size} days`}`}>
        <Columns items={columns} />
      </Card>

      <Card title="Published by category">
        <Bars shares items={stats.categories} />
      </Card>

      <Card title={period ? "Busiest outlets" : "Busiest outlets, last 7 days"}>
        {stats.portals ? <Bars items={stats.portals} /> : <Empty>{period ? "No headlines in this period." : "No headlines this week."}</Empty>}
      </Card>
    </>
  );
}
