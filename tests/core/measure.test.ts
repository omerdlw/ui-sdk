import { expect, test } from "vitest";

import { nearest } from "../../src/core";

const box = (x: number, width: number) => ({ height: 10, width, x, y: 0 });

test("the nearest box is the one whose middle is closest", () => {
  const boxes = [box(0, 40), box(40, 100), box(140, 20)];
  expect(nearest(boxes, 0)).toBe(boxes[0]);
  expect(nearest(boxes, 60)).toBe(boxes[1]);
  expect(nearest(boxes, 500)).toBe(boxes[2]);
  expect(nearest([], 0)).toBeUndefined();
});
