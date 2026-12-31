import { Checkbox, type CheckboxProps } from "@omerdlw/ui-sdk";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, matrixOf, pointer, render } from "../support/render";

const Terms = (props: CheckboxProps) => (
  <Checkbox {...props}>Accept terms</Checkbox>
);
const terms = () => page.getByRole("checkbox", { name: "Accept terms" });
const marks = () =>
  document.querySelectorAll('[data-part="checkbox-mark"]').length;

test("its words, its box and Space each turn it once", async () => {
  const onChange = vi.fn();
  render(<Terms onChange={onChange} />);
  await page.getByText("Accept terms").click();
  await expect.element(terms()).toBeChecked();
  await expect.element(terms()).toHaveFocus();
  expect(get("checkbox-box").dataset.focused).toBeUndefined();
  await userEvent.click(get("checkbox-box"));
  await expect.element(terms()).not.toBeChecked();
  await userEvent.keyboard(" ");
  await expect.element(terms()).toBeChecked();
  expect(onChange.mock.calls).toEqual([[true], [false], [true]]);
});

test("the mark comes and goes, and the box gives under the pointer", async () => {
  render(<Terms />);
  expect(find("checkbox-mark")).toBeNull();
  get("checkbox").click();
  await expect.poll(marks).toBe(1);
  get("checkbox").click();
  await expect.poll(marks).toBe(0);

  const root = get("checkbox");
  root.setPointerCapture = () => undefined;
  const { left, top } = root.getBoundingClientRect();
  root.dispatchEvent(pointer("pointerdown", left + 5, top + 5));
  await expect.poll(() => matrixOf(get("checkbox-box")).a).toBeCloseTo(0.88, 2);
  root.dispatchEvent(new PointerEvent("lostpointercapture", { bubbles: true }));
  await expect.poll(() => matrixOf(get("checkbox-box")).a).toBeCloseTo(1, 2);
});

test("mixed is neither, and stays until the app says otherwise", async () => {
  const onChange = vi.fn();
  const draw = render(<Terms checked={false} mixed onChange={onChange} />);
  const input = terms().element() as HTMLInputElement;
  expect(input.indeterminate).toBe(true);
  expect(get("checkbox-box").dataset.mixed).toBe("");
  await terms().click({ force: true });
  expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  draw(<Terms checked={false} mixed onChange={onChange} />);
  expect(input.indeterminate).toBe(true);
  draw(<Terms checked onChange={onChange} />);
  expect(input.indeterminate).toBe(false);
  await expect.poll(marks).toBe(1);
});

test("held by the app, it waits for the app", async () => {
  const onChange = vi.fn();
  render(<Terms checked={false} onChange={onChange} />);
  get("checkbox").click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  await expect.element(terms()).not.toBeChecked();
  expect(find("checkbox-mark")).toBeNull();
});

test("it is a real input: ref, form and a required check", async () => {
  const ref = createRef<HTMLInputElement>();
  render(
    <form>
      <Terms name="terms" ref={ref} required value="yes" />
    </form>,
  );
  const form = document.querySelector("form")!;
  expect(form.checkValidity()).toBe(false);
  await terms().click({ force: true });
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get("terms")).toBe("yes");
  expect(ref.current?.type).toBe("checkbox");
});

test("a disabled one cannot be turned", () => {
  const onChange = vi.fn();
  render(<Terms disabled onChange={onChange} />);
  get("checkbox").click();
  expect(onChange).not.toHaveBeenCalled();
});
