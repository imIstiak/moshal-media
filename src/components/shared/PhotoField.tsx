"use client";

import { Avatar, fieldLabel } from "@/components/shared/AdminUi";
import { useState } from "react";

const MAX_SIDE = 1600;

/** Makes a photo small enough to send. Drawing it again also drops hidden data, such as the place where it was taken. */
const shrink = async (file: File) => {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return new File([blob!], "photo.jpg", { type: "image/jpeg" });
};

type PhotoFieldProps = {
    /** The address of the photo that is saved now. */
    current?: string;
    disabled?: boolean;
    /** The name of the person in the photo. It is then a round picture to click on. */
    person?: string;
};

export const PhotoField = ({ current, disabled, person }: PhotoFieldProps) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const shown = preview ?? current;

    const choose = async (input: HTMLInputElement) => {
        const file = input.files?.[0];
        if (!file) return setPreview(null);
        const files = new DataTransfer();
        try {
            files.items.add(await shrink(file));
            setPreview(URL.createObjectURL(files.files[0]));
            setError(null);
        } catch {
            setPreview(null);
            setError("This photo could not be read. Use a JPEG, PNG or WebP file.");
        }
        // The small copy takes the place of the chosen file, or nothing does if it could not be read.
        input.files = files.files;
    };

    const picture = (shape: string) =>
        // eslint-disable-next-line @next/next/no-img-element -- a local preview, which the image optimizer cannot read
        shown && <img src={shown} alt="" className={`bg-amber-100 object-cover ${shape}`} />;

    const input = (look: string) => (
        <input type="file" name="photo" accept="image/*" disabled={disabled} onChange={(event) => choose(event.currentTarget)} className={look} />
    );

    return (
        <div className={person === undefined ? undefined : "w-24 shrink-0"}>
            {person === undefined ? (
                <>
                    {picture("mb-3 aspect-3/2 w-full")}
                    <label className={fieldLabel}>
                        {shown ? "Replace the photo" : "Photo"}
                        {input("mt-1 block w-full text-sm font-normal file:mr-3 file:cursor-pointer file:border file:border-amber-300 file:bg-white file:px-3 file:py-1.5")}
                    </label>
                </>
            ) : (
                <label className="group relative block cursor-pointer text-center text-xs font-medium outline-offset-4 has-focus-visible:outline-2">
                    {picture("size-24 rounded-full") || <Avatar name={person} isLarge />}
                    <span aria-hidden className="absolute top-16 right-0 grid size-8 place-content-center rounded-full border-2 border-amber-100 bg-ink text-brand transition-colors group-hover:bg-brand group-hover:text-ink">
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                            <path d="M3 8h4l2-3h6l2 3h4v11H3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
                        </svg>
                    </span>
                    <span className="mt-2 block underline-offset-4 group-hover:underline">{shown ? "Change photo" : "Add photo"}</span>
                    {input("sr-only")}
                </label>
            )}
            {error && (
                <p role="alert" className="mt-2 text-sm text-red-800">
                    {error}
                </p>
            )}
        </div>
    );
};
