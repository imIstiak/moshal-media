import assert from "node:assert/strict";
import { test } from "node:test";
import { newsHref, newsSlug, storyId } from "./article-text.ts";

test("makes an address from a headline in both languages and finds the story again", () => {
  assert.equal(newsSlug({ id: 12, title: "Dhaka's metro: 5 new stations!" }), "dhakas-metro-5-new-stations-12");
  assert.equal(newsSlug({ id: 7, title: "শেখ হাসিনার বিচার" }), "শেখ-হাসিনার-বিচার-7".normalize());
  assert.equal(newsSlug({ id: 7, title: "???" }), "7");
  for (const title of ["Trains in 2026", "শেখ হাসিনার বিচার", "???"]) assert.equal(storyId(newsSlug({ id: 345, title })), 345);
  for (const slug of ["none", "a-1b", "", "x-1234567890123456"]) assert.equal(storyId(slug), 0);
});

test("keeps the address short enough for a file name", () => {
  assert.ok(newsHref({ id: 123456789, title: "বাংলাদেশের প্রধানমন্ত্রী ".repeat(20) }).length < 210);
});
