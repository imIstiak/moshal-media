import assert from "node:assert/strict";
import { test } from "node:test";
import { toMinutes, toParagraphs, toSlug } from "./article-text.ts";
import { can, canGrant, type Role } from "./permissions.ts";

const role = (permissions: Role["permissions"], is_owner = false): Role => ({ id: 1, name: "", permissions, is_owner });
const owner = role([], true);

test("a role allows what it lists, and the owner everything", () => {
  assert.equal(can(role(["news"]), "news"), true);
  assert.equal(can(role(["news"]), "users"), false);
  assert.equal(can(owner, "users"), true);
});

test("nobody can hand out more than they have", () => {
  const manager = role(["users", "news"]);
  assert.equal(canGrant(manager, role(["news"])), true);
  assert.equal(canGrant(manager, role(["news", "settings"])), false);
  assert.equal(canGrant(manager, owner), false);
  assert.equal(canGrant(owner, owner), true);
});

test("makes addresses, paragraphs and reading times", () => {
  assert.equal(toSlug("  Dhaka’s Café: 5 Things — to Know! "), "dhakas-cafe-5-things-to-know");
  assert.equal(toSlug("ধানের মৌসুম"), "");
  assert.deepEqual(toParagraphs("One\nline\r\n\r\n\n  Two  \n \n"), ["One\nline", "Two"]);
  assert.equal(toMinutes("word ".repeat(600)), 3);
  assert.equal(toMinutes(""), 1);
});
