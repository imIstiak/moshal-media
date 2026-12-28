// Many outlets put the subject into the address of a story: "/entertainment/bollywood/…".

const words: Record<string, string> = {
  entertainment: "entertainment entertainment-news showtime showbiz splash glitz film movies music tv-and-radio stage",
  sports: "sport sports cricket football",
  fashion: "fashion fashion-beauty",
  arts: "arts art-literature artanddesign literature books books-literature onnoalo",
  tech: "tech technology science science-tech technology-science tech-and-gadget",
  lifestyle: "lifestyle life-style lifeandstyle life-living",
  education: "education",
  health: "health",
};

const subjects = new Map(Object.entries(words).flatMap(([slug, list]) => list.split(" ").map((word) => [word, slug])));

/** The category that a story's address names, if any. The last word counts: "/lifestyle/fashion/…" is fashion. The end of the address is the story itself. */
export const subjectOf = (url: string) =>
  new URL(url).pathname
    .split("/")
    .slice(1, -1)
    .reverse()
    .map((word) => subjects.get(word))
    .find(Boolean);

/** Categories for everything from a place. A story whose subject is known belongs there instead. */
export const isGeneral = (section: string) => section === "bangladesh" || section === "world";
