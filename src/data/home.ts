/** The blocks of the home page, in page order, as /admin/home names them. What each one shows is kept in the database. */
export const homeBlocks = {
  flame: { name: "Beside the flame", max: 2, hasTitle: false },
  top: { name: "Top stories", max: 8, hasTitle: false },
  topics: { name: "Hot topics", max: 6, hasTitle: false },
  headlines: { name: "Latest headlines", max: 24, hasTitle: false },
  latest: { name: "Story rows", max: 12, hasTitle: false },
  list: { name: "List beside the newsletter", max: 12, hasTitle: true },
  photos: { name: "Photo row", max: 12, hasTitle: true },
  feature: { name: "Large story", max: 8, hasTitle: true },
  bottom: { name: "Last list", max: 12, hasTitle: true },
};

export type BlockKey = keyof typeof homeBlocks;

export type HomeBlock = {
  key: BlockKey;
  shown: boolean;
  /** Fills the places left by pinned news with the newest news. */
  auto: boolean;
  /** News on hot topics gets these free places first. */
  hot_first: boolean;
  count: number;
  /** Null means every category. */
  section: string | null;
  /** The category's name is used when a title is empty. */
  title_en: string;
  title_bn: string;
};

/** News chosen by hand for a block: one of our articles, or a fetched headline. */
export type HomePin = { block: BlockKey; article: string | null; story: number | null };
