import { dictionary, type Locale } from "@/data/dictionary";
import { sourceOf } from "@/data/sources";
import { toParagraphs } from "@/lib/article-text";
import type { FullStory } from "@/lib/db";
import Image from "next/image";
import { OutletPhoto } from "./OutletPhoto";

type StoryViewProps = {
    /** The reader's language. The story keeps its own. */
    locale: Locale;
    story: FullStory;
    /** Shown above the headline. */
    category?: React.ReactNode;
};

/** A fetched story: its outlet, its text as far as we may show it, and the way to the original. /admin shows the same as a preview. */
export const StoryView = ({ locale, story, category }: StoryViewProps) => {
    const t = dictionary[locale].news;
    const { title, url, summary, body, image, shown_at, portal } = story;
    const isFull = portal.full_text && body !== "";
    const paragraphs = toParagraphs(isFull ? body : summary);
    const logo = sourceOf(url)?.logo;
    const note = isFull ? t.fullNote : paragraphs.length ? t.summaryNote : t.titleNote;

    return (
        <article>
            <header className="mx-auto max-w-[1000px] py-10 text-center">
                {category}
                <h1 lang={portal.locale} className="headline mt-5 text-[30px] text-balance lg:text-[48px]">
                    {title}
                </h1>
            </header>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y py-4">
                {logo ? <Image {...logo} alt={portal.name} unoptimized className="h-10 w-auto max-w-60 object-contain" /> : <span className="font-bold">{portal.name}</span>}
                <time dateTime={shown_at}>{t.time(shown_at)}</time>
            </div>
            {portal.photos && <OutletPhoto src={image} courtesy={dictionary[locale].courtesy(portal.name)} preload className="relative mx-auto mt-10 aspect-video max-w-[1000px]" />}
            {paragraphs.length > 0 && (
                <div lang={portal.locale} className={`mx-auto max-w-[720px] pt-10 leading-relaxed ${isFull ? "text-lg" : "text-xl"}`}>
                    {paragraphs.map((paragraph, i) => (
                        <p key={i} className="not-first:mt-5">
                            {paragraph}
                        </p>
                    ))}
                </div>
            )}
            <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5 py-10 text-center">
                <p className="note text-muted">{note(portal.name)}</p>
                <a href={url} target="_blank" rel="noopener" className="btn label">
                    {t.original} ↗<span className="sr-only"> ({t.newTab})</span>
                </a>
            </div>
        </article>
    );
};
