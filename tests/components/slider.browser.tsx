import { Field, Slider } from "@omerdlw/ui-sdk";
import type { ReactNode } from "react";
import { expect, expectTypeOf, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, pointer, render } from "../support/render";

const thumbs = () =>
  Array.from(
    document.querySelectorAll<HTMLElement>('[data-part="slider-thumb"]'),
  );
const input = (name: string) => page.getByRole("slider", { name });
const middle = (element: Element) => {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
};
/** Where a share of the way lies, in the window. */
const at = (share: number) => {
  const { left, width } = get("slider").getBoundingClientRect();
  const thumb = thumbs()[0].offsetWidth;
  return left + thumb / 2 + share * (width - thumb);
};
const send = (type: string, x: number) => {
  const root = get("slider");
  root.setPointerCapture = () => undefined;
  root.dispatchEvent(pointer(type, x, 0, type === "pointerup" ? 0 : 1));
};

test("a press on the track sends the thumb there, and letting go commits once", async () => {
  const onChange = vi.fn();
  const onCommit = vi.fn();
  render(
    <Slider aria-label="Volume" onChange={onChange} onCommit={onCommit} />,
  );
  send("pointerdown", at(0.5));
  await expect.poll(() => middle(thumbs()[0])).toBeCloseTo(at(0.5), 0);
  expect(onChange).toHaveBeenLastCalledWith(50);
  expect(onCommit).not.toHaveBeenCalled();
  send("pointermove", at(0.8));
  send("pointermove", at(0.7));
  send("pointerup", at(0.7));
  expect(onCommit).toHaveBeenCalledExactlyOnceWith(70);
  expect(document.activeElement).toBe(input("Volume").element());
  expect(thumbs()[0].dataset.focused).toBeUndefined();
});

test("taken off its middle the thumb does not jump, and it rests on a step", async () => {
  const onChange = vi.fn();
  render(
    <Slider aria-label="V" defaultValue={50} onChange={onChange} step={25} />,
  );
  const off = 6;
  send("pointerdown", at(0.5) + off);
  expect(onChange).not.toHaveBeenCalled();
  send("pointermove", at(0.6) + off);
  await expect.poll(() => middle(thumbs()[0])).toBeCloseTo(at(0.6), 0);
  expect(onChange).not.toHaveBeenCalled();
  send("pointerup", at(0.6) + off);
  await expect.poll(() => middle(thumbs()[0])).toBeCloseTo(at(0.5), 0);
});

test("a drag the browser cuts short keeps what was chosen", async () => {
  const onChange = vi.fn();
  const onCommit = vi.fn();
  render(
    <Slider
      aria-label="V"
      defaultValue={20}
      onChange={onChange}
      onCommit={onCommit}
    />,
  );
  send("pointerdown", at(0.9));
  send("pointercancel", at(0.9));
  expect(onChange.mock.calls).toEqual([[90]]);
  expect(onCommit).toHaveBeenCalledExactlyOnceWith(90);
  await expect.poll(() => middle(thumbs()[0])).toBeCloseTo(at(0.9), 0);
});

test("the keys move it by a step and show the ring and the bubble", async () => {
  const onCommit = vi.fn();
  render(
    <Slider
      aria-label="Distance"
      bubble
      defaultValue={10}
      format={(value) => `${value} km`}
      onCommit={onCommit}
      step={5}
    />,
  );
  await userEvent.keyboard("{Shift}");
  (input("Distance").element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect
    .element(input("Distance"))
    .toHaveAttribute("aria-valuetext", "15 km");
  await expect.poll(() => get("slider-bubble").textContent).toBe("15 km");
  expect(thumbs()[0].dataset.focused).toBe("");
  await userEvent.keyboard("{Home}");
  await expect.element(input("Distance")).toHaveValue("0");
  expect(onCommit.mock.calls).toEqual([[15], [0]]);
  (input("Distance").element() as HTMLElement).blur();
  await expect.poll(() => find("slider-bubble")).toBeNull();
});

test("two thumbs never pass each other, and the nearest one comes", async () => {
  const onChange = vi.fn();
  render(
    <Slider
      aria-label="Years"
      defaultValue={[20, 60]}
      onChange={onChange}
      range
    />,
  );
  await expect
    .element(page.getByRole("group", { name: "Years" }))
    .toBeVisible();
  send("pointerdown", at(0.3));
  send("pointermove", at(0.9));
  send("pointerup", at(0.9));
  expect(onChange).toHaveBeenLastCalledWith([60, 60]);
  await expect.poll(() => middle(thumbs()[0])).toBeCloseTo(at(0.6), 0);
  send("pointerdown", at(0.75));
  send("pointerup", at(0.75));
  expect(onChange).toHaveBeenLastCalledWith([60, 75]);
  (input("Maximum").element() as HTMLElement).focus();
  await userEvent.keyboard("{Home}");
  expect(onChange).toHaveBeenLastCalledWith([60, 60]);
});

test("right to left it grows to the left", async () => {
  const onChange = vi.fn();
  render(
    <div dir="rtl">
      <Slider aria-label="V" defaultValue={0} onChange={onChange} />
    </div>,
  );
  expect(middle(thumbs()[0])).toBeCloseTo(at(1), 0);
  send("pointerdown", at(0.25));
  send("pointerup", at(0.25));
  expect(onChange).toHaveBeenLastCalledWith(75);
  await expect.poll(() => middle(thumbs()[0])).toBeCloseTo(at(0.25), 0);
});

test("held by the app, the thumb goes back where the app says", async () => {
  render(<Slider aria-label="V" value={30} />);
  send("pointerdown", at(0.8));
  send("pointerup", at(0.8));
  await expect
    .poll(() => middle(thumbs()[0]), { timeout: 2000 })
    .toBeCloseTo(at(0.3), 0);
});

test("a form gets it, a field names it, and a disabled one stays", async () => {
  const onChange = vi.fn();
  const inForm = (control: ReactNode) => (
    <form>
      <Field label="Volume">{control}</Field>
    </form>
  );
  const draw = render(inForm(<Slider defaultValue={40} name="volume" />));
  const sent = () =>
    new FormData(document.querySelector("form")!).getAll("volume");
  expect(sent()).toEqual(["40"]);
  await page.getByText("Volume").click();
  await expect.element(input("Volume")).toHaveFocus();
  draw(inForm(<Slider disabled name="volume" onChange={onChange} />));
  send("pointerdown", at(0.8));
  expect(onChange).not.toHaveBeenCalled();
  expect(sent()).toEqual([]);
});

test("the value is a pair only for a range", () => {
  render(
    <>
      <Slider
        aria-label="a"
        onChange={(value) => expectTypeOf(value).toEqualTypeOf<number>()}
      />
      <Slider
        aria-label="b"
        onChange={(value) =>
          expectTypeOf(value).toEqualTypeOf<readonly [number, number]>()
        }
        range
      />
    </>,
  );
});

test("thrown and let go between two steps, it does not swing", async () => {
  render(<Slider aria-label="Volume" defaultValue={80} />);
  const level = () =>
    Number(get("slider").style.getPropertyValue("--ui-slider-end"));
  const seen: number[] = [];
  send("pointerdown", at(0.8));
  const began = performance.now();
  for (let way = 0; way < 1;) {
    await new Promise((resolve) => setTimeout(resolve, 1));
    way = Math.min((performance.now() - began) / 200, 1);
    send("pointermove", at(0.8 - 0.596 * way));
  }
  send("pointerup", at(0.204));
  for (let frame = 0; frame < 30; frame += 1) {
    await new Promise(requestAnimationFrame);
    seen.push(level());
  }
  expect(Math.max(...seen)).toBeLessThan(0.21);
  expect(Math.min(...seen)).toBeGreaterThan(0.19);
});

test("the bubble stays centred over its thumb while it moves in", async () => {
  render(<Slider aria-label="Distance" bubble defaultValue={50} />);
  await userEvent.keyboard("{Shift}");
  (input("Distance").element() as HTMLElement).focus();
  await expect.poll(() => find("slider-bubble")).not.toBeNull();
  const apart = () => middle(get("slider-bubble")) - middle(thumbs()[0]);
  await new Promise(requestAnimationFrame);
  expect(Math.abs(apart())).toBeLessThan(1);
  await expect
    .poll(() => getComputedStyle(get("slider-bubble")).opacity)
    .toBe("1");
  expect(Math.abs(apart())).toBeLessThan(1);
});
