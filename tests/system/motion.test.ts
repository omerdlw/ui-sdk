import { expect, test } from "vitest";

import { mergeMotion, SPRINGS } from "../../src/system";
import {
  channelsOf,
  type Clock,
  paceOf,
  poseOf,
  REST,
  transitionOf,
} from "../../src/system/motion/resolve";

const MOTION = {
  open: { rotate: 180, spring: "smooth" },
  hover: { scale: 1.1, opacity: 0.8 },
  press: { scale: 0.9, spring: "touch" },
} as const;

const clock = (change: Partial<Clock> = {}): Clock => ({
  mode: "full",
  springs: SPRINGS,
  tempo: 1,
  ...change,
});

test("an override adds to a moment, removes it, or clears the part", () => {
  expect(mergeMotion(MOTION, { press: { y: 2 } }).press).toEqual({
    scale: 0.9,
    spring: "touch",
    y: 2,
  });
  expect(mergeMotion(MOTION, { hover: false })).not.toHaveProperty("hover");
  expect(mergeMotion(MOTION, false)).toEqual({});
  expect(mergeMotion(MOTION, undefined)).toBe(MOTION);
});

test("active moments stack, and the later one wins", () => {
  expect(poseOf(MOTION, ["open", "hover", "press"], "full")).toEqual({
    ...REST,
    opacity: 0.8,
    rotate: 180,
    scale: 0.9,
  });
});

test("only channels some moment uses are animated", () => {
  expect(channelsOf(MOTION)).toEqual(["scale", "rotate", "opacity"]);
});

test("reduced motion keeps states and fades but drops gestures' movement", () => {
  const pose = poseOf(MOTION, ["open", "hover", "press"], "reduced");
  expect(pose).toEqual({ ...REST, opacity: 0.8, rotate: 180 });
  const reduced = clock({ mode: "reduced" });
  expect(transitionOf({}, reduced, "rotate")).toEqual({ duration: 0 });
  expect(transitionOf({}, reduced, "opacity")).toHaveProperty("bounce");
});

test("with motion off a state still takes its pose, at once", () => {
  expect(poseOf(MOTION, ["open", "press"], "still")).toEqual({
    ...REST,
    rotate: 180,
  });
  expect(transitionOf({}, clock({ mode: "still" }), "opacity")).toEqual({
    duration: 0,
  });
});

test("the moment that begins or ends sets the pace", () => {
  expect(paceOf(MOTION, ["open"], ["open", "press"])).toBe(MOTION.press);
  expect(paceOf(MOTION, ["open", "press"], ["open"])).toBe(MOTION.press);
  expect(paceOf(MOTION, [], ["open", "loading"])).toBe(MOTION.open);
  expect(paceOf(MOTION, [], [])).toEqual({});
});

test("tempo stretches durations and delays; the product owns the springs", () => {
  const slow = clock({
    springs: { ...SPRINGS, touch: { duration: 1, bounce: 0.5 } },
    tempo: 2,
  });
  expect(transitionOf({ delay: 0.1, spring: "touch" }, slow, "x")).toEqual({
    bounce: 0.5,
    delay: 0.2,
    duration: 2.4,
  });
  const tween = { duration: 0.3, ease: [0, 0, 1, 1] } as const;
  expect(transitionOf({ tween }, slow, "x")).toEqual({
    duration: 0.6,
    ease: [0, 0, 1, 1],
    delay: 0,
  });
});
