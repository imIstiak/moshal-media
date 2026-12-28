"use client";

import { dictionary, type Locale } from "@/data/dictionary";
import type { Lead } from "@/lib/content";
import { motion } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { LeadPhoto } from "./LeadPhoto";

type CardCarouselProps = {
    locale: Locale;
    title: string;
    articles: Lead[];
};

const GAP = 24;
const MotionLink = motion.create(Link);

export const CardCarousel = ({ locale, title, articles }: CardCarouselProps) => {
    const t = dictionary[locale];
    const track = useRef<HTMLUListElement>(null);

    // A native scroller, so touch swipes and keyboard focus work; the arrows wrap at either end.
    // Without "overflow-y-hidden", Bangla text that is a pixel too tall makes it scroll up and down as well, and the page gets stuck on it.
    const slide = (direction: 1 | -1) => {
        const list = track.current;
        if (!list?.firstElementChild) return;
        const end = list.scrollWidth - list.clientWidth;
        const step = list.firstElementChild.clientWidth + GAP;
        const atEdge = direction === 1 ? list.scrollLeft >= end - 1 : list.scrollLeft <= 0;
        list.scrollTo({ left: atEdge ? (direction === 1 ? 0 : end) : list.scrollLeft + direction * step });
    };

    return (
        <section className="wrap">
            <div className="border-b-3 border-double py-10">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="headline text-[28px] lg:text-[40px]">{title}</h2>
                    <div className="flex gap-2.5">
                        {([-1, 1] as const).map((direction) => (
                            <button
                                key={direction}
                                type="button"
                                aria-label={direction === 1 ? t.nextStories : t.previousStories}
                                onClick={() => slide(direction)}
                                className="grid size-11 cursor-pointer place-content-center border transition-colors hover:bg-brand"
                            >
                                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                                    <path d={direction === 1 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
                                </svg>
                            </button>
                        ))}
                    </div>
                </div>

                <ul
                    ref={track}
                    style={{ gap: GAP }}
                    className="mt-8 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto"
                >
                    {articles.map((article) => (
                        <li
                            key={article.id}
                            className="shrink-0 basis-[85%] snap-start sm:basis-[calc((100%-24px)/2)] lg:basis-[calc((100%-48px)/3)] xl:basis-[calc((100%-72px)/4)]"
                        >
                            <MotionLink href={article.href} className="group block -outline-offset-2" initial="rest" whileHover="active" whileFocus="active">
                                <span className="relative block aspect-4/5 overflow-hidden">
                                    <motion.span
                                        className="absolute inset-0"
                                        variants={{ rest: { scale: 1 }, active: { scale: 1.04 } }}
                                        transition={{ type: "spring", stiffness: 75, damping: 30 }}
                                    >
                                        <LeadPhoto lead={article} sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw" />
                                    </motion.span>
                                </span>
                                <span className="mt-4 block border-t pt-4 font-display text-xl leading-snug font-bold">
                                    <span className="highlight">{article.title}</span>
                                </span>
                                <span className="note mt-2 line-clamp-4 text-muted empty:hidden">{article.excerpt}</span>
                                {article.poster && <span className="mt-2 block text-sm text-muted">{article.byline}</span>}
                            </MotionLink>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
