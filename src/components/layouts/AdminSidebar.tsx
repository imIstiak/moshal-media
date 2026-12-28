"use client";

import { can, type Permission, type Role } from "@/lib/permissions";
import Link from "next/link";
import { usePathname } from "next/navigation";

type AdminLink = { href: string; name: string; icon: string; permission?: Permission };

const groups: { name?: string; links: AdminLink[] }[] = [
    {
        links: [
            { href: "/admin", name: "Dashboard", icon: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z" },
            { href: "/admin/home", name: "Home page", icon: "M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6" },
        ],
    },
    {
        name: "News",
        links: [
            { href: "/admin/news/published", name: "Published", icon: "M4 5h16v14H4zM7 9h10M7 12h10M7 15h6" },
            { href: "/admin/news/draft", name: "Drafts", icon: "M5 20h4L20 9l-4-4L5 16zM14 7l4 4" },
            { href: "/admin/news/archived", name: "Archived", icon: "M3 5h18v4H3zM5 9v11h14V9M10 13h4" },
            { href: "/admin/topics", name: "Hot topics", icon: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9z" },
            { href: "/admin/portals", name: "News portals", icon: "M5 19h.01M5 13a6 6 0 0 1 6 6M5 7a12 12 0 0 1 12 12" },
        ],
    },
    {
        name: "Our articles",
        links: [
            { href: "/admin/articles", name: "Articles", icon: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7" },
            { href: "/admin/authors", name: "Authors", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
            { href: "/admin/categories", name: "Categories", icon: "M4 4h8l9 9-8 8-9-9zM8 8h.01" },
        ],
    },
    {
        name: "Administration",
        links: [
            { href: "/admin/users", name: "Users", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 20a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 6", permission: "users" },
            { href: "/admin/roles", name: "Roles and permissions", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", permission: "users" },
            { href: "/admin/settings", name: "Settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", permission: "settings" },
        ],
    },
];

const isCurrent = (href: string, path: string) => path === href || (href !== "/admin" && path.startsWith(`${href}/`));

// Pages below the ones in the menu. The first that fits counts.
const below: [address: RegExp, name: string][] = [
    [/^\/admin\/articles\/new$/, "New article"],
    [/^\/admin\/articles\//, "Edit article"],
    [/^\/admin\/news\/\w+\//, "Preview"],
];

/** The way to the open page, for the header. The last step is the page itself. */
export const getTrail = (path: string): { name: string; href?: string }[] => {
    const start = { name: "Dashboard", href: "/admin" };
    if (path === start.href) return [start];
    const group = groups.find(({ links }) => links.some(({ href }) => isCurrent(href, path)));
    const page = group?.links.find(({ href }) => isCurrent(href, path));
    if (!page) return [start, { name: "My account" }];
    const step = below.find(([address]) => address.test(path));
    return [start, ...(group?.name ? [{ name: group.name }] : []), page, ...(step ? [{ name: step[1] }] : [])];
};

export const MENU_ID = "admin-menu";

/** Always there on wide screens. On small ones, the header's menu button opens it as a popover. */
export const AdminSidebar = ({ role }: { role: Role }) => {
    const path = usePathname();

    return (
        <aside
            id={MENU_ID}
            popover="auto"
            className="fixed inset-y-0 right-auto left-0 h-dvh w-64 shrink-0 flex-col overflow-y-auto border-0 bg-night p-4 paper text-background [--from:-100%_0] [--ring:var(--brand)] backdrop:bg-black/50 open:flex max-lg:slide-in lg:sticky lg:top-0 lg:flex"
        >
            <Link href="/admin" className="flex items-center gap-3 px-2 pt-1 pb-5">
                {/* eslint-disable-next-line @next/next/no-img-element -- a tiny file that needs no resizing */}
                <img src="/brand/torch.png" alt="" className="h-9 w-auto" />
                <span className="font-display text-2xl font-bold">MOŞAL</span>
                <span className="mt-1.5 text-xs text-background/60">Admin</span>
            </Link>
            <nav aria-label="Admin" className="relative isolate space-y-5">
                {groups.map(({ name, links }) => {
                    const allowed = links.filter(({ permission }) => !permission || can(role, permission));
                    return (
                        allowed.length > 0 && (
                            <div key={name ?? ""}>
                                {name && <h2 className="px-3 pb-1.5 text-xs font-medium text-background/60">{name}</h2>}
                                <ul className="space-y-0.5">
                                    {allowed.map(({ href, name, icon }) => (
                                        <li key={href}>
                                            <Link
                                                href={href}
                                                aria-current={isCurrent(href, path) ? "page" : undefined}
                                                onClick={() => document.getElementById(MENU_ID)?.hidePopover()}
                                                className="open-page flex items-center gap-3 px-3 py-2 text-sm transition-colors not-aria-[current=page]:hover:bg-white/10 aria-[current=page]:font-semibold aria-[current=page]:text-black"
                                            >
                                                <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                                    <path d={icon} />
                                                </svg>
                                                {name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )
                    );
                })}
                <span aria-hidden className="open-page-marker" />
            </nav>
        </aside>
    );
};
