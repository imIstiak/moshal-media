/** The blocks of the home page, in page order, as /admin/home names them. What each one shows is kept in the database. */
export const homeBlocks = {
  flame: { name: "Beside the flame", text: "Two short stories, left and right of the torch.", max: 2, hasTitle: false },
  top: { name: "Top stories", text: "The large slider.", max: 8, hasTitle: false },
  topics: { name: "Hot topics", text: "Bangladesh and the world side by side, then subjects such as sports and fashion, with the newest headlines on each.", max: 6, hasTitle: false },
  headlines: { name: "Latest headlines", text: "Fetched from other outlets. Their photos are not ours, so they are shown as text here.", max: 24, hasTitle: false },
  latest: { name: "Story rows", text: "One wide row per story.", max: 12, hasTitle: false },
  list: { name: "List beside the newsletter", text: "Small photos and headlines.", max: 12, hasTitle: true },
  photos: { name: "Photo row", text: "Tall photos that slide sideways.", max: 12, hasTitle: true },
  feature: { name: "Large story", text: "One large story, with links to the others under it.", max: 8, hasTitle: true },
  bottom: { name: "Last list", text: "Small photos and headlines.", max: 12, hasTitle: true },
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
