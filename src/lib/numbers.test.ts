import assert from "node:assert/strict";
import { test } from "node:test";
import { axisSteps, fileSize } from "./numbers.ts";

test("a chart's axis has a few round steps and covers the highest value", () => {
  assert.deepEqual(axisSteps(0), [0, 1]);
  assert.deepEqual(axisSteps(3), [0, 1, 2, 3]);
  assert.deepEqual(axisSteps(1160), [0, 500, 1000, 1500]);
  for (const highest of [1, 7, 40, 41, 99, 100, 101, 999, 12345]) {
    const steps = axisSteps(highest);
    assert.ok(steps.at(-1)! >= highest && steps.length <= 6, `${highest}: ${steps}`);
  }
});

test("file sizes are short", () => {
  assert.equal(fileSize(0), "0 KB");
  assert.equal(fileSize(16_384), "16 KB");
  assert.equal(fileSize(15_728_640), "15.7 MB");
  assert.equal(fileSize(2_500_000_000), "2.5 GB");
});
