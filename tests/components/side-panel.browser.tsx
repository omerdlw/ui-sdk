import { Popover, SidePanel, type SidePanelProps } from "@omerdlw/ui-sdk";
import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

beforeEach(() => page.viewport(1200, 800));
afterEach(() => page.viewport(414, 896));

const onClose = vi.fn();

function Panel({
  name = "Awards",
  startOpen = false,
  ...props
}: Partial<SidePanelProps> & { name?: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      {/* Clear of a panel at either side, which lies over the page. */}
      <button
        onClick={() => setOpen(true)}
        style={{ marginInlineStart: 520 }}
        type="button"
      >
        Open {name}
      </button>
      <br />
      <SidePanel
        onClose={() => {
          onClose(name);
          setOpen(false);
        }}
        open={open}
        title={name}
        {...props}
      >
        {props.children ?? "Body"}
      </SidePanel>
    </>
  );
}

const panel = (name = "Awards") =>
  page.getByRole("complementary", { name }).element() as HTMLElement;
const maybe = (name = "Awards") =>
  page.getByRole("complementary", { name }).query();
const box = () => get("side-panel").getBoundingClientRect();
const away = (name?: string) =>
  Number(panel(name).style.getPropertyValue("--ui-side-panel-away"));
const room = (side: "bottom" | "left" | "right" | "top") =>
  document.documentElement.style.getPropertyValue(`--ui-panel-${side}`);
const gone = (name?: string) => expect.poll(() => maybe(name)).toBeNull();
const rest = () => expect.poll(() => away()).toBe(0);
const press = (name: string) =>
  userEvent.click(page.getByRole("button", { name }));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test.each(["left", "right"] as const)(
  "at the %s it comes to rest on its edge and leaves by it",
  async (side) => {
    render(<Panel side={side} />);
    await press("Open Awards");
    await rest();
    const edge = { left: 0, right: innerWidth };
    expect(box()[side]).toBeCloseTo(edge[side], 0);
    expect([box().top, box().height]).toEqual([0, innerHeight]);
    await userEvent.keyboard("{Escape}");
    await gone();
  },
);

test("the page goes on beside it", async () => {
  const save = vi.fn();
  render(
    <>
      <button onClick={save} type="button">
        Save
      </button>
      <Panel />
    </>,
  );
  await press("Open Awards");
  await rest();
  expect(find("side-panel-backdrop")).toBeNull();
  expect(document.documentElement.style.overflow).toBe("");
  await press("Save");
  expect(save).toHaveBeenCalledTimes(1);
  expect(maybe()).not.toBeNull();
});

test("it says what room it takes, on its own side only", async () => {
  render(<Panel />);
  expect(room("right")).toBe("");
  await press("Open Awards");
  await rest();
  expect(room("right")).toBe(`${box().width}px`);
  expect(box().width).toBeLessThan(innerWidth / 2);
  expect(room("left")).toBe("");
  await press("Close");
  await gone();
  expect(room("right")).toBe("");
});

test("on a phone it covers the window and takes no room", async () => {
  await page.viewport(375, 700);
  render(<Panel />);
  await press("Open Awards");
  await rest();
  expect(box().width).toBe(375);
  expect(room("right")).toBe("");
  await page.viewport(1200, 800);
  await expect.poll(() => room("right")).toBe(`${box().width}px`);
});

test("one at a side: another takes its place, and the other side stays", async () => {
  onClose.mockClear();
  render(
    <>
      <Panel name="Replies" />
      <Panel name="Awards" />
      <Panel name="Filters" side="left" />
    </>,
  );
  await press("Open Filters");
  await press("Open Replies");
  await press("Open Awards");
  await gone("Replies");
  expect(onClose.mock.calls).toEqual([["Replies"]]);
  expect(maybe("Filters")).not.toBeNull();
  await expect.poll(() => away("Awards")).toBe(0);
  expect(room("right")).not.toBe("");
  expect(room("left")).not.toBe("");
});

test("Escape closes the one with focus, else the one opened last", async () => {
  render(
    <>
      <Panel name="Filters" side="left" />
      <Panel name="Awards" />
    </>,
  );
  await press("Open Filters");
  await press("Open Awards");
  panel("Filters").focus();
  await userEvent.keyboard("{Escape}");
  await gone("Filters");
  expect(maybe("Awards")).not.toBeNull();

  await press("Open Filters");
  (document.activeElement as HTMLElement).blur();
  await userEvent.keyboard("{Escape}");
  await gone("Filters");
  expect(maybe("Awards")).not.toBeNull();
});

test("Escape closes what is open inside it first", async () => {
  render(
    <Panel>
      <Popover content="Words">
        <button type="button">More</button>
      </Popover>
    </Panel>,
  );
  await press("Open Awards");
  await press("More");
  await expect.poll(() => find("popover")).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => find("popover")).toBeNull();
  expect(maybe()).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await gone();
});

test("focus goes to it, and back to what opened it", async () => {
  render(<Panel />);
  const opener = page
    .getByRole("button", { name: "Open Awards" })
    .element() as HTMLElement;
  /* By key: WebKit gives a clicked button no focus to give back. */
  opener.focus();
  await userEvent.keyboard("{Enter}");
  expect(document.activeElement).toBe(panel());
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(opener);
});

test("open from the start, it takes no focus", async () => {
  render(<Panel startOpen />);
  await rest();
  expect(document.activeElement).toBe(document.body);
});

test("one that cannot be dismissed stays", async () => {
  render(<Panel dismissible={false} />);
  await press("Open Awards");
  await rest();
  expect(find("side-panel-close")).toBeNull();
  await userEvent.keyboard("{Escape}");
  await wait(60);
  expect(maybe()).not.toBeNull();
});

test.each([
  ["right", 1, 0, "body"],
  ["left", -1, 0, "body"],
  ["bottom", 0, 1, "grip"],
  ["top", 0, -1, "grip"],
] as const)(
  "at the %s a finger pulls it back to its edge, and the page follows",
  async (side, across, down, held) => {
    onClose.mockClear();
    render(<Panel side={side} />);
    await press("Open Awards");
    await rest();
    const handle = get(`side-panel-${held}`);
    handle.setPointerCapture = () => undefined;
    get("side-panel").setPointerCapture = () => undefined;
    const size = across === 0 ? box().height : box().width;
    const send = (type: string, share: number) =>
      handle.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          clientX: across * size * share,
          clientY: down * size * share,
          isPrimary: true,
          pointerId: 1,
          pointerType: "touch",
        }),
      );
    send("pointerdown", 0);
    send("pointermove", 0.6);
    expect(away()).toBeCloseTo(0.6, 1);
    expect(parseFloat(room(side))).toBeCloseTo(size * 0.4, 0);
    await wait(120);
    send("pointerup", 0.6);
    expect(onClose).toHaveBeenCalledTimes(1);
    await gone();
  },
);

test.each(["top", "bottom"] as const)(
  "at the %s it lies along that edge and takes its height",
  async (side) => {
    render(<Panel side={side} />);
    await press("Open Awards");
    await rest();
    const edge = { bottom: innerHeight, top: 0 };
    expect(box()[side]).toBeCloseTo(edge[side], 0);
    expect([box().left, box().width]).toEqual([0, innerWidth]);
    expect(box().height).toBeLessThanOrEqual(innerHeight / 2);
    expect(room(side)).toBe(`${box().height}px`);
    await userEvent.keyboard("{Escape}");
    await gone();
    expect(room(side)).toBe("");
  },
);

test("one along an edge stands between those at the sides", async () => {
  render(
    <>
      <Panel name="Filters" side="left" />
      <Panel name="Awards" />
      <Panel name="Player" side="bottom" />
    </>,
  );
  await press("Open Player");
  await press("Open Awards");
  await press("Open Filters");
  const of = (name: string) => panel(name).getBoundingClientRect();
  await expect
    .poll(() => [of("Player").left, of("Player").right])
    .toEqual([of("Filters").width, innerWidth - of("Awards").width]);
});

test("without motion it is there and gone at once", async () => {
  render(<Panel motion={false} />);
  await press("Open Awards");
  expect(away()).toBe(0);
  await userEvent.keyboard("{Escape}");
  await gone();
  expect(room("right")).toBe("");
});

test("given only children, it is a blank surface for them", () => {
  render(
    <SidePanel aria-label="Player" motion={false} onClose={onClose} open>
      <div data-testid="own">Mine</div>
    </SidePanel>,
  );
  expect(find("side-panel-header")).toBeNull();
  expect(find("side-panel-close")).toBeNull();
  const panel = get("side-panel").getBoundingClientRect();
  const own = page.getByTestId("own").element().getBoundingClientRect();
  /* The line at its inner edge is its own. */
  expect([own.top, own.right, own.width]).toEqual([
    panel.top,
    panel.right,
    panel.width - 1,
  ]);
});
