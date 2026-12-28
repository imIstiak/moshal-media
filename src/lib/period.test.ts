import assert from "node:assert/strict";
import { test } from "node:test";
import { groupDays, readPeriod, today } from "./period.ts";

test("only real days of the site make a period", () => {
  assert.deepEqual(readPeriod({ from: "2026-12-01", to: "2026-12-05" }), { from: "2026-12-01", to: "2026-12-05" });
  assert.deepEqual(readPeriod({ from: "2026-12-05", to: "2026-12-01" }), { from: "2026-12-01", to: "2026-12-05" });
  assert.deepEqual(readPeriod({ from: today(), to: today() }), { from: today(), to: today() });
  for (const wrong of ["", undefined, "0026-12-01", "2026-02-31", "2026-13-01", "2026-12-1", "2999-01-01", "x", ["2026-12-01", "2026-12-02"]]) {
    assert.equal(readPeriod({ from: wrong, to: "2026-12-05" }), undefined, String(wrong));
  }
});

test("long periods are shown in groups, without losing a day", () => {
  for (const [length, size, first] of [[1, 1, 1], [31, 1, 1], [32, 7, 4], [217, 7, 7], [218, 30, 8], [730, 30, 10]]) {
    const days = Array.from({ length }, (_, i) => i);
    const { size: found, groups } = groupDays(days);
    assert.deepEqual([found, groups[0].length, groups.flat()], [size, first, days]);
    assert.ok(groups.length <= 31);
  }
});
