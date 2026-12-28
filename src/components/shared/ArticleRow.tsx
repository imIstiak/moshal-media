import { dictionary, type Locale } from "@/data/dictionary";
import type { Lead } from "@/lib/content";
import Image from "next/image";
import Link from "next/link";
import { LeadPhoto } from "./LeadPhoto";

/** One ruled line in a list of stories. */
export const ArticleRow = ({ article }: { article: Lead }) => {
    const logo = article.poster?.logo;

    return (
        // The title link is stretched over the whole row, so the photo is clickable too.
        <article className="group relative grid grid-cols-[96px_1fr] items-center gap-x-5 border-b py-6 md:grid-cols-[210px_1fr_auto] md:gap-x-10 md:px-5 md:py-9">
            <div className="relative aspect-square overflow-hidden max-md:row-span-2 max-md:self-start md:aspect-3/2">
                <LeadPhoto lead={article} sizes="210px" />
            </div>
            <div>
                <Link href={`/category/${article.section}`} className="label relative z-10 text-muted">
                    <span className="highlight">{article.sectionName}</span>
                </Link>
                {/* The headline style is inside the link: around it, Chrome would block clicks outside the text. */}
                <h3>
                    <Link href={article.href} className="after:absolute after:inset-0">
                        <span className="headline mt-2 block text-[20px] md:text-[32px]">
                            <span className="highlight">{article.title}</span>
                        </span>
                    </Link>
                </h3>
                <p className="note mt-3 line-clamp-4 empty:hidden">{article.excerpt}</p>
                <p className="mt-3 text-sm text-muted">
                    <span className="md:hidden">{article.credits}</span>
                    <span className="max-md:hidden">{article.byline}</span> · <time dateTime={article.date}>{article.time}</time>
                </p>
            </div>
            {article.minutes && (
                <p className="max-md:col-start-2 max-md:mt-1 max-md:text-sm max-md:text-muted md:font-display md:text-xl md:font-bold">
                    {article.minutes}
                </p>
            )}
            {logo && <Image {...logo} alt="" unoptimized className="h-9 w-28 object-contain max-md:hidden" />}
        </article>
    )
}

type ArticleFeatureProps = {
    locale: Locale;
    article: Lead;
    /** Extra content under the story, such as a list of related ones. */
    children?: React.ReactNode;
};

/** One story given a full block: a tall photo beside a large headline. */
export const ArticleFeature = ({ locale, article, children }: ArticleFeatureProps) => {
    const t = dictionary[locale];

    return (
        <article className="grid gap-x-10 gap-y-8 py-10 md:grid-cols-2 lg:grid-cols-[90px_9fr_10fr] lg:py-14">
            <div className="max-lg:hidden">
                <p aria-hidden className="label border-b pb-4 text-xs text-muted">{article.sectionName}</p>
                <p className="label mt-6 text-xs text-muted [writing-mode:vertical-rl]">{article.time}</p>
            </div>
            {/* self-start: a stretched photo would widen its column to keep its shape, and the text would overflow. */}
            <div className="relative aspect-4/5 self-start overflow-hidden max-md:aspect-4/3">
                <LeadPhoto lead={article} sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
            <div className="flex flex-col items-start">
                <p className="label w-full border-b pb-4 text-muted">
                    <Link href={`/category/${article.section}`} className="highlight">
                        {article.sectionName}
                    </Link>
                </p>
                <h2 className="headline mt-6 text-[32px] lg:text-[50px]">
                    <Link href={article.href} className="highlight">
                        {article.title}
                    </Link>
                </h2>
                <p className="note mt-5 text-lg empty:hidden">{article.excerpt}</p>
                <p className="mt-5 text-muted">
                    {article.byline}
                    <span className="lg:hidden"> · {article.time}</span>
                    {article.minutes && ` · ${article.minutes}`}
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
