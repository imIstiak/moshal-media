import type { Status } from "@/lib/db";

const changes: { status: Status; name: string; short: string }[] = [
  { status: "published", name: "Publish", short: "Publish" },
  { status: "draft", name: "Move to drafts", short: "To drafts" },
  { status: "archived", name: "Archive", short: "Archive" },
];

/** What can be done with fetched news of a status. Its text belongs to the outlet, so nobody can edit it. */
export const changesFor = (status: Status) => changes.filter((change) => change.status !== status);
