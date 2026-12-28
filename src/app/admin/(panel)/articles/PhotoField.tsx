"use client";

import { fieldLabel } from "@/components/shared/AdminUi";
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

export const PhotoField = ({ current, disabled }: { current?: string; disabled?: boolean }) => {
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

  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, which the image optimizer cannot read */}
      {shown && <img src={shown} alt="" className="mb-3 aspect-3/2 w-full bg-black/5 object-cover" />}
      <label className={fieldLabel}>
        {shown ? "Replace the photo" : "Photo"}
        <input
          type="file"
          name="photo"
          accept="image/*"
          disabled={disabled}
          onChange={(event) => choose(event.currentTarget)}
          className="mt-1 block w-full text-sm font-normal file:mr-3 file:cursor-pointer file:border file:border-black/20 file:bg-white file:px-3 file:py-1.5"
        />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
};
