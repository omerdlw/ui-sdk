import { Switch, type SwitchProps } from "@omerdlw/ui-sdk";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, pointer, render } from "../support/render";

const Alerts = (props: SwitchProps) => (
  <Switch aria-label="Alerts" {...props} />
);
const alerts = () => page.getByRole("switch", { name: "Alerts" });
const middle = (element: Element) => {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
};
const gap = (stop: "off" | "on") =>
  Math.abs(
    middle(get("switch-thumb")) -
      middle(document.querySelector(`[data-value="${stop}"]`)!),
  );
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("a click, Space and Enter each turn it once", async () => {
  const onChange = vi.fn();
  render(<Alerts onChange={onChange} />);
  await expect.element(alerts()).not.toBeChecked();
  await alerts().click();
  await expect.element(alerts()).toBeChecked();
  expect(get("switch").dataset.focused).toBeUndefined();
  await userEvent.keyboard(" ");
  await expect.element(alerts()).not.toBeChecked();
  await userEvent.keyboard("{Enter}");
  await expect.element(alerts()).toBeChecked();
  expect(onChange.mock.calls).toEqual([[true], [false], [true]]);
});

test("the thumb starts in place and travels across", async () => {
  render(<Alerts motion={{ thumb: { move: { spring: "heavy" } } }} />);
  expect(gap("off")).toBeLessThan(0.6);
  get("switch").click();
  await expect.poll(() => gap("off"), { interval: 5 }).toBeGreaterThan(2);
  expect(gap("on")).toBeGreaterThan(1);
  await expect.poll(() => gap("on"), { timeout: 3000 }).toBeLessThan(0.6);
});

test("dragged across it turns once; dragged and brought back, not at all", async () => {
  const onChange = vi.fn();
  render(<Alerts onChange={onChange} />);
  const root = get("switch");
  root.setPointerCapture = () => undefined;
  root.hasPointerCapture = () => true;
  const { left, top } = root.getBoundingClientRect();
  const send = (type: string, x: number) =>
    root.dispatchEvent(pointer(type, left + x, top + 8));
  const click = () =>
    root.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        clientX: left + 20,
        clientY: top + 8,
        detail: 1,
      }),
    );

  send("pointerdown", 10);
  send("pointermove", 30);
  await expect.poll(() => root.dataset.checked).toBe("");
  expect(root.getAttribute("aria-checked")).toBe("false");
  send("pointermove", 10);
  send("pointerup", 10);
  click();
  expect(onChange).not.toHaveBeenCalled();

  send("pointerdown", 10);
  send("pointermove", 30);
  send("pointerup", 30);
  click();
  await wait(50);
  expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
});

const press = (by: { x: number; y: number }, after = 8) => {
  const root = get("switch");
  root.setPointerCapture = () => undefined;
  root.hasPointerCapture = () => true;
  const { left, top } = root.getBoundingClientRect();
  const x = left + 20;
  const y = top + 10;
  root.dispatchEvent(pointer("pointerdown", x, y));
  return wait(after).then(() => {
    root.dispatchEvent(pointer("pointermove", x + by.x, y + by.y));
    root.dispatchEvent(pointer("pointerup", x + by.x, y + by.y));
    root.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        clientX: x + by.x,
        clientY: y + by.y,
        detail: 1,
      }),
    );
  });
};

test("a quick flick turns it, however short", async () => {
  const onChange = vi.fn();
  render(<Alerts onChange={onChange} />);
  await press({ x: 6, y: 0 });
  expect(onChange).toHaveBeenLastCalledWith(true);
  await expect.element(alerts()).toBeChecked();
  await press({ x: -6, y: 0 });
  expect(onChange).toHaveBeenLastCalledWith(false);
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("a click that slips where the thumb cannot go is still a click", async () => {
  const onChange = vi.fn();
  render(<Alerts onChange={onChange} />);
  await press({ x: 1, y: 7 });
  expect(onChange).toHaveBeenLastCalledWith(true);
  await expect.element(alerts()).toBeChecked();
  await press({ x: 7, y: 0 });
  expect(onChange).toHaveBeenLastCalledWith(false);
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("held by the app, it stays until the app agrees", async () => {
  const onChange = vi.fn();
  render(<Alerts checked={false} onChange={onChange} />);
  await alerts().click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  await expect.element(alerts()).not.toBeChecked();
  expect(gap("off")).toBeLessThan(0.6);
});

test("right to left it starts on the right", async () => {
  render(
    <div dir="rtl">
      <Alerts />
    </div>,
  );
  expect(gap("off")).toBeLessThan(0.6);
  expect(middle(get("switch-thumb"))).toBeGreaterThan(middle(get("switch")));
  await alerts().click();
  await expect.poll(() => gap("on")).toBeLessThan(0.6);
});

test("a form gets it only while it is on", async () => {
  render(
    <form>
      <Alerts name="alerts" value="yes" />
    </form>,
  );
  const sent = () =>
    new FormData(document.querySelector("form")!).get("alerts");
  expect(sent()).toBeNull();
  await alerts().click();
  await expect.poll(sent).toBe("yes");
});

test("a disabled switch cannot be turned", () => {
  const onChange = vi.fn();
  render(<Alerts disabled onChange={onChange} />);
  get("switch").click();
  expect(onChange).not.toHaveBeenCalled();
});

test("server markup shows its side and hydrates without a mismatch", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(<Alerts defaultChecked />);
  expect(gap("on")).toBeLessThan(0.6);
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, <Alerts defaultChecked />);
  await wait(100);
  expect(gap("on")).toBeLessThan(0.6);
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});
