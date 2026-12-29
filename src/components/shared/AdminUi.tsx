import Image from "next/image";
import Link from "next/link";
import type { Status } from "@/lib/db";

// Small building blocks of the /admin pages.

export const field = "mt-1 block w-full input-box bg-white px-3 py-2 text-sm font-normal not-focus:ring-amber-300 disabled:bg-amber-50";
export const fieldLabel = "block text-sm font-medium";

export const buttonShape = "cursor-pointer px-3 py-1.5 text-sm whitespace-nowrap transition active:scale-97";
export const buttonLooks = {
    primary: "bg-brand font-semibold text-black hover:bg-[#e6b400]",
    dark: "bg-ink font-medium text-amber-50 hover:bg-brand hover:text-ink",
    link: "px-0! text-muted underline underline-offset-6 hover:text-ink",
    plain: "border border-amber-300 bg-white hover:bg-amber-100",
    danger: "border border-red-300 bg-white text-red-800 hover:bg-red-50",
    // The clear border makes it as high as the buttons beside it.
    switch: "group flex items-center gap-2.5 border border-transparent",
};

export const time = (iso: string) =>
    new Date(iso)
        .toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" })
        .replace(/[ap]m$/, (half) => half.toUpperCase());

type CardProps = {
    title?: React.ReactNode;
    text?: React.ReactNode;
    /** Shown on the right of the title. */
    side?: React.ReactNode;
    children?: React.ReactNode;
};

export const Card = ({ title, text, side, children }: CardProps) => (
    <section className="border border-amber-200 bg-white p-5">
        {(title || side) && (
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">{title}</h2>
                    {text && <p className="mt-1 max-w-2xl text-sm text-muted">{text}</p>}
                </div>
                {side}
            </div>
        )}
        {children}
    </section>
);

const tones = {
    good: "bg-green-100 text-green-900",
    wait: "bg-amber-100 text-amber-900",
    off: "bg-white text-muted ring-1 ring-amber-300 ring-inset",
    bad: "bg-red-100 text-red-900",
    role: "bg-ink text-brand",
};

export const Badge = ({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) => (
    <span className={`inline-block px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>
);

export const statuses: Record<Status, { name: string; tone: keyof typeof tones }> = {
    published: { name: "Published", tone: "good" },
    draft: { name: "Draft", tone: "wait" },
    archived: { name: "Archived", tone: "off" },
};

export const Empty = ({ children }: { children: React.ReactNode }) => (
    <p className="border border-dashed border-amber-300 px-5 py-10 text-center text-sm text-muted">{children}</p>
);

type TabsProps = { label: string; tabs: { name: string; href: string; isOpen: boolean }[] };

/** Links to the parts of a page. */
export const Tabs = ({ label, tabs }: TabsProps) => (
    <nav aria-label={label} className="flex w-fit max-w-full gap-1 overflow-x-auto border border-amber-200 bg-white p-1 text-sm">
        {tabs.map(({ name, href, isOpen }) => (
            <Link key={href} href={href} aria-current={isOpen ? "page" : undefined} className="px-3 py-1.5 whitespace-nowrap transition-colors hover:bg-amber-100 aria-[current=page]:bg-brand aria-[current=page]:font-medium">
                {name}
            </Link>
        ))}
    </nav>
);

/** A heading with its table. */
export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section>
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="mt-3">{children}</div>
    </section>
);

/** Wide tables scroll sideways on phones instead of widening the page. */
export const Table = ({ head, children }: { head: React.ReactNode[]; children: React.ReactNode }) => (
    <div className="overflow-x-auto overflow-y-hidden border border-amber-200 bg-white">
        <table className="w-full text-left text-sm [&_td]:border-t [&_td]:border-amber-200 [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:px-4 [&_th]:py-3 [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-muted">
            <thead className="bg-amber-100/50">
                <tr>
                    {head.map((name, i) => (
                        <th key={i} scope="col">
                            {name}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="rise-each [&_tr]:transition-colors">{children}</tbody>
        </table>
    </div>
);

type AvatarProps = {
    name: string;
    /** The address of their photo. */
    photo?: string;
    isOff?: boolean;
    isLarge?: boolean;
};

/** The photo of a person, or the first letter of their name. */
export const Avatar = ({ name, photo, isOff, isLarge }: AvatarProps) => {
    const size = isLarge ? "size-24 text-4xl" : "size-9";
    return photo ? (
        <Image src={photo} alt="" width={isLarge ? 96 : 36} height={isLarge ? 96 : 36} className={`${size} shrink-0 rounded-full object-cover ${isOff ? "opacity-40" : ""}`} />
    ) : (
        <span aria-hidden className={`grid ${size} shrink-0 place-content-center rounded-full font-semibold transition-colors ${isOff ? "bg-amber-100" : "bg-brand"}`}>
            {[...name][0]}
        </span>
    );
};

type ProfileTopProps = {
    photo: React.ReactNode;
    name: string;
    email: string;
    role?: string;
    /** When they got their account. */
    added?: string;
    /** Shown on the right. */
    children?: React.ReactNode;
};

/** The top of a profile card: who it is about. */
export const ProfileTop = ({ photo, name, email, role, added, children }: ProfileTopProps) => (
    <div className="flex items-center gap-4 border-y border-amber-200 bg-amber-100 p-5 paper sm:gap-6 sm:px-6">
        {photo}
        <div className="min-w-0 flex-1">
            <p className="text-xl leading-snug font-semibold wrap-anywhere">{name}</p>
            <p className="mt-0.5 text-sm text-muted wrap-anywhere">{email}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                {role && <Badge tone="role">{role}</Badge>}
                {added && <span>Added {added}</span>}
            </p>
        </div>
        {children}
    </div>
);
