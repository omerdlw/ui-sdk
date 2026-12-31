import { expect, test } from "vitest";

import { fractionOf, snap, stepped, valueAt } from "../../src/core";

test("a value lands on the nearest step, without binary crumbs", () => {
  expect(snap(0.31, { max: 1, min: 0, step: 0.1 })).toBe(0.3);
  expect(snap(7, { max: 20, min: 1, step: 5 })).toBe(6);
  expect(snap(2e-7, { max: 1, min: 0, step: 1e-7 })).toBe(2e-7);
});

test("it stays inside, on the last whole step", () => {
  expect(snap(99, { max: 10, min: 0, step: 4 })).toBe(8);
  expect(snap(-5, { max: 10, min: 0, step: 4 })).toBe(0);
});

test("a value and its place are each other's opposite", () => {
  const range = { max: 10, min: -10, step: 1 };
  expect(fractionOf(5, range)).toBe(0.75);
  expect(valueAt(0.75, range)).toBe(5);
  expect(fractionOf(5, { max: 0, min: 0 })).toBe(0);
});

test("steps land on the grid, and stop at the last whole one", () => {
  const range = { max: 10, min: 0, step: 3 };
  expect(stepped(7, 1, range)).toBe(9);
  expect(stepped(7, -1, range)).toBe(6);
  expect(stepped(9, 1, range)).toBe(9);
  expect(stepped(10, 1, range)).toBe(10);
  expect(stepped(1, -1, range)).toBe(0);
  const open = { max: Infinity, min: -Infinity, step: 0.1 };
  expect(stepped(0.2, 1, open)).toBe(0.3);
  expect(stepped(0, -10, open)).toBe(-1);
  expect(stepped(12, 10, { ...open, step: 1 })).toBe(22);
});
