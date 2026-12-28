"use client";

import { getTrail, MENU_ID } from "@/components/layouts/AdminSidebar";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Avatar } from "@/components/shared/AdminUi";
import type { Answer } from "@/lib/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

type AdminHeaderProps = {
    name: string;
    /** The address of their photo. */
    photo?: string;
    role: string;
    logOut: () => Promise<Answer>;
};

const ACCOUNT_ID = "account-menu";
const item = "block w-full cursor-pointer px-3 py-2 text-left text-sm transition-colors hover:bg-amber-100";

export const AdminHeader = ({ name, photo, role, logOut }: AdminHeaderProps) => {
    const trail = getTrail(usePathname());
    const title = trail.at(-1)?.name;

    return (
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-brand bg-white px-4 lg:px-8">
            <button type="button" popoverTarget={MENU_ID} aria-label="Menu" className="-ml-2 grid size-10 cursor-pointer place-content-center hover:bg-amber-100 lg:hidden">
                <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                    <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
            <nav aria-label="Breadcrumb" className="min-w-0">
                <ol className="flex items-center gap-2.5 text-[15px] whitespace-nowrap">
                    {/* Phones only have room for the page itself. */}
                    {trail.slice(0, -1).map(({ name, href }) => (
                        <Fragment key={name}>
                            <li className="text-muted max-md:hidden">
                                {href ? (
                                    <Link href={href} className="underline-offset-4 transition-colors hover:text-ink hover:underline">
                                        {name}
                                    </Link>
                                ) : (
                                    name
                                )}
                            </li>
                            <li aria-hidden className="text-bronze max-md:hidden">
                                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 5l7 7-7 7" />
                                </svg>
                            </li>
                        </Fragment>
                    ))}
                    <li className="min-w-0">
                        <h1 key={title} aria-current="page" className="rise truncate font-semibold max-md:text-lg">
                            {title}
                        </h1>
                    </li>
                </ol>
            </nav>

            <a href="/" target="_blank" className="ml-auto px-3 py-2 text-sm whitespace-nowrap transition-colors hover:bg-amber-100 max-sm:hidden">
                View site ↗
            </a>
            <button type="button" popoverTarget={ACCOUNT_ID} className="flex cursor-pointer items-center gap-3 px-2 py-1.5 text-left transition-colors hover:bg-amber-100 max-sm:ml-auto">
                <Avatar name={name} photo={photo} />
                <span className="text-sm leading-tight max-sm:sr-only">
                    <span className="block font-medium">{name}</span>
                    <span className="block text-xs text-muted">{role}</span>
                </span>
            </button>
            <div
                id={ACCOUNT_ID}
                popover="auto"
                onClick={(event) => event.currentTarget.hidePopover()}
                className="fixed inset-auto top-15 right-4 w-52 slide-in [--from:0_-8px] border border-amber-300 bg-white p-1.5 text-ink lg:right-8"
            >
                <Link href="/admin/settings" className={item}>
                    My account
                </Link>
                <ActionForm action={logOut}>
                    <ActionButton className="w-full border-0! px-3! py-2! text-left">Log out</ActionButton>
                </ActionForm>
            </div>
        </header>
    );
};
