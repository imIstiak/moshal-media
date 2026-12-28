import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleFeature } from "@/components/shared/ArticleRow";
import { NewsList } from "@/components/shared/NewsList";
import { SidebarList } from "@/components/shared/SidebarList";
import { getArticles } from "@/data/articles";
import { dictionary, hasLocale, type SectionSlug } from "@/data/dictionary";

// The whole page depends on its address, so a click waits for it instead of flashing an empty page.
export const instant = false;
// Built ahead of time. This also gives unknown addresses a real 404 status.
export const ensureStatic = "navigation";

export const generateStaticParams = () => Object.keys(dictionary.en.sections).map((section) => ({ section }));

const load = async (params: PageProps<"/[locale]/category/[section]">["params"]) => {
  const { locale, section } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionary[locale];
  const name = Object.entries(t.sections).find(([slug]) => slug === section)?.[1];
  if (!name) notFound();
  return { locale, section: section as SectionSlug, t, name };
};

export async function generateMetadata({ params }: PageProps<"/[locale]/category/[section]">): Promise<Metadata> {
  const { name } = await load(params);
  return { title: name };
}

export default async function SectionPage({ params }: PageProps<"/[locale]/category/[section]">) {
  const { locale, section, t, name } = await load(params);
  const articles = getArticles(locale);
  const [lead, ...more] = articles.filter((article) => article.section === section);
  const elsewhere = articles.filter((article) => article.section !== section).slice(0, 4);

  return (
    <div className="wrap">
      <h1 className="headline py-10 text-center text-[40px] lg:text-[55px]">{name}</h1>
      <Link href="#newsletter" className="btn label w-full">
        {t.promo.button}
      </Link>
      {/* Wide screens already show the sections in the header. */}
      <nav aria-label={t.sectionsLabel} className="border-b xl:hidden">
        <ul className="flex gap-6 overflow-x-auto py-4 [scrollbar-width:none]">
          {Object.entries(t.sections).map(([slug, title]) => (
            <li key={slug} className="shrink-0">
              <Link
                href={`/category/${slug}`}
                aria-current={slug === section ? "page" : undefined}
                className="label highlight"
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {lead && <ArticleFeature locale={locale} article={lead} />}
      {more.length > 0 && (
        <div className="border-t-3 border-double py-8">
          <SidebarList locale={locale} title={t.moreIn(name)} articles={more} />
        </div>
      )}
      <NewsList locale={locale} section={section} />
      <div className="border-t-3 border-double pt-8 pb-14">
        <SidebarList locale={locale} title={t.elsewhere} articles={elsewhere} />
      </div>
    </div>
  );
}
