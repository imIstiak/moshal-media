import type { Lead } from "@/lib/content";
import Image from "next/image";
import { Courtesy } from "./Courtesy";
import { OutletPhoto } from "./OutletPhoto";

/** Fills the frame of a fetched story that has no photo. The letters get as large as the longest side allows. */
const Poster = ({ word, outlet, logo }: NonNullable<Lead["poster"]>) => {
    // Marks above or below a Bangla letter take no width.
    const letters = word.replace(/\p{Mn}/gu, "").length;
    return (
        <div aria-hidden className="grid size-full place-content-center bg-brand pb-[6%] paper text-ink [container-type:size]">
            <span className="headline whitespace-nowrap" style={{ fontSize: `min(62cqh, ${115 / letters}cqw)` }}>
                {word}
            </span>
            {/* In a small frame it would cover the word. */}
            <span className="absolute right-[4%] bottom-[8%] hidden -rotate-2 bg-white px-3 py-1.5 paper @xs:block lg:px-7 lg:py-3">
                {logo ? <Image {...logo} alt="" unoptimized className="h-6 w-auto max-w-none lg:h-12" /> : <span className="font-bold lg:text-xl">{outlet}</span>}
            </span>
        </div>
    );
};

type LeadPhotoProps = {
    lead: Pick<Lead, "photo" | "poster">;
    /** Only used for the photos of our own articles: an outlet sends every reader the same size. */
    sizes: string;
    /** Replaces the description of the photo, for places where it would only repeat. */
    alt?: string;
    preload?: boolean;
};

/** The photo of a story in a list, or what stands in for it. Fills its frame, which must be "relative". */
export const LeadPhoto = ({ lead: { photo, poster }, sizes, alt = photo?.alt ?? "", preload }: LeadPhotoProps) => {
    if (!poster)
        return (
            photo && (
                <>
                    <Image src={photo.src} alt={alt} fill preload={preload} sizes={sizes} className="object-cover" />
                    {photo.courtesy && <Courtesy>{photo.courtesy}</Courtesy>}
                </>
            )
        );
    return (
        <OutletPhoto key={photo?.src} src={photo?.src} courtesy={photo?.courtesy} preload={preload} className="absolute inset-0">
            <Poster {...poster} />
        </OutletPhoto>
    );
}
