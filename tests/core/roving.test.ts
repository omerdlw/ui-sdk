import { expect, test } from "vitest";

import { stepFrom, stepOf, tabStopOf } from "../../src/core/roving/roving";

test("left and right follow the writing direction, up and down do not", () => {
  expect(stepOf("ArrowRight", false)).toBe("next");
  expect(stepOf("ArrowRight", true)).toBe("previous");
  expect(stepOf("ArrowLeft", true)).toBe("next");
  expect(stepOf("ArrowDown", true)).toBe("next");
  expect(stepOf("a", false)).toBeNull();
});

test("a step skips disabled items and goes round", () => {
  const enabled = [false, true, false, true];
  expect(stepFrom(1, "next", enabled)).toBe(3);
  expect(stepFrom(3, "next", enabled)).toBe(1);
  expect(stepFrom(1, "previous", enabled)).toBe(3);
  expect(stepFrom(3, "first", enabled)).toBe(1);
  expect(stepFrom(1, "last", enabled)).toBe(3);
  expect(stepFrom(0, "next", [false, false])).toBe(-1);
});

test("Tab always finds an open item", () => {
  expect(tabStopOf(1, [true, true])).toBe(1);
  expect(tabStopOf(-1, [false, true])).toBe(1);
  expect(tabStopOf(0, [false, true])).toBe(1);
});
