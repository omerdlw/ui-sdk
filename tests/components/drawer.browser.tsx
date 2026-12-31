import { Drawer, type DrawerProps } from "@omerdlw/ui-sdk";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const onClose = vi.fn();

function Filters(props: Partial<DrawerProps>) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer
      onClose={() => {
        onClose();
        setOpen(false);
      }}
      open={open}
      title="Filters"
      {...props}
    >
      Body
    </Drawer>
  );
}
const box = () => get("drawer-panel").getBoundingClientRect();
const away = () =>
  Number(get("drawer").style.getPropertyValue("--ui-drawer-away"));
const gone = () => expect.poll(() => find("drawer")).toBeNull();
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const pull = (target: Element, pointerType = "mouse") => {
  target.setPointerCapture = () => undefined;
  get("drawer-panel").setPointerCapture = () => undefined;
  return (type: string, x: number, y: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        clientX: x,
        clientY: y,
        isPrimary: true,
        pointerId: 1,
        pointerType,
      }),
    );
};

test.each(["left", "right", "top", "bottom"] as const)(
  "from the %s it comes to rest on its edge and leaves by it",
  async (side) => {
    render(<Filters side={side} />);
    expect(away()).toBeGreaterThan(0.5);
    await expect.poll(away).toBe(0);
    const edge = { bottom: innerHeight, left: 0, right: innerWidth, top: 0 };
    expect(box()[side]).toBeCloseTo(edge[side], 0);
    await expect
      .element(page.getByRole("dialog", { name: "Filters" }))
      .toBeVisible();
    await userEvent.keyboard("{Escape}");
    await gone();
  },
);

test("pulled a little it returns, pulled far it leaves", async () => {
  onClose.mockClear();
  render(<Filters side="bottom" />);
  await expect.poll(away).toBe(0);
  const { height } = box();
  const send = pull(get("drawer-grip"));
  send("pointerdown", 0, 0);
  send("pointermove", 0, height * 0.2);
  expect(away()).toBeCloseTo(0.2, 1);
  await expect.poll(() => get("drawer-grip").dataset.dragging).toBe("");
  await wait(120);
  send("pointerup", 0, height * 0.2);
  expect(onClose).not.toHaveBeenCalled();
  await expect.poll(away).toBe(0);

  send("pointerdown", 0, 0);
  send("pointermove", 0, height * 0.6);
  await wait(120);
  send("pointerup", 0, height * 0.6);
  expect(onClose).toHaveBeenCalledTimes(1);
  await gone();
});

test("a short throw is enough", async () => {
  onClose.mockClear();
  render(<Filters side="right" />);
  await expect.poll(away).toBe(0);
  const send = pull(get("drawer-body"), "touch");
  send("pointerdown", 0, 0);
  send("pointermove", 10, 0);
  await wait(10);
  send("pointermove", 60, 0);
  send("pointerup", 60, 0);
  expect(onClose).toHaveBeenCalledTimes(1);
  await gone();
});

test("one quick move is a throw as well", async () => {
  onClose.mockClear();
  render(<Filters side="right" />);
  await expect.poll(away).toBe(0);
  const send = pull(get("drawer-header"));
  send("pointerdown", 0, 0);
  await wait(16);
  send("pointermove", 60, 0);
  send("pointerup", 60, 0);
  expect(onClose).toHaveBeenCalledTimes(1);
  await gone();
});

test("a mouse selects text in it, and an app that says no gets it back", async () => {
  onClose.mockClear();
  render(<Filters open side="right" />);
  await expect.poll(away).toBe(0);
  const inside = pull(get("drawer-body"));
  inside("pointerdown", 0, 0);
  inside("pointermove", 200, 0);
  expect(away()).toBe(0);
  inside("pointerup", 200, 0);
  const send = pull(get("drawer-header"));
  send("pointerdown", 0, 0);
  send("pointermove", 300, 0);
  send("pointerup", 300, 0);
  expect(onClose).toHaveBeenCalledTimes(1);
  await expect.poll(away).toBe(0);
});

test("without motion it is there and gone at once", async () => {
  render(<Filters motion={false} />);
  expect(away()).toBe(0);
  await userEvent.keyboard("{Escape}");
  await gone();
});

test.each(["left", "right", "top", "bottom"] as const)(
  "from the %s it is seen travelling, though it has focus from the start",
  async (side) => {
    render(<Filters side={side} />);
    const root = get("drawer");
    const rest = { bottom: innerHeight, left: 0, right: innerWidth, top: 0 };
    expect([root.scrollLeft, root.scrollTop]).toEqual([0, 0]);
    expect(Math.abs(box()[side] - rest[side])).toBeGreaterThan(20);
    expect(get("drawer-backdrop").getBoundingClientRect().top).toBe(0);
    await expect.poll(away).toBe(0);
  },
);

test("given only children it is blank, and keeps the grip it is pulled by", () => {
  render(
    <Drawer
      aria-label="Poster"
      motion={false}
      onClose={onClose}
      open
      side="bottom"
    >
      Mine
    </Drawer>,
  );
  expect(find("drawer-header")).toBeNull();
  expect(find("drawer-close")).toBeNull();
  expect(find("drawer-grip")).not.toBeNull();
  expect(getComputedStyle(get("drawer-body")).padding).toBe("0px");
});
