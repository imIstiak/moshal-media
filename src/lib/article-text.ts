/** Turns a title into the last part of an address. Bangla letters have no place there, so a Bangla title gives "". */
export const toSlug = (title: string) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)
    .replace(/-$/, "");

/** An empty line starts a new paragraph. */
export const toParagraphs = (body: string) =>
  body
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

/** Minutes to read, at 200 words a minute. */
export const toMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));

/**
 * The last part of the address of a fetched story: the first words of its headline, also in Bangla, and its number.
 * Only the number finds the story, so old links keep working when an outlet rewords a headline.
 */
export const newsSlug = ({ id, title }: { id: number; title: string }) => {
  const words = title.normalize().toLowerCase().replace(/['’\u200c\u200d]/g, "").match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  let slug = "";
  for (const word of words) {
    // A Bangla letter counts as nine characters in an address, and the name of a built page may have at most 255.
    if (encodeURIComponent(slug + word).length > 180) break;
    slug += `${word}-`;
  }
  return slug + id;
};

export const newsHref = (story: { id: number; title: string }) => `/news/${encodeURIComponent(newsSlug(story))}`;

/** The number at the end of the address of a story. */
export const storyId = (slug: string) => Number(/(?:^|-)(\d{1,15})$/.exec(slug)?.[1] ?? 0);
