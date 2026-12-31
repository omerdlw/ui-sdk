import { Tabs, type TabsProps } from "@omerdlw/ui-sdk";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, render } from "../support/render";

const ITEMS = [
  { content: <input aria-label="Name" />, label: "Profile", value: "profile" },
  { content: "Two people", label: "Team", value: "team" },
  { content: "Closed", disabled: true, label: "Audit", value: "audit" },
  { content: "No invoices", label: "Billing", value: "billing" },
] as const;
type Value = (typeof ITEMS)[number]["value"];

const Settings = (props: Partial<TabsProps<Value>>) => (
  <Tabs aria-label="Settings" items={ITEMS} {...props} />
);
const tab = (name: string) => page.getByRole("tab", { name });
const panel = () => page.getByRole("tabpanel");

test("a click shows the panel its tab names, and closes the other", async () => {
  const onChange = vi.fn();
  render(<Settings onChange={onChange} />);
  await expect.element(tab("Profile")).toHaveAttribute("aria-selected", "true");
  await tab("Team").click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("team");
  await expect.element(panel()).toHaveTextContent("Two people");
  await expect.element(panel()).toHaveAccessibleName("Team");
  expect(tab("Team").element().getAttribute("aria-controls")).toBe(
    panel().element().id,
  );
  expect(document.querySelector("input")).toBeNull();
});

test("the arrows choose, pass the disabled and go round", async () => {
  render(<Settings defaultValue="team" />);
  tab("Team").element().focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(tab("Billing")).toHaveFocus();
  await expect.element(panel()).toHaveTextContent("No invoices");
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(tab("Profile")).toHaveFocus();
  await userEvent.keyboard("{End}");
  await expect.element(tab("Billing")).toHaveFocus();
  expect(tab("Profile").element().tabIndex).toBe(-1);
});

test("keep leaves what was written, and draws only what was seen", async () => {
  render(<Settings keep />);
  expect(document.querySelectorAll('[role="tabpanel"]')).toHaveLength(1);
  await userEvent.fill(document.querySelector("input")!, "Sofia");
  await tab("Team").click();
  await tab("Profile").click();
  expect(document.querySelector("input")!.value).toBe("Sofia");
  expect(document.querySelectorAll('[role="tabpanel"]')).toHaveLength(2);
  await expect.element(panel()).toHaveAccessibleName("Profile");
});

test("the marker travels to the tab, and the server draws it in place", async () => {
  expect(renderToString(<Settings />)).toContain('data-part="tabs-thumb"');
  render(<Settings variant="pill" />);
  await tab("Billing").click();
  await expect
    .poll(() =>
      Math.abs(
        get("tabs-thumb").getBoundingClientRect().left -
          tab("Billing").element().getBoundingClientRect().left,
      ),
    )
    .toBeLessThan(1);
});
