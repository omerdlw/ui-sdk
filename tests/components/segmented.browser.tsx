import { Segmented, type SegmentedProps, UIProvider } from "@omerdlw/ui-sdk";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, matrixOf, pointer, render } from "../support/render";
import { contrast } from "../support/themes";

const ITEMS = [
  { label: "Map", value: "map" },
  { label: "List", value: "list" },
  { label: "Statistics", value: "stats" },
] as const;

type Value = (typeof ITEMS)[number]["value"];

const Views = (props: Partial<SegmentedProps<Value>>) => (
  <Segmented aria-label="View" defaultValue="map" items={ITEMS} {...props} />
);

const radio = (name: string) => page.getByRole("radio", { exact: true, name });
const segment = (value: string) =>
  document.querySelector<HTMLElement>(`[data-value="${value}"]`)!;
const middle = (element: Element) => {
  const { height, left, top, width } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};
const gap = (value: string) =>
  Math.abs(middle(get("segmented-thumb")).x - middle(segment(value)).x);
const send = (element: Element, type: string, x: number, y: number) =>
  element.dispatchEvent(pointer(type, x, y));
const MONTHS = "January February March April May June July August"
  .split(" ")
  .map((month) => ({ label: month, value: month }));
const hold = (element: HTMLElement) => {
  element.setPointerCapture = () => undefined;
  element.hasPointerCapture = () => true;
  return middle(element);
};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("it is a named group with one choice, and a click changes it", async () => {
  const onChange = vi.fn();
  render(<Views onChange={onChange} />);
  await expect
    .element(page.getByRole("radiogroup", { name: "View" }))
    .toBeInTheDocument();
  await expect.element(radio("Map")).toBeChecked();
  await radio("List").click();
  await expect.element(radio("List")).toBeChecked();
  expect(segment("list").dataset.focused).toBeUndefined();
  await expect.element(radio("Map")).not.toBeChecked();
  await radio("List").click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("list");
});

test("it is one Tab stop; arrows, Home and End choose, past what is disabled", async () => {
  const items = [ITEMS[0], { ...ITEMS[1], disabled: true }, ITEMS[2]];
  render(<Views items={items} />);
  segment("map").focus();
  expect(document.querySelectorAll('[role="radio"][tabindex="0"]').length).toBe(
    1,
  );
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(radio("Statistics")).toBeChecked();
  await expect.element(radio("Statistics")).toHaveFocus();
  await expect.poll(() => segment("stats").dataset.focused).toBe("");
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(radio("Map")).toBeChecked();
  await userEvent.keyboard("{End}");
  await expect.element(radio("Statistics")).toBeChecked();
  await userEvent.keyboard("{Home}");
  await expect.element(radio("Map")).toBeChecked();
});

test("right to left turns the arrows round and keeps the thumb in place", async () => {
  render(
    <div dir="rtl">
      <Views defaultValue="list" />
    </div>,
  );
  await expect.poll(() => gap("list")).toBeLessThan(1);
  segment("list").focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(radio("Map")).toBeChecked();
  await expect.poll(() => gap("map")).toBeLessThan(1);
});

test("the thumb starts in place and travels to the next choice", async () => {
  render(<Views motion={{ thumb: { move: { spring: "heavy" } } }} />);
  expect(gap("map")).toBeLessThan(1);
  segment("stats").click();
  await expect.poll(() => gap("map")).toBeGreaterThan(4);
  expect(gap("stats")).toBeGreaterThan(1);
  await expect.poll(() => gap("stats"), { timeout: 3000 }).toBeLessThan(1);
  await expect
    .poll(() => get("segmented-thumb").offsetWidth)
    .toBe(segment("stats").offsetWidth);
});

test("a pose given to move holds only on the way", async () => {
  render(
    <Views motion={{ thumb: { move: { rotate: 20, spring: "heavy" } } }} />,
  );
  const thumb = get("segmented-thumb");
  segment("stats").click();
  await expect.poll(() => matrixOf(thumb).b).toBeGreaterThan(0.02);
  expect(thumb.dataset.moving).toBe("");
  await expect
    .poll(() => thumb.dataset.moving, { timeout: 3000 })
    .toBeUndefined();
  await expect
    .poll(() => Math.abs(matrixOf(thumb).b), { timeout: 3000 })
    .toBeLessThan(0.001);
});

test("with motion off the thumb is there at once", async () => {
  render(<Views motion={false} />);
  segment("stats").click();
  await expect.poll(() => gap("stats"), { interval: 5 }).toBeLessThan(1);
  expect(get("segmented-thumb").dataset.moving).toBeUndefined();
});

test("a resize carries the thumb along without a journey", async () => {
  const at = (width: number) => (
    <div style={{ width }}>
      <Views
        defaultValue="stats"
        motion={{ thumb: { move: { spring: { bounce: 0, duration: 20 } } } }}
        width="full"
      />
    </div>
  );
  const draw = render(at(600));
  expect(gap("stats")).toBeLessThan(1);
  draw(at(360));
  await expect.poll(() => gap("stats")).toBeLessThan(1);
});

test("dragged, the thumb follows the pointer and takes the segment it is dropped on", async () => {
  const onChange = vi.fn();
  render(<Views onChange={onChange} />);
  const from = segment("map");
  from.setPointerCapture = () => undefined;
  from.hasPointerCapture = () => true;
  const start = middle(from);
  const end = middle(segment("stats"));

  send(from, "pointerdown", start.x, start.y);
  send(from, "pointermove", start.x + 20, start.y);
  await expect
    .poll(() => middle(get("segmented-thumb")).x)
    .toBeCloseTo(start.x + 20, 0);
  send(from, "pointermove", end.x + 500, start.y);
  await expect.poll(() => segment("stats").dataset.selected).toBe("");
  await expect.poll(() => gap("stats")).toBeLessThan(1);
  expect(onChange).not.toHaveBeenCalled();
  await expect.element(radio("Map")).toBeChecked();

  send(from, "pointerup", end.x + 500, start.y);
  expect(onChange).toHaveBeenCalledExactlyOnceWith("stats");
  await expect.element(radio("Statistics")).toBeChecked();
  await expect.poll(() => gap("stats")).toBeLessThan(1);
});

test("the thumb stays under the pointer while its width still changes", async () => {
  render(
    <Views
      defaultValue="list"
      motion={{
        thumb: { move: { spring: { bounce: 0, duration: 5 } }, press: false },
      }}
    />,
  );
  const grip = segment("list");
  const { x, y } = hold(grip);
  send(grip, "pointerdown", x, y);
  for (let step = 5; step <= 45; step += 1) {
    send(grip, "pointermove", x + step, y);
    await new Promise(requestAnimationFrame);
    expect(
      Math.abs(middle(get("segmented-thumb")).x - (x + step)),
    ).toBeLessThan(1);
  }
  expect(segment("stats").dataset.selected).toBe("");
});

test("at the ends of a long track the thumb keeps the track's padding", async () => {
  const at = (month: string) => (
    <div style={{ width: 403.4 }}>
      <Segmented aria-label="Month" items={MONTHS} value={month} />
    </div>
  );
  const edges = () => {
    const thumb = get("segmented-thumb").getBoundingClientRect();
    const track = get("segmented").getBoundingClientRect();
    return { left: thumb.left - track.left, right: track.right - thumb.right };
  };
  const draw = render(at("August"));
  await expect.poll(() => Math.abs(edges().right - 2)).toBeLessThan(1);
  draw(at("January"));
  await expect
    .poll(() => Math.abs(edges().left - 2), { timeout: 3000 })
    .toBeLessThan(1);
  draw(at("July"));
  await expect.poll(() => gap("July"), { timeout: 3000 }).toBeLessThan(0.1);
  await wait(600);
  expect(edges().right).toBeGreaterThan(20);
});

test("a drag to the edge of a long track scrolls it on", async () => {
  render(
    <div style={{ width: 300 }}>
      <Segmented aria-label="Month" defaultValue="January" items={MONTHS} />
    </div>,
  );
  const track = get("segmented");
  const from = segment("January");
  const { x, y } = hold(from);
  send(from, "pointerdown", x, y);
  send(from, "pointermove", x + 300, y);
  await expect
    .poll(() => segment("August").dataset.selected, { timeout: 4000 })
    .toBe("");
  expect(track.scrollLeft).toBeGreaterThan(100);
  send(from, "pointerup", x + 300, y);
  await expect.element(radio("August")).toBeChecked();
});

test("a real drag chooses once; a cancelled or refused one goes back", async () => {
  const onChange = vi.fn();
  const draw = render(<Views onChange={onChange} />);
  await userEvent.dragAndDrop(segment("map"), segment("stats"));
  await expect.element(radio("Statistics")).toBeChecked();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("stats");

  draw(<Views key="held" onChange={onChange} value="map" />);
  await userEvent.dragAndDrop(segment("map"), segment("stats"));
  expect(onChange).toHaveBeenCalledTimes(2);
  await expect.poll(() => gap("map")).toBeLessThan(1);

  const from = segment("map");
  from.setPointerCapture = () => undefined;
  from.hasPointerCapture = () => true;
  const { x, y } = middle(from);
  send(from, "pointerdown", x, y);
  send(from, "pointermove", x + 60, y);
  await expect.poll(() => gap("map")).toBeGreaterThan(20);
  send(from, "pointercancel", x + 60, y);
  await expect.poll(() => gap("map")).toBeLessThan(1);
  expect(onChange).toHaveBeenCalledTimes(2);
});

const flick = async (
  element: HTMLElement,
  ...stops: readonly (readonly [x: number, after: number])[]
) => {
  const { x, y } = hold(element);
  send(element, "pointerdown", x, y);
  let at = x;
  for (const [by, after] of stops) {
    await wait(after);
    at = x + by;
    send(element, "pointermove", at, y);
  }
  send(element, "pointerup", at, y);
};
const between = (from: string, to: string) =>
  middle(segment(to)).x - middle(segment(from)).x;
/** A thrown thumb passes its segment and comes back, so being there is not enough. */
const rests = async (value: string) => {
  let still = 0;
  await expect
    .poll(
      () => {
        still = gap(value) < 1 ? still + 1 : 0;
        return still;
      },
      { interval: 16 },
    )
    .toBeGreaterThan(5);
};

test("a throw reaches the next segment from less than halfway", async () => {
  const onChange = vi.fn();
  render(<Views defaultValue="list" onChange={onChange} />);
  const right = between("list", "stats");
  await flick(segment("list"), [right * 0.15, 8], [right * 0.35, 8]);
  expect(onChange).toHaveBeenLastCalledWith("stats");
  await rests("stats");
  const left = between("stats", "list");
  await flick(segment("stats"), [left * 0.35, 8]);
  expect(onChange).toHaveBeenLastCalledWith("list");
});

test("a throw goes no further than the segment it was brought to", async () => {
  const onChange = vi.fn();
  render(<Views onChange={onChange} />);
  await flick(segment("map"), [between("map", "list") * 1.05, 16]);
  expect(onChange).toHaveBeenCalledExactlyOnceWith("list");
});

test("a short drag that came to a stop returns, and so does a click that slips", async () => {
  const onChange = vi.fn();
  render(<Views onChange={onChange} />);
  const way = between("map", "list");
  await flick(segment("map"), [way * 0.35, 8], [way * 0.35, 150]);
  await expect.poll(() => gap("map")).toBeLessThan(1);
  await flick(segment("map"), [6, 16]);
  expect(onChange).not.toHaveBeenCalled();
});

test("pressed anywhere, the thumb comes to the pointer and goes with it", async () => {
  const onChange = vi.fn();
  render(<Views onChange={onChange} />);
  const from = segment("stats");
  const { x, y } = hold(from);
  send(from, "pointerdown", x, y);
  send(from, "pointermove", x - 10, y);
  await expect
    .poll(() => Math.abs(middle(get("segmented-thumb")).x - (x - 10)))
    .toBeLessThan(1);
  expect(onChange).not.toHaveBeenCalled();
  const way = between("stats", "list");
  send(from, "pointermove", x + way, y);
  send(from, "pointerup", x + way, y);
  expect(onChange).toHaveBeenCalledExactlyOnceWith("list");
  await expect.poll(() => gap("list")).toBeLessThan(1);
});

test("a quick press that slides off the track still chooses", () => {
  const onChange = vi.fn();
  render(<Views onChange={onChange} />);
  const from = segment("list");
  const { x, y } = hold(from);
  send(from, "pointerdown", x, y);
  send(from, "pointermove", x + 3, y + 60);
  send(from, "pointerup", x + 3, y + 60);
  expect(onChange).toHaveBeenCalledExactlyOnceWith("list");
});

test("picked up while still travelling, the thumb goes with the pointer", async () => {
  const onChange = vi.fn();
  render(
    <Views
      motion={{ thumb: { move: { spring: { bounce: 0, duration: 5 } } } }}
      onChange={onChange}
    />,
  );
  segment("stats").click();
  await expect.poll(() => segment("stats").dataset.selected).toBe("");
  const from = segment("stats");
  const { x, y } = hold(from);
  const way = between("stats", "list");
  send(from, "pointerdown", x, y);
  send(from, "pointermove", x + way, y);
  await wait(150);
  send(from, "pointerup", x + way, y);
  expect(onChange).toHaveBeenLastCalledWith("list");
});

test("a disabled segment is never taken, by click or by drop", async () => {
  const onChange = vi.fn();
  const items = [ITEMS[0], ITEMS[1], { ...ITEMS[2], disabled: true }];
  render(<Views items={items} onChange={onChange} />);
  segment("stats").click();
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.dragAndDrop(segment("map"), segment("stats"), {
    force: true,
  });
  expect(onChange).toHaveBeenCalledExactlyOnceWith("list");
});

test("without a choice there is no thumb; the first one fades in in place", async () => {
  const draw = render(<Views value={null} />);
  expect(find("segmented-thumb")).toBeNull();
  expect(segment("map").tabIndex).toBe(0);
  draw(<Views value="stats" />);
  await expect.poll(() => find("segmented-thumb")).not.toBeNull();
  expect(gap("stats")).toBeLessThan(1);
  draw(<Views value={null} />);
  await expect.poll(() => find("segmented-thumb")).toBeNull();
});

test("a track too long for its place scrolls to the choice", async () => {
  const narrow = (value: Value) => (
    <div style={{ width: 140 }}>
      <Views value={value} />
    </div>
  );
  const draw = render(narrow("map"));
  const track = get("segmented");
  expect(track.scrollLeft).toBe(0);
  draw(narrow("stats"));
  await expect
    .poll(() => {
      const { right } = segment("stats").getBoundingClientRect();
      return right - track.getBoundingClientRect().right;
    })
    .toBeLessThanOrEqual(1);
  expect(track.scrollLeft).toBeGreaterThan(0);
});

test("a product's theme changes its look and its journey", async () => {
  render(
    <UIProvider tempo={3} themes={contrast}>
      <Views />
    </UIProvider>,
  );
  const thumb = get("segmented-thumb");
  expect(getComputedStyle(thumb).backgroundColor).toBe("rgb(0, 0, 0)");
  segment("stats").click();
  await expect.poll(() => matrixOf(thumb).d).toBeLessThan(0.95);
});

test("server markup shows the choice and hydrates without a mismatch", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(<Views defaultValue="list" />);
  expect(gap("list")).toBeLessThan(1);
  const onRecoverableError = vi.fn();
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, <Views defaultValue="list" />, {
    onRecoverableError,
  });
  await wait(100);
  expect(get("segmented-thumb").parentElement).toBe(get("segmented"));
  expect(gap("list")).toBeLessThan(1);
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});
