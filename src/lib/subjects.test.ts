import assert from "node:assert/strict";
import { test } from "node:test";
import { subjectOf } from "./subjects.ts";

test("reads the subject from an address, the narrowest one first", () => {
  assert.equal(subjectOf("https://samakal.com/entertainment/article/123/title"), "entertainment");
  assert.equal(subjectOf("https://www.prothomalo.com/lifestyle/fashion/abc123"), "fashion");
  assert.equal(subjectOf("https://www.nytimes.com/2026/12/28/arts/music/some-song.html"), "entertainment");
  assert.equal(subjectOf("https://www.thedailystar.net/culture/books-literature/news/six-books-1"), "arts");
});

test("does not guess from other addresses, or from the story's own name", () => {
  for (const url of ["https://www.jugantor.com/politics/1", "https://www.bbc.co.uk/news/articles/abc", "https://example.com/news/sports", "https://example.com/", "https://example.com/constructor/1"]) assert.equal(subjectOf(url), undefined);
});
