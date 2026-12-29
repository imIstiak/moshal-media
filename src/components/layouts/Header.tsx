"use client";

import { SideMenu } from "@/components/layouts/SideMenu";
import { Modal } from "@/components/shared/Modal";
import { SidebarList } from "@/components/shared/SidebarList";
import { TorchMark } from "@/components/shared/TorchMark";
import { dictionary, type Locale } from "@/data/dictionary";
import type { Category, Lead } from "@/lib/content";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

// The current address, "" on the home page. Pages are built at "/en/…" and "/bn/…" but served without it, so it is removed here
// to keep the built page and the browser in agreement.
const usePath = () => usePathname().replace(/^\/(en|bn)?(?=\/|$)/, "");

// A plain link, not <Link>: proxy.ts saves the language, and the page must load again in it.
const LanguageLink = ({ to, path = "" }: { to: Locale; path?: string }) => (
    <a href={`/${to}${path}`} lang={to} hrefLang={to} className="label">
        <span className="highlight">{dictionary[to].language}</span>
    </a>
);

const LanguageSwitch = ({ to }: { to: Locale }) => <LanguageLink to={to} path={usePath()} />;

// As many as fit in one row at the narrowest width that has the bar, and one more at each wider step. The menu lists all of them.
const IN_BAR = 8;
const WIDER = ["max-[90rem]:hidden", "max-[100rem]:hidden"];

const SectionLinks = ({ categories, path }: { categories: Category[]; path?: string }) => (
    <ul className="flex justify-between">
        {categories.slice(0, IN_BAR + WIDER.length).map(({ slug, name }, i) => {
            const href = `/category/${slug}`;
            return (
                <li key={slug} className={WIDER[i - IN_BAR]}>
                    <Link href={href} aria-current={path === href ? "page" : undefined} className="label highlight">
                        {name}
                    </Link>
                </li>
            );
        })}
    </ul>
);

const CurrentSectionLinks = ({ categories }: { categories: Category[] }) => <SectionLinks categories={categories} path={usePath()} />;

const HomeOnly = ({ children }: { children: React.ReactNode }) => (usePath() ? null : children);

const Bars = () => (
    <span className="h-[18px] flex-1 border-y py-[3px]" aria-hidden>
        <span className="block h-full bg-brand" />
    </span>
);

type HeaderProps = {
    locale: Locale;
    categories: Category[];
    /** The two stories beside the flame. */
    teasers: Lead[];
};

export const Header = ({ locale, categories, teasers }: HeaderProps) => {
    const t = dictionary[locale];
    const otherLocale = locale === "en" ? "bn" : "en";
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const name = useRef<HTMLAnchorElement>(null);
    const section = useRef<HTMLDivElement>(null);
    const end = useRef<HTMLDivElement>(null);

    const [found, setFound] = useState<{ text: string; articles: Lead[] } | null>(null);
    const text = query.trim();

    const [leftTeaser, rightTeaser] = teasers.map(({ href, title, excerpt, byline, poster }) => (
        <Link key={href} href={href} className="group max-w-80 text-center text-balance">
            <span className="line-clamp-3 text-muted">{excerpt}</span>
            <span className="teaser mt-3 block text-[26px] text-balance lg:text-[32px]">
                <span className="highlight">{title}</span>
            </span>
            {poster && <span className="mt-3 block text-sm text-muted">{byline}</span>}
        </Link>
    ));

    useEffect(() => {
        const observer = new ResizeObserver(([{ target }]) => (target as HTMLElement).style.setProperty("--height", `${target.clientHeight}px`));
        observer.observe(section.current!);
        return () => observer.disconnect();
    }, []);

    // Waits for a pause in typing, and drops an answer that a newer search has overtaken.
    useEffect(() => {
        if (!text) return;
        const search = new AbortController();
        const timer = setTimeout(async () => {
            const response = await fetch(`/api/search?${new URLSearchParams({ locale, text })}`, { signal: search.signal }).catch(() => null);
            if (response?.ok) setFound({ text, articles: await response.json() });
        }, 150);
        return () => {
            clearTimeout(timer);
            search.abort();
        };
    }, [locale, text]);

    // The last answer stays up while the next one is on its way, so the list does not flicker.
    const results = (text && found?.articles) || [];

    return (
        // "contents" lets the top and the section bar stick to the page rather than to the header's own box.
        <header className="contents">
            {/* Stays where it is while the rest of the page, which has a background and a higher z-index, slides over it.
                If it is taller than the screen, it first scrolls to its end. */}
            <div
                ref={section}
                className="sticky top-[min(0px,calc(100svh-var(--height,0px)))] bg-background paper"
                // The browser takes a link for visible even when the page covers it.
                onFocus={({ target }) => {
                    const covered = target.getBoundingClientRect().bottom - end.current!.getBoundingClientRect().top;
                    if (covered > 0 && target.matches(":focus-visible")) window.scrollBy(0, -covered);
                }}
            >
                <div className="wrap pt-6 lg:pt-10">
                    <p className="label flex items-center gap-4 lg:text-lg">
                        <Bars />
                        {t.tagline}
                        <Bars />
                    </p>
                    <Link
                        ref={name}
                        href="/"
                        aria-label={t.homeLabel}
                        className="headline block tracking-normal py-3 text-center text-[min(18vw,190px)] whitespace-nowrap [&:lang(bn)]:text-[min(24vw,200px)] [&:lang(bn)]:leading-[1.1]"
                    >
                        {t.siteName}
                    </Link>
                    <Suspense>
                        <HomeOnly>
                            <div className="grid items-center justify-items-center gap-8 border-t py-10 md:grid-cols-[1fr_auto_1fr]">
                                {leftTeaser}
                                {/* First on phones, so the smoke rises into the name and not over a story. In the middle even without stories. */}
                                <TorchMark name={name} end={end} className="size-32 max-md:order-first md:col-start-2 lg:size-40" />
                                {rightTeaser}
                            </div>
                        </HomeOnly>
                    </Suspense>
                </div>
            </div>
            <div ref={end} />

            <div className="sticky top-0 z-40 bg-background paper">
                <div className="wrap">
                    <div className="flex min-h-12 items-center gap-6 border-y">
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => setMenuOpen(true)}
                            className={`label flex h-12 cursor-pointer items-center gap-3 ${categories.length > IN_BAR ? "xl:order-1" : "xl:hidden"}`}
                        >
                            <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                                <path d="M2 6h20M2 12h20M2 18h20" />
                            </svg>
                            {t.menu}
                        </button>

                        <nav aria-label={t.sectionsLabel} className="flex-1 max-xl:hidden">
                            {/* The address is only known in the browser on some routes; until then, nothing is marked. */}
                            <Suspense fallback={<SectionLinks categories={categories} />}>
                                <CurrentSectionLinks categories={categories} />
                            </Suspense>
                        </nav>

                        <div className="flex items-center gap-4 max-xl:ml-auto xl:order-2 xl:border-l xl:pl-6">
                            <Suspense fallback={<LanguageLink to={otherLocale} />}>
                                <LanguageSwitch to={otherLocale} />
                            </Suspense>
                            <button
                                type="button"
                                aria-label={t.search}
                                aria-haspopup="dialog"
                                onClick={() => setSearchOpen(true)}
                                className="grid size-10 cursor-pointer place-content-center transition-colors hover:bg-brand"
                            >
                                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                                    <circle cx="11" cy="11" r="7.5" />
                                    <path d="M16.5 16.5L22 22" />
                                </svg>
                            </button>
                            {/* shortcut: the only accounts are those of admins, point this at the page for readers once they can have one. */}
                            <Link href="/admin/login" prefetch={false} className="label bg-brand px-3 py-1.5 whitespace-nowrap transition-colors hover:bg-foreground hover:text-background sm:px-4">
                                {t.logIn}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <SideMenu locale={locale} categories={categories} open={menuOpen} onClose={() => setMenuOpen(false)} />

            <Modal open={searchOpen} label={t.search} closeLabel={t.close} onClose={() => setSearchOpen(false)}>
                <input
                    type="search"
                    aria-label={t.searchLabel}
                    placeholder={t.searchPlaceholder}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="teaser w-full input-box px-4 py-5 text-2xl placeholder:text-muted"
                />
                <p role="status" className="note pt-5 text-muted empty:hidden">
                    {text && found && (results.length ? t.resultsFor(found.text) : t.noResults)}
                </p>
                {results.length > 0 && <SidebarList articles={results} />}
            </Modal>
        </header>
    )
}
