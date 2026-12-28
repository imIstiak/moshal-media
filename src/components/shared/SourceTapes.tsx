"use client";

import { dictionary, type Locale } from "@/data/dictionary";
import { sources } from "@/data/sources";
import Image from "next/image";
import { Fragment } from "react";

const SECONDS_PER_OUTLET = 4;

type TapeProps = {
    locale: Locale;
    groups: (keyof typeof sources)[];
    /** Colors and tilt of the strip. */
    className: string;
    trackClassName?: string;
};

const Tape = ({ locale, groups, className, trackClassName = "" }: TapeProps) => {
    const names = dictionary[locale].sources.groups;
    const outlets = groups.reduce((total, group) => total + sources[group].length, 0);

    const list = (copy: boolean) => (
        <div aria-hidden={copy} className={`flex items-center ${copy ? "motion-reduce:hidden" : ""}`}>
            {groups.map((group) => (
                <Fragment key={group}>
                    <h3 className="sr-only">{names[group]}</h3>
                    <ul className="flex">
                        {sources[group].map(({ name, href, logo }) => (
                            <li
                                key={href}
                                className="flex items-center after:mx-6 after:size-2 after:rotate-45 after:bg-current lg:after:mx-10"
                            >
                                <a href={href} target="_blank" rel="noopener" tabIndex={copy ? -1 : undefined} className="block">
                                    {/* Loaded early, at low priority: lazy images would pop in as they slide into view. */}
                                    <Image {...logo} alt={name[locale]} unoptimized loading="eager" fetchPriority="low" className="h-9 w-auto max-w-none lg:h-12" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </Fragment>
            ))}
        </div>
    );

    return (
        <div
            className={`group/tape paper -mx-4 overflow-hidden py-1.5 text-ink motion-reduce:overflow-x-auto lg:py-2 ${className}`}
            // Tabbing to an outlet stops the strip at its start and scrolls to the logo, which may have slid out of view.
            onFocus={({ target }) => target.matches(":focus-visible") && target.scrollIntoView({ block: "nearest", inline: "center" })}
            onBlur={(event) => event.currentTarget.scrollTo(0, 0)}
        >
            {/* Two copies, moved by the width of one, make an endless loop. */}
            <div
                className={`flex w-max animate-tape group-hover/tape:[animation-play-state:paused] group-active/tape:[animation-play-state:paused] group-has-focus-visible/tape:animate-none motion-reduce:animate-none motion-reduce:px-8 ${trackClassName}`}
                style={{ animationDuration: `${outlets * SECONDS_PER_OUTLET}s` }}
            >
                {list(false)}
                {list(true)}
            </div>
        </div>
    );
};

/** The news outlets on two tilted strips that slide in opposite directions, and stop while pointed at, pressed or focused. */
export const SourceTapes = ({ locale }: { locale: Locale }) => (
    <div className="overflow-x-clip py-[2vw]">
        <Tape
            locale={locale}
            groups={["newspapers", "online"]}
            className="-rotate-2 bg-[#ffe999]"
        />
        <Tape
            locale={locale}
            groups={["television", "international"]}
            className="mt-[2.5vw] rotate-[1.5deg] bg-white"
            trackClassName="[animation-direction:reverse]"
        />
    </div>
);
