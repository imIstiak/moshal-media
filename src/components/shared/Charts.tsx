import { axisSteps } from "@/lib/numbers";

// Charts of /admin. One series each, in ink, so nothing has to be told apart by its color.

type ColumnsProps = {
    /** The note is what is shown when pointing at a column. */
    items: { key: string; name: string; value: number; note: string }[];
};

/** Upright bars, for one number over time. */
export const Columns = ({ items }: ColumnsProps) => {
    const steps = axisSteps(Math.max(...items.map(({ value }) => value)));
    const percent = (value: number) => `${(value / steps[steps.length - 1]) * 100}%`;

    return (
        <div className="relative mt-3 mb-7 ml-11 h-52 text-xs text-muted">
            {steps.map((step) => (
                <span key={step} aria-hidden className="absolute inset-x-0 border-t border-black/10" style={{ bottom: percent(step) }}>
                    <span className="absolute right-full -translate-y-1/2 pr-2 tabular-nums">{step.toLocaleString("en")}</span>
                </span>
            ))}
            <ul className="absolute inset-0 flex">
                {items.map(({ key, name, value, note }) => (
                    <li key={key} className="group relative flex flex-1 items-end justify-center px-0.5 hover:bg-black/4">
                        <span className="sr-only">
                            {name}: {note}
                        </span>
                        <span aria-hidden className={`w-full max-w-6 grow-up bg-ink transition-colors group-hover:bg-brand ${value ? "min-h-0.5" : ""}`} style={{ height: percent(value) }} />
                        <span aria-hidden className="absolute top-full hidden pt-1.5 whitespace-nowrap group-nth-last-[4n+1]:block sm:group-nth-last-[2n+1]:block">
                            {name}
                        </span>
                        <span aria-hidden className="pointer-events-none absolute bottom-full z-1 left-0 mb-1 w-max max-w-44 border border-black bg-white px-2.5 py-1.5 text-ink opacity-0 transition-opacity group-hover:opacity-100 group-nth-last-[-n+7]:right-0 group-nth-last-[-n+7]:left-auto">
                            {name}: {note}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

/** Lying bars with their number at the end, for comparing a few things. */
export const Bars = ({ items }: { items: { name: string; value: number }[] }) => {
    const highest = Math.max(1, ...items.map(({ value }) => value));

    return (
        <ol className="space-y-2.5 text-sm">
            {items.map(({ name, value }) => (
                <li key={name} className="grid grid-cols-[6.5rem_1fr] items-center gap-3">
                    <span className="truncate" title={name}>
                        {name}
                    </span>
                    {/* The space on the right is for the number after the longest bar. */}
                    <span className="flex items-center gap-2 pr-12">
                        <span aria-hidden className="h-4 min-w-px shrink-0 grow-right bg-ink" style={{ width: `${(value / highest) * 100}%` }} />
                        <span className="text-muted tabular-nums">{value.toLocaleString("en")}</span>
                    </span>
                </li>
            ))}
        </ol>
    );
};
