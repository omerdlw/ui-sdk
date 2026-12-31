import { expect, test } from "vitest";

import { between, toggled } from "../../src/core";

test("a range runs both ways and leaves out what is closed", () => {
  const enabled = [true, true, false, true, true];
  expect(between(1, 3, enabled)).toEqual([1, 3]);
  expect(between(4, 1, enabled)).toEqual([1, 3, 4]);
  expect(between(2, 2, enabled)).toEqual([]);
});

test("toggling adds in the order of the list, and takes back", () => {
  expect(toggled([0, 4], 2)).toEqual([0, 2, 4]);
  expect(toggled([0, 2, 4], 2)).toEqual([0, 4]);
});
