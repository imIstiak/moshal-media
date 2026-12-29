"use client";

import { Toast } from "@/components/shared/Toast";
import { TorchMark } from "@/components/shared/TorchMark";
import { dictionary, type Locale } from "@/data/dictionary";
import type { Category } from "@/lib/content";
import Link from "next/link";
import { useCallback, useState } from "react";

// Placeholder addresses: point these at the real accounts.
const socials = [
    {
        name: "facebook",
        href: "https://facebook.com",
        icon: <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14C17.17 2.1 15.94 2 14.64 2 11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5z" />,
    },
    {
        name: "x",
        href: "https://x.com",
        icon: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />,
    },
    {
        name: "instagram",
        href: "https://instagram.com",
        icon: (
            <g fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <path d="M17 7h.01" strokeLinecap="round" />
            </g>
        ),
    },
    {
        name: "linkedin",
        href: "https://linkedin.com",
        icon: <path d="M6.94 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />,
    },
] as const;

export const Footer = ({ locale, categories }: { locale: Locale; categories: Category[] }) => {
    const t = dictionary[locale];
    const [toast, setToast] = useState<{ text: string } | null>(null);
    const closeToast = useCallback(() => setToast(null), []);

    const links = (base: string, names: string[][]) =>
        names.map(([slug, name]) => (
            <li key={slug}>
                <Link href={`${base}/${slug}`} className="transition-colors hover:text-brand">
                    {name}
                </Link>
            </li>
        ));

    return (
        <footer className="relative z-10 bg-night paper text-background [--muted:#a8a497] [--ring:var(--brand)]">
            <div className="wrap *:border-background/40">
                <div className="border-b py-12 text-center lg:py-14">
                    <Link href="/" aria-label={t.homeLabel} className="mx-auto mb-4 block w-fit">
                        <TorchMark className="size-24 lg:size-28" />
                    </Link>
                    <h2 className="headline text-[34px] lg:text-[55px]">{t.footer.aboutTitle}</h2>
                    <p className="note mx-auto mt-4 max-w-2xl text-lg text-balance text-muted">{t.footer.about}</p>
                </div>

                <div className="grid border-b *:border-background/40 md:grid-cols-2">
                    <div className="py-8 max-md:border-b md:border-r md:pr-8">
                        <h3 className="label text-muted">{t.sectionsLabel}</h3>
                        <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">{links("/category", categories.map(({ slug, name }) => [slug, name]))}</ul>
                    </div>
                    <div className="py-8 md:pl-8">
                        <h3 className="label text-muted">{t.siteName}</h3>
                        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">{links("", Object.entries(t.pages))}</ul>
                        <ul className="mt-8 flex gap-2.5">
                            {socials.map(({ name, href, icon }) => (
                                <li key={name}>
                                    <a
                                        href={href}
                                        aria-label={t.footer[name]}
                                        className="grid size-10 place-content-center border border-background/40 transition-colors hover:bg-brand hover:text-foreground"
                                    >
                                        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                                            {icon}
                                        </svg>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div id="newsletter" className="grid scroll-mt-16 gap-y-8 border-b py-10 md:grid-cols-2">
                    <div>
                        <h3 className="label text-muted">{t.footer.newsletter}</h3>
                        <p className="mt-4 text-xl">{t.footer.newsletterText}</p>
                    </div>
                    <form
                        className="grid gap-4 md:max-w-96 md:pl-8"
                        onSubmit={(event) => {
                            event.preventDefault();
                            // shortcut: no mailing list is connected and the address is discarded, wire this up before launch.
                            setToast({ text: t.footer.subscribeReply });
                            event.currentTarget.reset();
                        }}
                    >
                        <input
                            type="email"
                            required
                            autoComplete="email"
                            aria-label={t.footer.email}
                            placeholder="you@example.com"
                            className="input-box px-3 py-2.5 placeholder:text-muted"
                        />
                        <button type="submit" className="label cursor-pointer bg-background py-3.5 text-foreground transition-colors hover:bg-brand">
                            {t.footer.subscribe}
                        </button>
                    </form>
                </div>

                <p className="py-8 text-center text-sm text-muted">{t.footer.rights}</p>
            </div>
            <Toast toast={toast} onClose={closeToast} />
        </footer>
    )
}
