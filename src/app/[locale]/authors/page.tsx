import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dictionary, hasLocale } from "@/data/dictionary";
import { getArticles, getAuthors } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/authors">): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(locale) ? { title: dictionary[locale].authorsPage.title } : {};
}

export default async function AuthorsPage({ params }: PageProps<"/[locale]/authors">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionary[locale].authorsPage;
  const [articles, all] = await Promise.all([getArticles(locale), getAuthors(locale)]);
  const authors = all.filter(({ slug }) => articles.some(({ authorSlug }) => authorSlug === slug));

  return (
    <div className="wrap pb-14">
      <header className="border-b py-10 text-center">
        <h1 className="headline text-[40px] lg:text-[55px]">{t.title}</h1>
        <p className="teaser mt-3 text-xl lg:text-2xl">{t.text}</p>
      </header>
      {!authors.length && <p className="note py-14 text-center text-muted">{dictionary[locale].empty}</p>}
      <ul className="grid md:grid-cols-2 md:gap-x-10">
        {authors.map(({ slug, name, bio }) => (
          <li key={slug} id={slug} className="flex scroll-mt-14 items-start gap-6 border-b py-10">
            <span
              aria-hidden
              className="grid size-20 shrink-0 place-content-center rounded-full border bg-brand font-display text-4xl font-bold lg:size-24"
            >
              {name[0]}
            </span>
            <div>
              <h2 className="headline text-2xl lg:text-[28px]">{name}</h2>
              <p className="note mt-2">{bio}</p>
              <h3 className="label mt-6 text-muted">{t.stories}</h3>
              <ul className="mt-3 space-y-2">
                {articles
                  .filter((article) => article.authorSlug === slug)
                  .slice(0, 3)
                  .map(({ slug, href, title }) => (
                    <li key={slug}>
                      <Link href={href} className="highlight">
                        {title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
