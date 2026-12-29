"use client";

import { dictionary, type Locale } from "@/data/dictionary";
import type { Lead } from "@/lib/content";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { LeadPhoto } from "./LeadPhoto";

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

export const HeroSlider = ({ locale, slides }: { locale: Locale; slides: Lead[] }) => {
    const t = dictionary[locale];
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(true);
    const reducedMotion = useReducedMotion();
    const progress = useMotionValue(0);

    const go = (step: number) => {
        progress.set(0);
        setIndex((index + step + slides.length) % slides.length);
    };

    // The bar is also the timer, so pausing one pauses the other.
    useAnimationFrame((_, delta) => {
        if (!playing || reducedMotion) return;
        const value = progress.get() + delta / SLIDE_MS;
        if (value >= 1) go(1);
        else progress.set(value);
    });

    // An open page gets new stories by itself, and there may be fewer than before.
    const slide = slides[index] ?? slides[0];
    const hasPhotos = slides.some(({ photo }) => photo);
    const button = "grid size-11 cursor-pointer place-items-center border transition-colors hover:bg-brand";

    // Invisible copies of every slide's text hold the tallest height, so the page does not jump between slides.
    const reserve = (key: "title" | "excerpt", className = "") =>
        slides.map((other) => (
            <span key={other.id} aria-hidden className={`invisible [grid-area:1/1] ${className}`}>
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
                <h2 key={slide.id} className="[grid-area:1/1]">
                    <Link href={slide.href}>
                        {slide.title.split(" ").map((word, i) => (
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

            <div className={`relative overflow-hidden ${hasPhotos ? "aspect-3/2 lg:aspect-video" : "aspect-2/1 lg:aspect-3/1"}`}>
                {/* Every photo stays mounted so the next one is already loaded when it fades in. */}
                {slides.map((other, i) => (
                    <motion.div
                        key={other.id}
                        className="absolute inset-0"
                        aria-hidden={other !== slide}
                        initial={{ opacity: i === 0 ? 1 : 0, scale: 1.05 }}
                        animate={other === slide ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.05 }}
                        transition={{
                            opacity: { duration: 0.6 },
                            scale: other === slide ? { type: "spring", bounce: 0, duration: 3.5 } : { delay: 0.6, duration: 0 },
                        }}
                    >
                        <LeadPhoto lead={other} preload={i === 0} sizes="(min-width: 1520px) 1440px, 100vw" />
                    </motion.div>
                ))}
            </div>
            <div className="flex gap-1 pt-1" aria-hidden>
                {slides.map((other) => (
                    <span key={other.id} className="h-1.5 flex-1 bg-foreground">
                        {other === slide && <motion.span className="block h-full origin-left bg-brand" style={{ scaleX: progress }} />}
                    </span>
                ))}
            </div>

            <div className="grid border-b md:grid-cols-2">
                <div className="py-8 max-md:border-b md:border-r md:pr-10">
                    <div className="teaser grid text-xl lg:text-2xl">
                        {reserve("excerpt", "line-clamp-5!")}
                        <motion.p
                            key={slide.id}
                            className="line-clamp-5 [grid-area:1/1]"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ ...spring, delay: 0.6 }}
                        >
                            {slide.excerpt}
                        </motion.p>
                    </div>
                    <Link href={slide.href} className="label mt-8 inline-block">
                        <span className="highlight">{t.readStory} →</span>
                    </Link>
                </div>
                <div className="flex flex-col py-8 md:pl-10">
                    <p className="label border-b pb-4 text-muted">
                        {t.topStories} · {slide.sectionName}
                    </p>
                    <p className="pt-4">{slide.byline}</p>
                    <p className="text-muted">{[slide.time, slide.minutes].filter(Boolean).join(" · ")}</p>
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
