import type { Article } from "@/data/articles";
import { dictionary, type Locale } from "@/data/dictionary";
import Image from "next/image";
import Link from "next/link";

type ArticleProps = {
    locale: Locale;
    article: Article;
};

/** One ruled line in a list of stories. */
export const ArticleRow = ({ locale, article }: ArticleProps) => {
    const t = dictionary[locale];

    return (
        // The title link is stretched over the whole row, so the photo is clickable too.
        <article className="group relative grid grid-cols-[96px_1fr] items-center gap-x-5 border-b py-6 md:grid-cols-[210px_1fr_auto] md:gap-x-10 md:px-5 md:py-9">
            <Image src={article.image} alt={article.alt} width={420} height={280} sizes="210px" className="aspect-square w-full object-cover max-md:row-span-2 max-md:self-start md:aspect-3/2" />
            <div>
                <Link href={`/category/${article.section}`} className="label relative z-10 text-muted">
                    <span className="highlight">{t.sections[article.section]}</span>
                </Link>
                {/* The headline style is inside the link: around it, Chrome would block clicks outside the text. */}
                <h3>
                    <Link href={article.href} className="after:absolute after:inset-0">
                        <span className="headline mt-2 block text-[20px] md:text-[32px]">
                            <span className="highlight">{article.title}</span>
                        </span>
                    </Link>
                </h3>
                <p className="note mt-3 line-clamp-4">{article.excerpt}</p>
                <p className="mt-3 text-sm text-muted">
                    {t.author(article.author)} · <time dateTime={article.date}>{t.date(article.date)}</time>
                </p>
            </div>
            <p className="max-md:col-start-2 max-md:mt-1 max-md:text-sm max-md:text-muted md:font-display md:text-xl md:font-bold">
                {t.minutes(article.minutes)}
            </p>
        </article>
    )
}

type ArticleFeatureProps = ArticleProps & {
    /** Extra content under the story, such as a list of related ones. */
    children?: React.ReactNode;
};

/** One story given a full block: a tall photo beside a large headline. */
export const ArticleFeature = ({ locale, article, children }: ArticleFeatureProps) => {
    const t = dictionary[locale];

    return (
        <article className="grid gap-x-10 gap-y-8 py-10 md:grid-cols-2 lg:grid-cols-[90px_9fr_10fr] lg:py-14">
            <div className="max-lg:hidden">
                <p aria-hidden className="label border-b pb-4 text-xs text-muted">{t.sections[article.section]}</p>
                <p className="label mt-6 text-xs text-muted [writing-mode:vertical-rl]">{t.date(article.date)}</p>
            </div>
            {/* self-start: a stretched photo would widen its column to keep its shape, and the text would overflow. */}
            <div className="relative aspect-4/5 self-start max-md:aspect-4/3">
                <Image src={article.image} alt={article.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col items-start">
                <p className="label w-full border-b pb-4 text-muted">
                    <Link href={`/category/${article.section}`} className="highlight">
                        {t.sections[article.section]}
                    </Link>
                </p>
                <h2 className="headline mt-6 text-[32px] lg:text-[50px]">
                    <Link href={article.href} className="highlight">
                        {article.title}
                    </Link>
                </h2>
                <p className="note mt-5 text-lg">{article.excerpt}</p>
                <p className="mt-5 text-muted">
                    {t.author(article.author)} · <span className="lg:hidden">{t.date(article.date)} · </span>
                    {t.minutes(article.minutes)}
                </p>
                <p className="label mt-auto w-full pt-8">
                    <Link href={article.href} className="block border-y py-4">
                        <span className="highlight">{t.readStory} →</span>
                    </Link>
                </p>
                {children}
            </div>
        </article>
    )
}
