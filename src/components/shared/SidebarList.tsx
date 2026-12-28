import type { Lead } from "@/lib/content";
import Link from "next/link";
import { LeadPhoto } from "./LeadPhoto";

type SidebarListProps = {
    title?: string;
    articles: Lead[];
};

/** A compact ruled list. It becomes two columns by itself when there is room. */
export const SidebarList = ({ title, articles }: SidebarListProps) => {
    return (
        <section className="@container">
            {title && <h2 className="headline text-2xl lg:text-[28px]">{title}</h2>}
            <ul className="grid gap-x-10 @3xl:grid-cols-2">
                {articles.map((article) => (
                    <li key={article.id} className="border-b">
                        <Link href={article.href} className="group flex items-center gap-5 py-5">
                            <span className="relative block aspect-4/3 w-24 shrink-0 overflow-hidden sm:w-30">
                                <LeadPhoto lead={article} alt="" sizes="120px" />
                            </span>
                            <span>
                                <span className="label block text-xs text-muted">{article.sectionName}</span>
                                <span className="mt-1.5 block font-display text-lg leading-snug font-bold sm:text-xl">
                                    <span className="highlight">{article.title}</span>
                                </span>
                                {(article.poster || article.photo?.courtesy) && <span className="mt-1.5 block text-sm text-muted">{article.credits}</span>}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
