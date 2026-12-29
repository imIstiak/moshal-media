import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Headline } from "@/components/shared/NewsList";
import { dictionary, hasLocale } from "@/data/dictionary";
import { getArchive, getCategories } from "@/lib/content";

// The whole page depends on its address, so a click waits for it instead of flashing an empty page.
export const instant = false;
// The first page of each category is built ahead of time, the older ones on their first visit. Unknown addresses get a real 404 status.
export const ensureStatic = "navigation";

export const generateStaticParams = async () => [{ filter: [] }, ...(await getCategories("en")).map(({ slug }) => ({ filter: [slug] }))];

type Props = PageProps<"/[locale]/archive/[[...filter]]">;

/** Reads the address: "/archive", "/archive/sports", "/archive/2" or "/archive/sports/2". */
const load = async (params: Props["params"]) => {
  const { locale, filter = [] } = await params;
  if (!hasLocale(locale)) notFound();
  const categories = await getCategories(locale);
  const current = categories.find(({ slug }) => slug === filter[0]);
  const [page = "1", ...rest] = current ? filter.slice(1) : filter;
  if (!/^[1-9]\d{0,3}$/.test(page) || rest.length) notFound();
  return { locale, categories, current, page: Number(page), t: dictionary[locale].archivePage };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { current, t } = await load(params);
  return { title: current ? `${t.title}: ${current.name}` : t.title };
}

export default async function ArchivePage({ params }: Props) {
  const { locale, categories, current, page, t } = await load(params);
  const { stories, hasMore } = await getArchive(locale, page, current?.slug);
  if (page > 1 && !stories.length) notFound();

  const base = current ? `/archive/${current.slug}` : "/archive";
  const filters = [{ slug: "", name: t.all }, ...categories.filter(({ visible }) => visible)];

  return (
    <div className="wrap pb-14">
      <header className="border-b py-10 text-center">
        <h1 className="headline text-[40px] lg:text-[55px]">{t.title}</h1>
        <p className="teaser mt-3 text-xl lg:text-2xl">{t.text}</p>
      </header>
      <nav aria-label={dictionary[locale].sectionsLabel} className="border-b">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3 py-5">
          {filters.map(({ slug, name }) => (
            <li key={slug}>
              <Link href={slug ? `/archive/${slug}` : "/archive"} aria-current={slug === (current?.slug ?? "") ? "page" : undefined} className="label highlight">
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {!stories.length && <p className="note py-14 text-center text-muted">{dictionary[locale].empty}</p>}
      <ul className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <li key={story.id} className="border-b py-5">
            {!current && <p className="label mb-1.5 text-xs text-muted">{categories.find(({ slug }) => slug === story.section)?.name}</p>}
            <Headline locale={locale} story={story} />
          </li>
        ))}
      </ul>
      {(page > 1 || hasMore) && (
        <nav aria-label={t.pages} className="flex justify-between pt-8">
          {page > 1 && (
            <Link href={page > 2 ? `${base}/${page - 1}` : base} className="label highlight">
              ← {t.newer}
            </Link>
          )}
          {hasMore && (
            <Link href={`${base}/${page + 1}`} className="ml-auto label highlight">
              {t.older} →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
