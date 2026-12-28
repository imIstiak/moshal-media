"use client";

import Image from "next/image";
import { useState } from "react";
import { Courtesy } from "./Courtesy";

type OutletPhotoProps = {
    /** Its address on the server of the outlet. */
    src?: string;
    /** Whom it is from. */
    courtesy?: string;
    preload?: boolean;
    /** Size and place of the frame. */
    className: string;
    /** Shown when there is no photo, or when it does not load. */
    children?: React.ReactNode;
};

/** The photo of a fetched story. The browser gets it from the outlet itself, so that this site keeps no copy. */
export const OutletPhoto = ({ src, courtesy, preload, className, children }: OutletPhotoProps) => {
    const [failed, setFailed] = useState(false);
    if (!src || failed) return children;

    return (
        <span className={`block ${className}`}>
            {/* Without a referrer, outlets that only serve their own pages send the photo too. The size only holds the place. */}
            <Image src={src} alt="" width={1200} height={675} unoptimized preload={preload} referrerPolicy="no-referrer" onError={() => setFailed(true)} className="size-full object-cover" />
            {courtesy && <Courtesy>{courtesy}</Courtesy>}
        </span>
    );
}
