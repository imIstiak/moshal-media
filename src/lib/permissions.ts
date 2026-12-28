/** What a role can allow. Everyone who can log in may look at everything but users, roles and the settings of the site. */
export const permissions = {
  news: { name: "News", text: "Publish, unpublish and archive fetched news" },
  articles: { name: "Articles", text: "Write articles and manage authors" },
  home: { name: "Home page", text: "Choose the hot topics and what the home page shows" },
  portals: { name: "News portals", text: "Add, switch, change and delete portals" },
  categories: { name: "Categories", text: "Add, change, order and delete categories" },
  users: { name: "Users and roles", text: "Add people and decide what they may change" },
  settings: { name: "Settings", text: "Switch automatic publishing on and off" },
};

export type Permission = keyof typeof permissions;
export type Role = { id: number; name: string; permissions: Permission[]; is_owner: boolean };

export const can = (role: Role, permission: Permission) => role.is_owner || role.permissions.includes(permission);

/** Nobody can hand out, change or take away more than they have themselves, and only an owner can touch owners. */
export const canGrant = (mine: Role, other: Pick<Role, "permissions" | "is_owner">) =>
  mine.is_owner || (!other.is_owner && other.permissions.every((permission) => mine.permissions.includes(permission)));
