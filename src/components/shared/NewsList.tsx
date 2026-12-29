import { dictionary, type Locale } from "@/data/dictionary";
import { newsHref } from "@/lib/article-text";
import { getStories, type StoryOptions } from "@/lib/content";
import type { Story } from "@/lib/db";
import Link from "next/link";

/** The headline of a fetched story with its outlet and time. It opens the story's page on this site. */
export const Headline = ({ locale, story, className = "text-xl" }: { locale: Locale; story: Story; className?: string }) => {
    const { source, time } = dictionary[locale].news;

    return (
        <>
            <Link href={newsHref(story)} lang={story.portal.locale} className={`group block font-display leading-snug font-bold ${className}`}>
                <span className="highlight">{story.title}</span>
            </Link>
            <p className="mt-2 text-sm text-muted">
                {source(story.portal.name)} · <time dateTime={story.shown_at} className="whitespace-nowrap">{time(story.shown_at)}</time>
            </p>
        </>
    );
};

/** The newest headlines fetched from other outlets, of every category when no `section` is given. */
export const NewsList = async ({ locale, ...options }: StoryOptions & { locale: Locale }) => {
    const t = dictionary[locale];
    const stories = await getStories(locale, options);
    if (!stories.length) return null;

    return (
        <section className="border-t-3 border-double py-10">
            <h2 className="headline text-[28px] lg:text-[40px]">{t.news.title}</h2>
            <p className="note mt-3 text-muted">{t.news.text}</p>
            <ul className="mt-6 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
                {stories.map((story) => (
                    <li key={story.id} className="border-t py-5">
                        <Headline locale={locale} story={story} />
                    </li>
                ))}
            </ul>
        </section>
    );
};
