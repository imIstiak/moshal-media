import { axisSteps } from "@/lib/numbers";

// Charts of /admin. One series each, so nothing has to be told apart by its color.

type ColumnsProps = {
    /** The note is what is shown when pointing at a column. */
    items: { key: string; name: string; value: number; note: string }[];
};

/** Upright bars, for one number over time. */
export const Columns = ({ items }: ColumnsProps) => {
    const steps = axisSteps(Math.max(...items.map(({ value }) => value)));
    // About seven names fit under the columns, and half of them on phones. The newest always has its name.
    const every = Math.ceil(items.length / 7);
    const percent = (value: number) => `${(value / steps[steps.length - 1]) * 100}%`;

    return (
        <div className="relative mt-3 mb-7 ml-11 h-52 text-xs text-muted">
            {steps.map((step) => (
                <span key={step} aria-hidden className="absolute inset-x-0 border-t border-amber-200" style={{ bottom: percent(step) }}>
                    <span className="absolute right-full -translate-y-1/2 pr-2 tabular-nums">{step.toLocaleString("en")}</span>
                </span>
            ))}
            <ul className="absolute inset-0 flex">
                {items.map(({ key, name, value, note }, i) => (
                    <li key={key} className="group relative flex flex-1 items-end justify-center px-0.5 hover:bg-amber-50">
                        <span className="sr-only">{note}</span>
                        <span aria-hidden className={`w-full max-w-6 grow-up bg-ink transition-colors group-hover:bg-brand ${value ? "min-h-0.5" : ""}`} style={{ height: percent(value) }} />
                        {(items.length - 1 - i) % every === 0 && (
                            <span aria-hidden className={`absolute top-full pt-1.5 whitespace-nowrap ${(items.length - 1 - i) % (every * 2) ? "max-sm:hidden" : ""}`}>
                                {name}
                            </span>
                        )}
                        <span aria-hidden className={`pointer-events-none absolute bottom-full z-1 mb-1 w-max max-w-44 border border-black bg-white px-2.5 py-1.5 text-ink opacity-0 transition-opacity group-hover:opacity-100 ${i < items.length / 2 ? "left-0" : "right-0"}`}>
                            {note}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

/** From the largest share to the smallest, each clearly lighter than the one before. */
const shareColors: [number, string][] = [
    [0.3, "bg-red-950"],
    [0.15, "bg-red-900"],
    [0.05, "bg-red-700"],
    [0.02, "bg-orange-600"],
    [0, "bg-amber-500"],
];

type BarsProps = {
    items: { name: string; value: number }[];
    /** Adds how much of the whole each bar is, and colors it by that. Only when the items are the whole. */
    shares?: boolean;
};

/** Lying bars with their number at the end, for comparing a few things. */
export const Bars = ({ items, shares }: BarsProps) => {
    const highest = Math.max(1, ...items.map(({ value }) => value));
    const whole = Math.max(1, items.reduce((sum, { value }) => sum + value, 0));

    return (
        <ol className="space-y-2.5 text-sm">
            {items.map(({ name, value }) => (
                <li key={name} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <span className="truncate" title={name}>
                        {name}
                    </span>
                    {/* The space on the right is for the number after the longest bar. */}
                    <span className={`flex items-center gap-2 ${shares ? "pr-30" : "pr-12"}`}>
                        <span
                            aria-hidden
                            className={`h-4 min-w-px shrink-0 grow-right ${shares ? shareColors.find(([least]) => value / whole >= least)![1] : "bg-ink"}`}
                            style={{ width: `${(value / highest) * 100}%` }}
                        />
                        <span className="whitespace-nowrap text-muted tabular-nums">
                            {value.toLocaleString("en")}
                            {shares && ` · ${(value / whole).toLocaleString("en", { style: "percent", maximumFractionDigits: 1 })}`}
                        </span>
                    </span>
                </li>
            ))}
        </ol>
    );
};
