/** Names whom a photo is from, in the corner of its frame, which must be "relative". Hidden in small frames: there, the text beside the photo names them. */
export const Courtesy = ({ children }: { children: string }) => (
    <span className="@container pointer-events-none absolute inset-0">
        <span className="absolute right-0 bottom-0 hidden bg-black/60 px-2 py-0.5 text-[11px] text-white @[12rem]:block">{children}</span>
    </span>
);
