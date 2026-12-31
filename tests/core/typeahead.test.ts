import { expect, test } from "vitest";

import { matchOf } from "../../src/core/typeahead/typeahead";

const TEXTS = ["Canada", "Chile", "İzlanda", "Çin", "Closed"];
const ALL = TEXTS.map(() => true);
const find = (typed: string, current = -1, enabled = ALL) =>
  matchOf(TEXTS, enabled, typed, current);

test("it finds what begins with the letters, whatever their case or accent", () => {
  expect(find("ch")).toBe(1);
  expect(find("i")).toBe(2);
  expect(find("cin")).toBe(3);
  expect(find("x")).toBe(-1);
});

test("one letter again goes on to the next, round and past the disabled", () => {
  expect(find("c", 0)).toBe(1);
  expect(find("cc", 1)).toBe(3);
  expect(find("c", 3, [true, true, true, true, false])).toBe(0);
});

test("a longer word may stay where it is", () => {
  expect(find("ca", 0)).toBe(0);
});
