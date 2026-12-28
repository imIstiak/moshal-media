import type { Status } from "@/lib/db";

// Small building blocks of the /admin pages.

export const field = "mt-1 block w-full input-box bg-white px-3 py-2 text-sm font-normal disabled:bg-black/5";
export const fieldLabel = "block text-sm font-medium";

export const buttonShape = "cursor-pointer px-3 py-1.5 text-sm whitespace-nowrap transition active:scale-97";
export const buttonLooks = {
    primary: "bg-brand font-semibold text-black hover:bg-[#e6b400]",
    plain: "border border-black/20 bg-white hover:bg-black/5",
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
    <section className="border border-black/10 bg-white p-5">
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
    off: "bg-black/10 text-black/70",
    bad: "bg-red-100 text-red-900",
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
    <p className="border border-dashed border-black/20 px-5 py-10 text-center text-sm text-muted">{children}</p>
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
    <div className="overflow-x-auto overflow-y-hidden border border-black/10 bg-white">
        <table className="w-full text-left text-sm [&_td]:border-t [&_td]:border-black/10 [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:px-4 [&_th]:py-3 [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-muted">
            <thead className="bg-black/3">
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
