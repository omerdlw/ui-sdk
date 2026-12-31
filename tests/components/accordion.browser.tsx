import { Accordion, type AccordionProps, UIProvider } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { render } from "../support/render";

const ITEMS = [
  { content: "Within two days.", label: "Shipping", value: "shipping" },
  { content: <a href="#x">Write to us</a>, label: "Returns", value: "returns" },
  { content: "None.", disabled: true, label: "Fees", value: "fees" },
] as const;
type Value = (typeof ITEMS)[number]["value"];

const Questions = (props: Partial<AccordionProps<Value>>) => (
  <Accordion items={ITEMS} {...props} />
);
const trigger = (name: string) => page.getByRole("button", { name });
const panel = (name: string) =>
  document.getElementById(
    trigger(name).element().getAttribute("aria-controls")!,
  )!;
const height = (name: string) => panel(name).offsetHeight;

test("one is open at a time, and closes again", async () => {
  const onChange = vi.fn();
  render(<Questions onChange={onChange} />);
  expect(height("Shipping")).toBe(0);
  await trigger("Shipping").click();
  await expect
    .element(trigger("Shipping"))
    .toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => height("Shipping")).toBeGreaterThan(30);
  await trigger("Returns").click();
  await expect.poll(() => height("Shipping")).toBe(0);
  await trigger("Returns").click();
  await expect.poll(() => height("Returns")).toBe(0);
  expect(onChange.mock.calls).toEqual([["shipping"], ["returns"], [null]]);
  await expect.element(trigger("Fees")).toBeDisabled();
});

test("many can be open, told in the order of the list", async () => {
  const onChange = vi.fn();
  render(<Accordion items={ITEMS} multiple onChange={onChange} />);
  await trigger("Returns").click();
  await trigger("Shipping").click();
  expect(onChange).toHaveBeenLastCalledWith(["shipping", "returns"]);
  await trigger("Returns").click();
  expect(onChange).toHaveBeenLastCalledWith(["shipping"]);
});

test("what is closed is out of reach, but there for the browser's search", async () => {
  render(<Questions defaultValue="returns" level={2} />);
  await expect
    .element(page.getByRole("heading", { level: 2, name: "Returns" }))
    .toBeVisible();
  const fold = panel("Returns").firstElementChild!;
  await trigger("Returns").click();
  expect(panel("Returns").inert).toBe(true);
  await expect.poll(() => fold.hasAttribute("hidden")).toBe(true);
  expect(panel("Returns").inert).toBe(false);
  expect(fold.textContent).toBe("Write to us");
  if (!("onbeforematch" in fold)) return;
  expect(fold.getAttribute("hidden")).toBe("until-found");
  fold.dispatchEvent(new Event("beforematch", { bubbles: true }));
  await expect
    .element(trigger("Returns"))
    .toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => height("Returns")).toBeGreaterThan(30);
});

test("opened again halfway, it stays open; without motion it is at once", async () => {
  render(
    <UIProvider tempo={2}>
      <Questions defaultValue="shipping" />
    </UIProvider>,
  );
  const button = trigger("Shipping").element() as HTMLElement;
  button.click();
  await new Promise((resolve) => setTimeout(resolve, 100));
  button.click();
  await new Promise((resolve) => setTimeout(resolve, 900));
  expect(height("Shipping")).toBeGreaterThan(30);
  expect(panel("Shipping").firstElementChild!.hasAttribute("hidden")).toBe(
    false,
  );

  render(<Questions defaultValue="shipping" motion={false} />);
  await trigger("Shipping").click();
  expect(height("Shipping")).toBe(0);
  expect(panel("Shipping").firstElementChild!.hasAttribute("hidden")).toBe(
    true,
  );
});
