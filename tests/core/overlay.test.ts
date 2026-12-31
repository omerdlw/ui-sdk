import { expect, test } from "vitest";

import { spotFor } from "../../src/core/overlay/anchor";

const view = { height: 600, width: 400 };
const at = (left: number, top: number) => ({
  bottom: top + 40,
  left,
  right: left + 100,
  top,
});
const spot = (left: number, top: number, height = 200, rtl = false) =>
  spotFor(at(left, top), { height, width: 160 }, view, rtl);

test("it opens below, or above when only that side has the room", () => {
  expect(spot(50, 100)).toMatchObject({ left: 50, side: "bottom", top: 146 });
  expect(spot(50, 500)).toMatchObject({ side: "top", top: 294 });
});

test("too tall for both, it takes the roomier side and its height", () => {
  expect(spot(50, 100, 900)).toMatchObject({ room: 446, side: "bottom" });
  expect(spot(50, 400, 900)).toMatchObject({ room: 386, side: "top", top: 8 });
});

test("it lines up with the start and stays on the screen", () => {
  expect(spot(200, 100, 200, true).left).toBe(140);
  expect(spot(330, 100).left).toBe(232);
  expect(spot(-20, 100).left).toBe(8);
});

test("beside the anchor it is level with its middle and turns when it must", () => {
  const beside = (left: number, side: "left" | "right") =>
    spotFor(at(left, 100), { height: 20, width: 60 }, view, false, {
      align: "center",
      side,
    });
  expect(beside(150, "right")).toMatchObject({
    left: 256,
    side: "right",
    top: 110,
  });
  expect(beside(150, "left")).toMatchObject({ left: 84, side: "left" });
  expect(beside(20, "left")).toMatchObject({ left: 126, side: "right" });
});

test("it lines up with the end, which is at the left in right-to-left", () => {
  const end = (rtl: boolean) =>
    spotFor(at(200, 100), { height: 200, width: 160 }, view, rtl, {
      align: "end",
    });
  expect(end(false).left).toBe(140);
  expect(end(true).left).toBe(200);
});

test("it takes the side with room for what it may grow to", () => {
  const side = (least?: number) =>
    spotFor(at(50, 400), { height: 60, width: 160 }, view, false, { least })
      .side;
  expect(side()).toBe("bottom");
  expect(side(320)).toBe("top");
});

test("at a pointer it stands on the point, with no gap to keep", () => {
  const point = { x: 100, y: 200 };
  const edges = { bottom: 200, left: 100, right: 100, top: 200 };
  expect(
    spotFor(edges, { height: 100, width: 160 }, view, false, { at: point }),
  ).toMatchObject({ left: 100, side: "bottom", top: 200 });
});
