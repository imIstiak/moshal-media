import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleFeature, ArticleRow } from "@/components/shared/ArticleRow";
import { CardCarousel } from "@/components/shared/CardCarousel";
import { HeroSlider } from "@/components/shared/HeroSlider";
import { SidebarList } from "@/components/shared/SidebarList";
import { getArticles, photo } from "@/data/articles";
import { dictionary, hasLocale, type SectionSlug } from "@/data/dictionary";
import { sources } from "@/data/sources";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const t = dictionary[locale];
  const articles = getArticles(locale);
  const inSection = (section: SectionSlug) =>
    articles.filter((article) => article.section === section && !article.featured);

  const latest = [...inSection("health"), ...inSection("bangladesh"), ...inSection("tech")];
  const [leadSport, ...moreSports] = inSection("sports");

  return (
    <>
      <h1 className="sr-only">{t.siteName}</h1>
      <HeroSlider locale={locale} articles={articles.filter((article) => article.featured)} />

      <section className="wrap">
        {latest.map((article) => (
          <ArticleRow key={article.slug} locale={locale} article={article} />
        ))}
      </section>

      <div className="wrap">
        <div className="grid border-b-3 border-double lg:grid-cols-2">
          <div className="py-8 lg:border-r lg:pr-10 *:*:*:last:border-0">
            <SidebarList locale={locale} title={t.aroundTheWorld} articles={inSection("world")} />
          </div>
          <section className="flex flex-col items-start py-8 max-lg:border-t-3 max-lg:border-double lg:pl-10">
            <h2 className="teaser text-[34px] text-balance lg:text-[44px]">
              {t.promo.title} <mark className="highlight text-inherit">{t.promo.highlight}</mark>
            </h2>
            <p className="mt-4 max-w-md">{t.promo.text}</p>
            <Link href="#newsletter" className="btn label mt-6">
              {t.promo.button}
            </Link>
            <div className="relative mt-8 aspect-3/2 w-full lg:grow">
              <Image
                src={photo("1495020689067-958852a7765e")}
                alt=""
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </section>
        </div>
      </div>

      <CardCarousel locale={locale} title={t.latestFinance} articles={inSection("finance")} />

      <div className="wrap">
        <ArticleFeature locale={locale} article={leadSport}>
          <h3 className="label mt-6 text-muted">{t.moreSports}</h3>
          <ul className="mt-3 space-y-2">
            {moreSports.map(({ slug, href, title }) => (
              <li key={slug}>
                <Link href={href} className="highlight">
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </ArticleFeature>
        <div className="border-t-3 border-double py-8">
          <SidebarList locale={locale} title={t.sections.economy} articles={inSection("economy")} />
        </div>

        <section className="border-t-3 border-double pt-10 pb-14">
          <h2 className="headline text-center text-[28px] lg:text-[40px]">{t.sources.title}</h2>
          <p className="note mt-3 text-center text-balance text-muted">{t.sources.text}</p>
          <div className="mt-8 grid border-y max-lg:divide-y lg:grid-cols-4 lg:divide-x">
            {(["newspapers", "television", "online", "international"] as const).map((group) => (
              <div key={group} className="py-6 lg:px-6 lg:first:pl-0 lg:last:pr-0">
                <h3 className="label text-muted">{t.sources.groups[group]}</h3>
                <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:max-lg:grid-cols-3 lg:grid-cols-1">
                  {sources[group].map(({ name, href }) => (
                    <li key={href}>
                      <a href={href} className="highlight">
                        {name[locale]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
