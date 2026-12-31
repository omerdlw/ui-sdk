import { useLayoutEffect, useRef } from "react";
import { expect, test, vi } from "vitest";

import { useGlide } from "../../src/system/glide";
import { SPRINGS } from "../../src/system/motion";
import { pointer, render } from "../support/render";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let go: (index: number) => void = () => undefined;

function Track({
  mode = "full",
  onSettle = () => undefined,
  start = 0,
}: {
  mode?: "full" | "reduced";
  onSettle?: (index: number) => void;
  start?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const glide = useGlide({
    align: "start",
    clock: { mode, springs: SPRINGS, tempo: 1 },
    move: { spring: "snappy" },
    onSettle,
    order: "",
    start,
    track,
  });
  useLayoutEffect(() => {
    go = glide.goTo;
  });
  return (
    <div
      {...glide.props}
      data-current={glide.sight.current}
      ref={track}
      style={{
        display: "flex",
        overflowX: "auto",
        position: "relative",
        scrollSnapType: "x mandatory",
        width: 300,
      }}
    >
      {[0, 1, 2, 3, 4, 5].map((slide) => (
        <div
          key={slide}
          style={{ flex: "0 0 300px", height: 50, scrollSnapAlign: "start" }}
        />
      ))}
    </div>
  );
}

const track = () => document.querySelector<HTMLElement>("[data-current]")!;

test("travels without turning back or jumping, and snaps where it stops", async () => {
  const onSettle = vi.fn();
  render(<Track onSettle={onSettle} />);
  const seen: number[] = [];
  let watching = true;
  const watch = () => {
    seen.push(track().scrollLeft);
    if (watching) requestAnimationFrame(watch);
  };
  watch();
  go(2);
  expect(onSettle).toHaveBeenCalledExactlyOnceWith(2);
  await expect.poll(() => track().style.scrollSnapType).not.toBe("none");
  await wait(200);
  watching = false;
  expect(track().scrollLeft).toBeCloseTo(600, 0);
  expect(new Set(seen).size).toBeGreaterThan(5);
  expect(track().dataset.current).toBe("2");
  expect(onSettle).toHaveBeenCalledOnce();
});

test("a drag follows the pointer and lands on a slide", async () => {
  const onSettle = vi.fn();
  render(<Track onSettle={onSettle} />);
  const node = track();
  node.setPointerCapture = () => undefined;
  node.hasPointerCapture = () => true;
  const send = (type: string, x: number) =>
    node.dispatchEvent(pointer(type, x, 10));
  send("pointerdown", 250);
  send("pointermove", 240);
  send("pointermove", 50);
  await expect.poll(() => node.scrollLeft).toBeCloseTo(200, 0);
  expect(onSettle).not.toHaveBeenCalled();
  await wait(80);
  send("pointerup", 50);
  expect(onSettle).toHaveBeenCalledExactlyOnceWith(1);
  await expect.poll(() => node.scrollLeft).toBeCloseTo(300, 0);
});

test("a scroll by the browser is told once it rests", async () => {
  const onSettle = vi.fn();
  render(<Track onSettle={onSettle} />);
  track().scrollLeft = 900;
  await expect.poll(() => onSettle.mock.calls).toEqual([[3]]);
  expect(track().dataset.current).toBe("3");
});

test("opens at a slide without a word", async () => {
  const onSettle = vi.fn();
  render(<Track onSettle={onSettle} start={4} />);
  expect(track().scrollLeft).toBeCloseTo(1200, 0);
  await wait(250);
  expect(onSettle).not.toHaveBeenCalled();
});

test("with reduced motion it is there at once", async () => {
  render(<Track mode="reduced" />);
  go(3);
  await wait(50);
  expect(track().scrollLeft).toBeCloseTo(900, 0);
});
