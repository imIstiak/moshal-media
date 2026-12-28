"use client";

import type { Article } from "@/data/articles";
import { dictionary, type Locale } from "@/data/dictionary";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const SLIDE_MS = 7000;
const spring = { type: "spring", stiffness: 75, damping: 30 } as const;

const icons = {
    previous: "M20 12H4M10 6l-6 6 6 6",
    next: "M4 12h16M14 6l6 6-6 6",
    pause: "M9 6v12M15 6v12",
    play: "M8 5l11 7-11 7z",
};

const Icon = ({ name }: { name: keyof typeof icons }) => (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d={icons[name]} />
    </svg>
);

export const HeroSlider = ({ locale, articles }: { locale: Locale; articles: Article[] }) => {
    const t = dictionary[locale];
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(true);
    const reducedMotion = useReducedMotion();
    const progress = useMotionValue(0);

    const go = (step: number) => {
        progress.set(0);
        setIndex((index + step + articles.length) % articles.length);
    };

    // The bar is also the timer, so pausing one pauses the other.
    useAnimationFrame((_, delta) => {
        if (!playing || reducedMotion) return;
        const value = progress.get() + delta / SLIDE_MS;
        if (value >= 1) go(1);
        else progress.set(value);
    });

    const article = articles[index];
    const button = "grid size-11 cursor-pointer place-items-center border transition-colors hover:bg-brand";

    // Invisible copies of every slide's text hold the tallest height, so the page does not jump between slides.
    const reserve = (key: "title" | "excerpt") =>
        articles.map((other) => (
            <span key={other.slug} aria-hidden className="invisible [grid-area:1/1]">
                {other[key]}
            </span>
        ));

    return (
        <motion.section
            aria-roledescription={t.carousel}
            aria-label={t.topStories}
            className="wrap touch-pan-y"
            onPanEnd={(event, { offset }) => {
                const mouse = "pointerType" in event && event.pointerType === "mouse";
                if (!mouse && Math.abs(offset.x) > 50 && Math.abs(offset.x) > Math.abs(offset.y)) go(offset.x < 0 ? 1 : -1);
            }}
        >
            <div
                aria-live={playing ? "off" : "polite"}
                className="headline mx-auto grid max-w-[1000px] items-center py-8 text-center text-[32px] lg:py-10 lg:text-[55px]"
            >
                {reserve("title")}
                <h2 key={article.slug} className="[grid-area:1/1]">
                    <Link href={article.href}>
                        {article.title.split(" ").map((word, i) => (
                            <span key={i}>
                                <motion.span
                                    className="inline-block"
                                    initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
                                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    transition={{ ...spring, delay: reducedMotion ? 0 : i * 0.06 }}
                                >
                                    {word}
                                </motion.span>{" "}
                            </span>
                        ))}
                    </Link>
                </h2>
            </div>

            <div className="relative aspect-3/2 overflow-hidden lg:aspect-video">
                {/* Every photo stays mounted so the next one is already loaded when it fades in. */}
                {articles.map(({ slug, image, alt }, i) => (
                    <motion.div
                        key={slug}
                        className="absolute inset-0"
                        aria-hidden={i !== index}
                        initial={{ opacity: i === 0 ? 1 : 0, scale: 1.05 }}
                        animate={i === index ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.05 }}
                        transition={{
                            opacity: { duration: 0.6 },
                            scale: i === index ? { type: "spring", bounce: 0, duration: 3.5 } : { delay: 0.6, duration: 0 },
                        }}
                    >
                        <Image
                            src={image}
                            alt={alt}
                            fill
                            preload={i === 0}
                            sizes="(min-width: 1280px) 1200px, 100vw"
                            className="object-cover"
                        />
                    </motion.div>
                ))}
            </div>
            <div className="flex gap-1 pt-1" aria-hidden>
                {articles.map(({ slug }, i) => (
                    <span key={slug} className="h-1.5 flex-1 bg-foreground">
                        {i === index && <motion.span className="block h-full origin-left bg-brand" style={{ scaleX: progress }} />}
                    </span>
                ))}
            </div>

            <div className="grid border-b md:grid-cols-2">
                <div className="py-8 max-md:border-b md:border-r md:pr-10">
                    <div className="teaser grid text-xl lg:text-2xl">
                        {reserve("excerpt")}
                        <motion.p
                            key={article.slug}
                            className="[grid-area:1/1]"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ ...spring, delay: 0.6 }}
                        >
                            {article.excerpt}
                        </motion.p>
                    </div>
                    <Link href={article.href} className="label mt-8 inline-block">
                        <span className="highlight">{t.readStory} →</span>
                    </Link>
                </div>
                <div className="flex flex-col py-8 md:pl-10">
                    <p className="label border-b pb-4 text-muted">
                        {t.topStories} · {t.sections[article.section]}
                    </p>
                    <p className="pt-4">{t.author(article.author)}</p>
                    <p className="text-muted">
                        {t.date(article.date)} · {t.minutes(article.minutes)}
                    </p>
                    <div className="mt-auto flex gap-2.5 pt-8">
                        <button type="button" aria-label={t.previousStory} onClick={() => go(-1)} className={button}>
                            <Icon name="previous" />
                        </button>
                        <button type="button" aria-label={t.nextStory} onClick={() => go(1)} className={button}>
                            <Icon name="next" />
                        </button>
                        <button
                            type="button"
                            aria-label={playing ? t.pauseSlides : t.playSlides}
                            onClick={() => setPlaying(!playing)}
                            className={`${button} motion-reduce:hidden`}
                        >
                            <Icon name={playing ? "pause" : "play"} />
                        </button>
                    </div>
                </div>
            </div>
        </motion.section>
    )
}
