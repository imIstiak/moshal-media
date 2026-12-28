import "server-only";
import { setTimeout } from "node:timers/promises";
import { refresh, revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";

/** Shows a saved change to readers and on the open admin page. "stories" are the fetched headlines, "content" is everything else. */
export const showChanges = (...tags: ("content" | "stories")[]) => {
  for (const tag of tags) updateTag(tag);
  // A page that was being rebuilt during the save can hold the old version, and would keep it for an hour. So it is dropped once more.
  after(async () => {
    await setTimeout(2000);
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
  });
  refresh();
};
