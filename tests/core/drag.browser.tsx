import { expect, test, vi } from "vitest";

import { useDrag } from "../../src/core";
import { pointer, render } from "../support/render";

const spies = () => ({
  onClick: vi.fn(),
  onEnd: vi.fn(),
  onMove: vi.fn(),
  onStart: vi.fn(),
});

function Track({ onClick, ...options }: ReturnType<typeof spies>) {
  const drag = useDrag({
    ...options,
    canHold: (target) => target.matches("button"),
  });
  return (
    <div {...drag.props} data-held={drag.held}>
      <button onClick={onClick}>Grip</button>
      <i>Edge</i>
    </div>
  );
}

function setup() {
  const calls = spies();
  render(<Track {...calls} />);
  const grip = document.querySelector("button")!;
  grip.parentElement!.setPointerCapture = () => undefined;
  const send = (type: string, x: number, on: Element = grip) =>
    on.dispatchEvent(pointer(type, x, 0));
  return { ...calls, grip, send };
}

const click = (element: Element) =>
  element.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));

test("a press that barely moves stays a click", () => {
  const { grip, onClick, onEnd, onStart, send } = setup();
  send("pointerdown", 10);
  send("pointermove", 12);
  send("pointerup", 12);
  click(grip);
  expect(onStart).not.toHaveBeenCalled();
  expect(onEnd).not.toHaveBeenCalled();
  expect(onClick).toHaveBeenCalledTimes(1);
});

test("a drag reports its distance and swallows only its own click", () => {
  const { grip, onClick, onEnd, onMove, onStart, send } = setup();
  send("pointerdown", 10);
  send("pointermove", 40);
  send("pointerup", 40);
  click(grip);
  expect(onStart).toHaveBeenCalledTimes(1);
  expect(onMove).toHaveBeenLastCalledWith({ x: 30, y: 0 });
  expect(onEnd).toHaveBeenCalledExactlyOnceWith("dropped", expect.anything());
  expect(onClick).not.toHaveBeenCalled();
  click(grip);
  expect(onClick).toHaveBeenCalledTimes(1);
});

test("a drag the browser takes away is cancelled", () => {
  const { onEnd, send } = setup();
  send("pointerdown", 10);
  send("pointermove", 40);
  send("pointercancel", 40);
  send("lostpointercapture", 40);
  expect(onEnd).toHaveBeenCalledExactlyOnceWith("cancelled", expect.anything());
});

test("what cannot be held does not drag", () => {
  const { onStart, send } = setup();
  const edge = document.querySelector("i")!;
  send("pointerdown", 10, edge);
  send("pointermove", 40, edge);
  expect(onStart).not.toHaveBeenCalled();
});

test("a pointer too fast to be seen leaving is followed all the same", () => {
  const { onEnd, onMove, send } = setup();
  send("pointerdown", 10);
  send("pointermove", 200, document.body);
  expect(onMove).toHaveBeenLastCalledWith({ x: 190, y: 0 });
  send("pointerup", 200, document.body);
  expect(onEnd).toHaveBeenCalledTimes(1);
  send("pointermove", 60);
  expect(onMove).toHaveBeenCalledTimes(1);
});

test("a press let go elsewhere leaves nothing held", () => {
  const { onStart, send } = setup();
  send("pointerdown", 10);
  send("pointerup", 200, document.body);
  send("pointermove", 60);
  expect(onStart).not.toHaveBeenCalled();
});

test("it says how fast it was let go, and that a rest has no speed", async () => {
  const { onEnd, send } = setup();
  const speed = () => (onEnd.mock.lastCall as [string, { x: number }])[1].x;
  const wait = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  send("pointerdown", 10);
  await wait(20);
  send("pointermove", 60);
  send("pointerup", 60);
  expect(speed()).toBeGreaterThan(400);
  send("pointerdown", 60);
  send("pointermove", 10);
  await wait(150);
  send("pointerup", 10);
  expect(speed()).toBe(0);
});
