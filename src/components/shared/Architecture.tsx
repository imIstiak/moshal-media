import { Badge } from "@/components/shared/AdminUi";

export type Part = {
    name: string;
    /** What it is or does. */
    text: string;
    /** How it is doing now. */
    state: React.ComponentProps<typeof Badge>["tone"];
    now: string;
};

type ArchitectureProps = Record<"portals" | "reader" | "people" | "dashboard" | "site" | "readers", Part> & {
    supabase: { text: string; parts: Part[] };
};

const Box = ({ part: { name, text, state, now }, className }: { part: Part; className: string }) => (
    <div className={`border border-black/25 bg-white p-3 ${className}`}>
        <h3 className="font-semibold">{name}</h3>
        <p className="mt-0.5 mb-2.5 text-xs text-muted">{text}</p>
        <p>
            <Badge tone={state}>{now}</Badge>
        </p>
    </div>
);

/** An arrow with what travels along it. The dot shows the direction a few times and then rests. */
const Arrow = ({ text, back, className = "" }: { text: string; back?: boolean; className?: string }) => (
    <div className={`flex flex-col justify-center px-1.5 text-center text-xs text-muted ${className}`}>
        <p>{text}</p>
        <div aria-hidden className={`relative mt-1.5 h-2 ${back ? "rotate-180" : ""}`}>
            <span className="absolute inset-x-0 top-1/2 h-px bg-black/50" />
            <span className="absolute top-1/2 right-0 size-2 -translate-y-1/2 rotate-45 border-t border-r border-black/50" />
            <span className="absolute top-1/2 size-1.5 -translate-y-1/2 travel bg-brand" />
        </div>
    </div>
);

/** How the whole site works, from the news portals to the readers. On phones it scrolls sideways, like the tables. */
export const Architecture = ({ portals, reader, people, dashboard, supabase, site, readers }: ArchitectureProps) => (
    <div className="overflow-x-auto">
        <div className="grid min-w-240 grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1.1fr)_5.5rem_minmax(0,1.15fr)_4.5rem_minmax(0,1fr)_3.5rem_minmax(0,0.95fr)] items-center gap-y-5 text-sm">
            <Box part={portals} className="col-start-1 row-start-1" />
            <Arrow text="headlines" className="col-start-2 row-start-1" />
            <Box part={reader} className="col-start-3 row-start-1" />
            <div className="col-start-4 row-start-1 flex flex-col justify-center gap-3">
                <Arrow text="new titles" />
                <Arrow text="start signal" back />
            </div>

            <Box part={people} className="col-start-1 row-start-2" />
            <Arrow text="log in, edit" className="col-start-2 row-start-2" />
            <Box part={dashboard} className="col-start-3 row-start-2" />
            <Arrow text="articles, photos" className="col-start-4 row-start-2" />

            <div className="col-start-5 row-span-2 row-start-1 bg-night p-3 paper text-background">
                <h3 className="font-semibold">Supabase</h3>
                <p className="text-xs text-background/60">{supabase.text}</p>
                <ul className="mt-3 divide-y divide-white/15">
                    {supabase.parts.map(({ name, text, state, now }) => (
                        <li key={name} className="py-2.5 last:pb-0">
                            <span className="block font-medium">{name}</span>
                            <span className="mb-1.5 block text-xs text-background/60">{text}</span>
                            <Badge tone={state}>{now}</Badge>
                        </li>
                    ))}
                </ul>
            </div>

            <Arrow text="news, photos" className="col-start-6 row-span-2 row-start-1" />
            <Box part={site} className="col-start-7 row-span-2 row-start-1" />
            <Arrow text="pages" className="col-start-8 row-span-2 row-start-1" />
            <Box part={readers} className="col-start-9 row-span-2 row-start-1" />
        </div>
    </div>
);
