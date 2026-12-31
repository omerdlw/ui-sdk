import { expect, test } from "vitest";

import { contains, pressesByKey } from "../../src/core/press/press";

const BOX = { left: 10, top: 10, right: 110, bottom: 50 };

test("a point on the edge is still inside", () => {
  expect(contains(BOX, { x: 10, y: 50 })).toBe(true);
  expect(contains(BOX, { x: 9, y: 30 })).toBe(false);
  expect(contains(BOX, { x: 60, y: 51 })).toBe(false);
});

test("Space presses a button but scrolls the page on a link", () => {
  expect(pressesByKey("Enter", true)).toBe(true);
  expect(pressesByKey(" ", false)).toBe(true);
  expect(pressesByKey(" ", true)).toBe(false);
  expect(pressesByKey("a", false)).toBe(false);
});
