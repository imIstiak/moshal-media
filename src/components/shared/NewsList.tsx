import { dictionary, type Locale, type SectionSlug } from "@/data/dictionary";
import { getStories } from "@/lib/db";

type NewsListProps = {
    locale: Locale;
    /** Every section when left out. */
    section?: SectionSlug;
};

/** The newest headlines fetched from other outlets. Each one opens the original story there. */
export const NewsList = async ({ locale, section }: NewsListProps) => {
    const t = dictionary[locale];
    const stories = await getStories(locale, section);
    if (!stories.length) return null;

    return (
        <section className="border-t-3 border-double py-10">
            <h2 className="headline text-[28px] lg:text-[40px]">{t.news.title}</h2>
            <p className="note mt-3 text-muted">{t.news.text}</p>
            <ul className="mt-6 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
                {stories.map(({ id, title, url, shown_at, portal }) => (
                    <li key={id} className="border-t py-5">
                        <h3>
                            <a href={url} target="_blank" rel="noopener" className="group block font-display text-xl leading-snug font-bold">
                                <span className="highlight">{title}</span>
                            </a>
                        </h3>
                        <p className="mt-2 text-sm text-muted">
                            {t.news.source(portal.name)} · <time dateTime={shown_at}>{t.news.time(shown_at)}</time>
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
};
