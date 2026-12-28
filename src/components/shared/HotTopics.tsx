import { dictionary, type Locale } from "@/data/dictionary";
import type { getHome } from "@/lib/content";
import type { Story } from "@/lib/db";
import Link from "next/link";
import { Headline } from "./NewsList";

type HotTopicsProps = { locale: Locale; topics: Awaited<ReturnType<typeof getHome>>["hot"] };

const Name = ({ children }: { children: string }) => <mark className="paper inline-block bg-brand px-2.5 py-0.5 text-sm font-bold text-ink">{children}</mark>;

type TopicProps = { locale: Locale; stories: Story[]; children: React.ReactNode; leadClass: string; moreClass: string };

/** One topic: its name, its first headline, and the others smaller. */
const Topic = ({ locale, stories: [lead, ...more], children, leadClass, moreClass }: TopicProps) => (
    <li className="border-t py-6">
        <h4>{children}</h4>
        <div className="mt-3">
            <Headline locale={locale} story={lead} className={leadClass} />
        </div>
        {more.length > 0 && (
            <ul className={`mt-5 grid gap-x-8 gap-y-5 ${moreClass}`}>
                {more.map((story) => (
                    <li key={story.id}>
                        <Headline locale={locale} story={story} className="text-base" />
                    </li>
                ))}
            </ul>
        )}
    </li>
);

/** What Bangladesh and the world talk about, side by side, then the news of single subjects. Chosen in /admin/topics, automatically or by hand. */
export const HotTopics = ({ locale, topics }: HotTopicsProps) => {
    const t = dictionary[locale].hotTopics;
    const lists = (["bangladesh", "world"] as const).filter((scope) => topics[scope].length);
    if (!lists.length && !topics.subjects.length) return null;

    return (
        <section className="border-t-3 border-double py-10">
            <h2 className="headline text-[28px] lg:text-[40px]">{t.title}</h2>
            <p className="note mt-3 text-muted">{t.text}</p>
            {lists.length > 0 && (
                <div className={`mt-8 grid gap-y-10 *:min-w-0 ${lists.length > 1 ? "lg:grid-cols-2 lg:*:first:border-r lg:*:first:pr-10 lg:*:last:pl-10" : ""}`}>
                    {lists.map((scope) => (
                        <section key={scope}>
                            <h3 className="label">{t.lists[scope]}</h3>
                            <ul className="mt-4">
                                {topics[scope].map(({ id, name, stories }) => (
                                    <Topic key={id} locale={locale} stories={stories} leadClass="text-xl lg:text-2xl" moreClass="sm:grid-cols-2">
                                        <Name>{name}</Name>
                                    </Topic>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}
            {topics.subjects.length > 0 && (
                <section className="mt-8">
                    <h3 className="label">{t.lists.subjects}</h3>
                    <ul className="mt-4 grid gap-x-8 *:min-w-0 sm:grid-cols-2 lg:grid-cols-4">
                        {topics.subjects.map(({ slug, name, stories }) => (
                            <Topic key={slug} locale={locale} stories={stories} leadClass="text-xl" moreClass="">
                                <Link href={`/category/${slug}`} className="hover:underline">
                                    <Name>{name}</Name>
                                </Link>
                            </Topic>
                        ))}
                    </ul>
                </section>
            )}
        </section>
    );
};
