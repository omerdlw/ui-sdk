import { RadioGroup, type RadioGroupProps } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, render } from "../support/render";

const ITEMS = [
  { label: "Standard", value: "standard" },
  { disabled: true, label: "Overnight", value: "overnight" },
  { label: "Express", value: "express" },
] as const;
type Value = (typeof ITEMS)[number]["value"];

const Speed = (props: Partial<RadioGroupProps<Value>>) => (
  <RadioGroup aria-label="Speed" items={ITEMS} {...props} />
);
const radio = (name: string) => page.getByRole("radio", { name });
const dots = () =>
  document.querySelectorAll('[data-part="radio-group-dot"]').length;

test("a click on the words chooses, and only one at a time", async () => {
  const onChange = vi.fn();
  render(<Speed defaultValue="standard" onChange={onChange} />);
  await expect.element(radio("Standard")).toBeChecked();
  await page.getByText("Express").click();
  await expect.element(radio("Express")).toBeChecked();
  await expect.element(radio("Standard")).not.toBeChecked();
  await expect.poll(dots).toBe(1);
  expect(onChange).toHaveBeenCalledExactlyOnceWith("express");
});

test("the arrows choose, past what is closed, and show where they are", async () => {
  render(<Speed defaultValue="standard" />);
  (radio("Standard").element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(radio("Express")).toBeChecked();
  await expect.element(radio("Express")).toHaveFocus();
  const ring = radio("Express").element().parentElement!;
  await expect.poll(() => ring.dataset.focused).toBe("");
});

test("two groups never share a choice", async () => {
  render(
    <>
      <Speed defaultValue="standard" />
      <Speed aria-label="Other" defaultValue="express" />
    </>,
  );
  await expect.element(radio("Standard").first()).toBeChecked();
  await expect.element(radio("Express").last()).toBeChecked();
});

test("held by the app, it waits for the app", async () => {
  const onChange = vi.fn();
  render(<Speed onChange={onChange} value="standard" />);
  await page.getByText("Express").click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("express");
  await expect.element(radio("Standard")).toBeChecked();
});

test("a form gets the choice, and can ask for one", async () => {
  render(
    <form>
      <Speed name="speed" required />
    </form>,
  );
  const form = document.querySelector("form")!;
  expect(form.checkValidity()).toBe(false);
  await page.getByText("Express").click();
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get("speed")).toBe("express");
});

test("a disabled group and a disabled option cannot be chosen", () => {
  const onChange = vi.fn();
  const draw = render(<Speed onChange={onChange} />);
  const press = () => {
    for (const option of document.querySelectorAll("label")) option.click();
  };
  press();
  expect(onChange.mock.calls).toEqual([["standard"], ["express"]]);
  draw(<Speed disabled onChange={onChange} />);
  press();
  expect(onChange).toHaveBeenCalledTimes(2);
  expect(get("radio-group").ariaDisabled).toBe("true");
});
