import { expect, test, vi } from "vitest";

import { useDrag, useScrub } from "../../src/core";
import { render } from "../support/render";

const calls = vi.fn<(...told: unknown[]) => void>();
const outer = vi.fn<(...told: unknown[]) => void>();

function Track() {
  const drag = useDrag({
    canHold: () => true,
    onEnd: () => outer("end"),
    onMove: () => outer("move"),
    onStart: () => outer("start"),
  });
  const scrub = useScrub({
    disabled: false,
    onEnd: (outcome) => calls(outcome),
    onMove: (x) => calls("move", x),
    onStart: (x) => calls("start", x),
  });
  return (
    <div {...drag.props}>
      <i {...scrub.props} />
    </div>
  );
}

const send = (type: string, x: number, pointerType: string) => {
  const track = document.querySelector("i")!;
  track.setPointerCapture = () => undefined;
  track.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      clientX: x,
      isPrimary: true,
      pointerId: 1,
      pointerType,
    }),
  );
};

test("a mouse counts from the press; what lies around does not hear of it", () => {
  calls.mockClear();
  render(<Track />);
  send("pointerdown", 10, "mouse");
  send("pointermove", 40, "mouse");
  send("pointerup", 40, "mouse");
  expect(calls.mock.calls).toEqual([["start", 10], ["move", 40], ["dropped"]]);
  expect(outer).not.toHaveBeenCalled();
});

test("a finger counts once it moves sideways or taps, never when it scrolls", () => {
  calls.mockClear();
  render(<Track />);
  send("pointerdown", 10, "touch");
  send("pointercancel", 10, "touch");
  expect(calls).not.toHaveBeenCalled();
  send("pointerdown", 10, "touch");
  send("pointermove", 30, "touch");
  send("pointercancel", 30, "touch");
  expect(calls.mock.calls).toEqual([["start", 30], ["cancelled"]]);
  calls.mockClear();
  send("pointerdown", 10, "touch");
  send("pointerup", 10, "touch");
  expect(calls.mock.calls).toEqual([["start", 10], ["dropped"]]);
});
