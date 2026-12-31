import { expect, test } from "vitest";

import { extend, speedOf, type Step } from "../../src/core/drag/trail";

const walk = (...steps: readonly (readonly [x: number, time: number])[]) =>
  steps.reduce<readonly Step[]>(
    (trail, [x, time]) => extend(trail, { time, x, y: 0 }),
    [],
  );

test("speed is read over the last moments only", () => {
  expect(speedOf(walk([0, 0], [40, 40]), 40).x).toBe(1000);
  expect(speedOf(walk([0, 0], [400, 500], [440, 580]), 580).x).toBe(500);
});

test("a move after a rest counts as one of the last moments", () => {
  expect(speedOf(walk([0, 0], [40, 1000]), 1000).x).toBe(500);
});

test("a pointer that waited has no speed, and one instant is no infinity", () => {
  expect(speedOf(walk([0, 0], [40, 40]), 200).x).toBe(0);
  expect(speedOf(walk([0, 0], [16, 0]), 0).x).toBe(1000);
  expect(speedOf([], 0)).toEqual({ x: 0, y: 0 });
});
