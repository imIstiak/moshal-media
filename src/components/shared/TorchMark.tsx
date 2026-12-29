"use client";

import { startFlame } from "@/components/shared/torchFlame";
import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, type RefObject } from "react";
import torch from "../../../public/brand/torch.png";

// Leave the top and bottom of the sunburst open for the flame and handle.
const rays = Array.from({ length: 12 }, (_, i) => {
    const step = i - 5;
    const base = step < -3 ? 26 : 22;
    const tip = step === 0 ? 50 : step % 2 ? 35 : 44;
    return <path key={step} d={`M${base} -1L${tip} 0 ${base} 1Z`} transform={`rotate(${step * 11.25})`} />;
});

type TorchMarkProps = {
    className: string;
    /** The site name above the torch. The smoke rises through it, and its letters turn light where the smoke is dark. */
    name?: RefObject<HTMLElement | null>;
    /** What follows the section of the torch, if the page slides over that section. */
    end?: RefObject<HTMLElement | null>;
};

export const TorchMark = ({ className, name, end }: TorchMarkProps) => {
    const flame = useRef<HTMLSpanElement>(null);
    const photo = useRef<HTMLImageElement>(null);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        const [holder, image] = [flame.current, photo.current];
        if (reducedMotion || !holder || !image) return;
        let gone = false;
        let stop: (() => void) | undefined;
        image.decode().then(
            () => {
                if (!gone) stop = startFlame(holder, image, name?.current, end?.current);
            },
            () => {}, // The photo failed to load, so there is nothing to light.
        );
        return () => {
            gone = true;
            stop?.();
        };
    }, [reducedMotion, name, end]);

    return (
        <span aria-hidden className={`relative block shrink-0 ${className}`}>
            <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full fill-current">
                {rays}
                <g transform="scale(-1 1)">{rays}</g>
            </svg>
            {/* The live flame, with room above for its smoke. */}
            <span
                ref={flame}
                className={`peer pointer-events-none absolute inset-x-0 bottom-0 opacity-0 transition-opacity duration-700 data-lit:opacity-100 ${name ? "h-[230%] md:h-[260%]" : "h-[200%]"}`}
            />
            <Image
                ref={photo}
                src={torch}
                alt=""
                fill
                sizes="(min-width: 64rem) 10rem, 8rem"
                loading="eager"
                className="object-contain transition-opacity delay-300 duration-500 peer-data-lit:opacity-0"
            />
        </span>
    )
}
