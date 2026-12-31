import { expect, test } from "vitest";

import {
  landingOf,
  pageFrom,
  type Rail,
  spanOf,
  stopAt,
  stopsOf,
} from "../../src/core/rail";

/** Ten slides of 100 with 10 between, 4 of padding, three in sight. */
const rail: Rail = {
  max: 10 * 110 - 10 + 8 - 328,
  padding: 4,
  slides: Array.from({ length: 10 }, (_, at) => ({
    start: 4 + at * 110,
    width: 100,
  })),
  view: 328,
};
const stops = stopsOf(rail, "start");

test("the last slides share the end", () => {
  expect(stops).toEqual([0, 110, 220, 330, 440, 550, 660, 770, 770, 770]);
  expect(stopAt(stops, 770)).toBe(7);
  expect(stopAt(stops, 160)).toBe(1);
});

test("centred slides stop with their middle in the middle", () => {
  const centred = stopsOf(rail, "center");
  expect(centred[0]).toBe(0);
  expect(centred[3]).toBe(334 + 50 - 164);
});

test("a slide counts as in sight only when all of it is", () => {
  expect(spanOf(rail, 0)).toEqual([0, 2]);
  expect(spanOf(rail, 50)).toEqual([1, 2]);
  expect(spanOf({ ...rail, view: 60 }, 30)).toEqual([0, -1]);
});

test("a page brings what was cut off, and goes back the same way", () => {
  expect(pageFrom(rail, stops, 0, 1)).toBe(3);
  expect(pageFrom(rail, stops, 330, -1)).toBe(0);
  expect(pageFrom(rail, stops, 440, -1)).toBe(1);
  expect(pageFrom(rail, stops, 770, -1)).toBe(4);
  expect(stops[pageFrom(rail, stops, 770, 1)]).toBe(770);
  expect(pageFrom(rail, stops, 0, -1)).toBe(0);
});

test("slides wider than the view still turn one at a time", () => {
  const wide = { ...rail, view: 90 };
  const each = stopsOf({ ...wide, max: 1008 }, "start");
  expect(pageFrom(wide, each, 110, 1)).toBe(2);
  expect(pageFrom(wide, each, 110, -1)).toBe(0);
});

test("a slow drag settles on the closest, a throw always leaves", () => {
  expect(landingOf(stops, 0, 40, 0)).toBe(0);
  expect(landingOf(stops, 0, 70, 0)).toBe(1);
  expect(landingOf(stops, 0, 5, 260)).toBe(1);
  expect(landingOf(stops, 220, 215, -260)).toBe(1);
  expect(landingOf(stops, 0, 30, 2000)).toBe(4);
  expect(landingOf(stops, 770, 770, 900)).toBe(7);
});

test("a rail without slides has nowhere to go", () => {
  const empty = { max: 0, padding: 0, slides: [], view: 100 };
  expect(stopAt([], 0)).toBe(0);
  expect(pageFrom(empty, [], 0, 1)).toBe(0);
  expect(pageFrom(empty, [], 0, -1)).toBe(0);
  expect(landingOf([], 0, 0, 900)).toBe(0);
});
