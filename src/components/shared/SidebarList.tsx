import type { Article } from "@/data/articles";
import { dictionary, type Locale } from "@/data/dictionary";
import Image from "next/image";
import Link from "next/link";

type SidebarListProps = {
    locale: Locale;
    title?: string;
    articles: Article[];
};

/** A compact ruled list. It becomes two columns by itself when there is room. */
export const SidebarList = ({ locale, title, articles }: SidebarListProps) => {
    const t = dictionary[locale];

    return (
        <section className="@container">
            {title && <h2 className="headline text-2xl lg:text-[28px]">{title}</h2>}
            <ul className="grid gap-x-10 @3xl:grid-cols-2">
                {articles.map((article) => (
                    <li key={article.slug} className="border-b">
                        <Link href={article.href} className="group flex items-center gap-5 py-5">
                            <Image src={article.image} alt="" width={240} height={180} sizes="120px" className="aspect-4/3 w-24 shrink-0 object-cover sm:w-30" />
                            <span>
                                <span className="label block text-xs text-muted">{t.sections[article.section]}</span>
                                <span className="mt-1.5 block font-display text-lg leading-snug font-bold sm:text-xl">
                                    <span className="highlight">{article.title}</span>
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
