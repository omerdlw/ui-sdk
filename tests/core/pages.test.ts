import { expect, test } from "vitest";

import { pagesOf } from "../../src/core";

test("few pages are all shown", () => {
  expect(pagesOf(1, 0, 1)).toEqual([]);
  expect(pagesOf(3, 7, 1)).toEqual([1, 2, 3, 4, 5, 6, 7]);
});

test("many pages keep the ends and what is near", () => {
  expect(pagesOf(1, 20, 1)).toEqual([1, 2, 3, 4, 5, "after", 20]);
  expect(pagesOf(10, 20, 1)).toEqual([1, "before", 9, 10, 11, "after", 20]);
  expect(pagesOf(20, 20, 1)).toEqual([1, "before", 16, 17, 18, 19, 20]);
});

test("on every page there are as many slots, and no gap hides one page", () => {
  for (const siblings of [0, 1, 2])
    for (let page = 1; page <= 20; page += 1) {
      const slots = pagesOf(page, 20, siblings);
      expect(slots).toHaveLength(siblings * 2 + 5);
      expect(slots).toContain(page);
      slots.forEach((slot, at) => {
        if (typeof slot === "number") return;
        const [before, after] = [slots[at - 1], slots[at + 1]] as number[];
        expect(after - before).toBeGreaterThan(2);
      });
    }
});
