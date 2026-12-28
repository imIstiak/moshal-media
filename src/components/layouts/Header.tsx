"use client";

import { SideMenu } from "@/components/layouts/SideMenu";
import { Modal } from "@/components/shared/Modal";
import { SidebarList } from "@/components/shared/SidebarList";
import { TorchMark } from "@/components/shared/TorchMark";
import { getArticles } from "@/data/articles";
import { dictionary, type Locale } from "@/data/dictionary";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useState } from "react";

const TEASERS = ["the-last-neon-sign-makers", "what-a-wind-farm-means-for-a-small-town"];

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

const SectionLinks = ({ locale, path }: { locale: Locale; path?: string }) => (
    <ul className="flex justify-between">
        {Object.entries(dictionary[locale].sections).map(([slug, name]) => {
            const href = `/category/${slug}`;
            return (
                <li key={slug}>
                    <Link href={href} aria-current={path === href ? "page" : undefined} className="label highlight">
                        {name}
                    </Link>
                </li>
            );
        })}
    </ul>
);

const CurrentSectionLinks = ({ locale }: { locale: Locale }) => <SectionLinks locale={locale} path={usePath()} />;

const HomeOnly = ({ children }: { children: React.ReactNode }) => (usePath() ? null : children);

const Bars = () => (
    <span className="h-[18px] flex-1 border-y py-[3px]" aria-hidden>
        <span className="block h-full bg-brand" />
    </span>
);

// Bangla letters such as "য়" can be typed as one character or two; normalize() makes them match.
const searchable = (text: string) => text.normalize().toLowerCase();

export const Header = ({ locale }: { locale: Locale }) => {
    const t = dictionary[locale];
    const otherLocale = locale === "en" ? "bn" : "en";
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const name = useRef<HTMLAnchorElement>(null);

    const articles = getArticles(locale);
    const [leftTeaser, rightTeaser] = articles
        .filter(({ slug }) => TEASERS.includes(slug))
        .map(({ href, title, excerpt }) => (
            <Link key={href} href={href} className="group max-w-80 text-center text-balance">
                <span className="block text-muted">{excerpt}</span>
                <span className="teaser mt-3 block text-[26px] text-balance lg:text-[32px]">
                    <span className="highlight">{title}</span>
                </span>
            </Link>
        ));

    // shortcut: searches the bundled list, move to a server search once articles come from a CMS.
    const text = searchable(query.trim());
    const results = text ? articles.filter(({ title, excerpt }) => searchable(`${title} ${excerpt}`).includes(text)) : [];

    return (
        // "contents" lets the section bar stick to the page rather than to the header's own box.
        <header className="contents">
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
                            {/* First on phones, so the smoke rises into the name and not over a story. */}
                            <TorchMark name={name} className="size-32 max-md:order-first lg:size-40" />
                            {rightTeaser}
                        </div>
                    </HomeOnly>
                </Suspense>
            </div>

            <div className="sticky top-0 z-40 bg-background paper">
                <div className="wrap">
                    <div className="flex min-h-12 items-center gap-6 border-y">
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => setMenuOpen(true)}
                            className="label flex h-12 cursor-pointer items-center gap-3 xl:hidden"
                        >
                            <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                                <path d="M2 6h20M2 12h20M2 18h20" />
                            </svg>
                            {t.menu}
                        </button>

                        <nav aria-label={t.sectionsLabel} className="flex-1 max-xl:hidden">
                            {/* The address is only known in the browser on some routes; until then, nothing is marked. */}
                            <Suspense fallback={<SectionLinks locale={locale} />}>
                                <CurrentSectionLinks locale={locale} />
                            </Suspense>
                        </nav>

                        <div className="flex items-center gap-4 max-xl:ml-auto xl:border-l xl:pl-6">
                            <Suspense fallback={<LanguageLink to={otherLocale} />}>
                                <LanguageSwitch to={otherLocale} />
                            </Suspense>
                            <button
                                type="button"
                                aria-label={t.search}
                                aria-haspopup="dialog"
                                onClick={() => setSearchOpen(true)}
                                className="-mr-2 grid size-10 cursor-pointer place-content-center transition-colors hover:bg-brand"
                            >
                                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                                    <circle cx="11" cy="11" r="7.5" />
                                    <path d="M16.5 16.5L22 22" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <SideMenu locale={locale} open={menuOpen} onClose={() => setMenuOpen(false)} />

            <Modal open={searchOpen} label={t.search} closeLabel={t.close} onClose={() => setSearchOpen(false)}>
                <input
                    type="search"
                    aria-label={t.searchLabel}
                    placeholder={t.searchPlaceholder}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="teaser w-full border-b py-5 text-2xl placeholder:text-muted"
                />
                <p role="status" className="note pt-5 text-muted empty:hidden">
                    {text && (results.length ? t.resultsFor(query.trim()) : t.noResults)}
                </p>
                {results.length > 0 && <SidebarList locale={locale} articles={results} />}
            </Modal>
        </header>
    )
}
