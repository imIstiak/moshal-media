import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SidebarList } from "@/components/shared/SidebarList";
import { getArticles } from "@/data/articles";
import { bodies } from "@/data/bodies";
import { dictionary, hasLocale } from "@/data/dictionary";

// The whole page depends on its address, so a click waits for it instead of flashing an empty page.
export const instant = false;
// Built ahead of time. This also gives unknown addresses a real 404 status.
export const ensureStatic = "navigation";

export const generateStaticParams = () => getArticles("en").map(({ slug }) => ({ slug }));

const load = async (params: PageProps<"/[locale]/articles/[slug]">["params"]) => {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const articles = getArticles(locale);
  const article = articles.find((other) => other.slug === slug);
  if (!article) notFound();
  return { locale, article, articles };
};

export async function generateMetadata({ params }: PageProps<"/[locale]/articles/[slug]">): Promise<Metadata> {
  const { article } = await load(params);
  return { title: article.title, description: article.excerpt };
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/articles/[slug]">) {
  const { locale, article, articles } = await load(params);
  const t = dictionary[locale];
  const others = articles.filter((other) => other.slug !== article.slug);
  const readNext = [
    ...others.filter((other) => other.section === article.section),
    ...others.filter((other) => other.section !== article.section),
  ].slice(0, 4);

  return (
    <div className="wrap">
      <article>
        <header className="mx-auto max-w-[1000px] py-10 text-center">
          <Link href={`/${locale}/category/${article.section}`} className="label highlight">
            {t.sections[article.section]}
          </Link>
          <h1 className="headline mt-5 text-[34px] lg:text-[55px]">{article.title}</h1>
          <p className="teaser mx-auto mt-6 max-w-3xl text-xl lg:text-2xl">{article.excerpt}</p>
        </header>
        <p className="flex flex-wrap justify-center gap-x-8 gap-y-1 border-y py-4 text-center">
          <Link href={`/${locale}/authors#${article.authorSlug}`} className="highlight">
            {t.author(article.author)}
          </Link>
          <time dateTime={article.date}>{t.date(article.date)}</time>
          <span>{t.minutes(article.minutes)}</span>
        </p>
        <div className="relative mt-8 aspect-3/2 lg:aspect-video">
          <Image src={article.image} alt={article.alt} fill preload sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
        </div>
        <div className="mx-auto max-w-[1000px] gap-12 py-10 text-lg leading-relaxed md:columns-2 md:[column-rule:1px_solid] lg:py-14 [&:lang(en)>p:first-child]:first-letter:float-left [&:lang(en)>p:first-child]:first-letter:mt-1.5 [&:lang(en)>p:first-child]:first-letter:mr-3 [&:lang(en)>p:first-child]:first-letter:bg-brand [&:lang(en)>p:first-child]:first-letter:px-2 [&:lang(en)>p:first-child]:first-letter:font-display [&:lang(en)>p:first-child]:first-letter:text-[64px] [&:lang(en)>p:first-child]:first-letter:leading-none [&:lang(en)>p:first-child]:first-letter:font-bold">
          {bodies[article.slug]?.[locale].map((paragraph) => (
            <p key={paragraph} className="not-first:mt-5">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
      <div className="border-t-3 border-double pt-8 pb-14">
        <SidebarList locale={locale} title={t.readNext} articles={readNext} />
      </div>
    </div>
  );
}
