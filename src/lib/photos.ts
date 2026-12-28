import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";

const MAX_PHOTO = 3_500_000;

const photos = () => db().storage.from("photos");

const isJpeg = async (file: File) => {
  const [a, b, c] = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return a === 0xff && b === 0xd8 && c === 0xff;
};

/** The photo that was chosen in a PhotoField, null without one, or a message that says why it cannot be used. */
export const readPhoto = async (form: FormData): Promise<File | null | { error: string }> => {
  const photo = form.get("photo");
  if (!(photo instanceof File) || !photo.size) return null;
  return photo.size > MAX_PHOTO || !(await isJpeg(photo)) ? { error: "This photo cannot be used. Try another one." } : photo;
};

/** Gives the name under which the photo is saved. */
export const savePhoto = async (photo: File) => {
  const name = `${randomUUID()}.jpg`;
  const { error } = await photos().upload(name, photo, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return name;
};

export const removePhoto = async (name?: string) => {
  if (name) await photos().remove([name]);
};
