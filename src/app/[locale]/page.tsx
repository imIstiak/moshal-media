import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleFeature, ArticleRow } from "@/components/shared/ArticleRow";
import { CardCarousel } from "@/components/shared/CardCarousel";
import { HeroSlider } from "@/components/shared/HeroSlider";
import { HotTopics } from "@/components/shared/HotTopics";
import { KeepFresh } from "@/components/shared/KeepFresh";
import { NewsList } from "@/components/shared/NewsList";
import { SidebarList } from "@/components/shared/SidebarList";
import { SourceTapes } from "@/components/shared/SourceTapes";
import { photo } from "@/data/articles";
import { dictionary, hasLocale } from "@/data/dictionary";
import { getHome } from "@/lib/content";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const t = dictionary[locale];
  const { show, hot, headlines } = await getHome(locale);
  const top = show("top").items;
  const list = show("list");
  const photos = show("photos");
  const feature = show("feature");
  const bottom = show("bottom");
  const [lead, ...more] = feature.items;

  return (
    <>
      <KeepFresh />
      <h1 className="sr-only">{t.siteName}</h1>
      {top.length > 0 && <HeroSlider locale={locale} articles={top} />}

      <div className="wrap">
        <HotTopics locale={locale} topics={hot} />
        {headlines && <NewsList locale={locale} {...headlines} />}
      </div>

      <section className="wrap">
        {show("latest").items.map((article) => (
          <ArticleRow key={article.slug} locale={locale} article={article} />
        ))}
      </section>

      <div className="wrap">
        <div className={`grid border-b-3 border-double ${list.items.length ? "lg:grid-cols-2" : ""}`}>
          {list.items.length > 0 && (
            <div className="py-8 lg:border-r lg:pr-10 *:*:*:last:border-0">
              <SidebarList title={list.title} articles={list.items} />
            </div>
          )}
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

      {photos.items.length > 0 && <CardCarousel locale={locale} title={photos.title ?? t.topStories} articles={photos.items} />}

      <div className="wrap">
        {lead && (
          <ArticleFeature locale={locale} article={lead}>
            {more.length > 0 && (
              <>
                <h3 className="label mt-6 text-muted">{feature.title ?? t.readNext}</h3>
                <ul className="mt-3 space-y-2">
                  {more.map(({ slug, href, title }) => (
                    <li key={slug}>
                      <Link href={href} className="highlight">
                        {title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </ArticleFeature>
        )}
        {bottom.items.length > 0 && (
          <div className="border-t-3 border-double py-8">
            <SidebarList title={bottom.title} articles={bottom.items} />
          </div>
        )}
      </div>

      <section className="pb-14">
        <div className="wrap">
          <div className="border-t-3 border-double pt-10 pb-8">
            <h2 className="headline text-center text-[28px] lg:text-[40px]">{t.sources.title}</h2>
            <p className="note mt-3 text-center text-balance text-muted">{t.sources.text}</p>
          </div>
        </div>
        <SourceTapes locale={locale} />
      </section>
    </>
  );
}
