import { Listbox } from "@omerdlw/ui-sdk";
import { expect, expectTypeOf, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const ITEMS = [
  { label: "Comments", value: "comments" },
  { label: "Mentions", value: "mentions" },
  { disabled: true, label: "Reactions", value: "reactions" },
  { label: "Sign-ins", value: "sign-ins" },
  { label: "Billing", value: "billing" },
] as const;

const option = (name: string) => page.getByRole("option", { name });
const selected = () =>
  Array.from(
    document.querySelectorAll<HTMLElement>('[aria-selected="true"]'),
    ({ dataset }) => dataset.value,
  );
const active = () =>
  document.getElementById(get("listbox").getAttribute("aria-activedescendant")!)
    ?.dataset.value;

const Mails = (props: {
  start?: readonly (typeof ITEMS)[number]["value"][];
  onChange?: (value: readonly string[]) => void;
}) => (
  <Listbox
    aria-label="Mails"
    defaultValue={props.start}
    items={ITEMS}
    multiple
    name="mail"
    onChange={props.onChange}
  />
);

test("one: a click and the arrows choose, and the same one is never told twice", async () => {
  const onChange = vi.fn();
  render(<Listbox aria-label="Mail" items={ITEMS} onChange={onChange} />);
  await option("Mentions").click();
  await option("Mentions").click();
  await expect.poll(selected).toEqual(["mentions"]);
  expect(document.activeElement).toBe(get("listbox"));
  expect(get("listbox").dataset.focused).toBeUndefined();
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(selected).toEqual(["sign-ins"]);
  await userEvent.keyboard("c");
  await expect.poll(selected).toEqual(["comments"]);
  expect(onChange.mock.calls).toEqual([
    ["mentions"],
    ["sign-ins"],
    ["comments"],
  ]);
});

test("many: a click replaces, Ctrl or ⌘ adds, Shift takes the range", async () => {
  const onChange = vi.fn();
  render(<Mails onChange={onChange} />);
  await option("Comments").click();
  await option("Billing").click();
  expect(selected()).toEqual(["billing"]);
  await option("Comments").click({ modifiers: ["Meta"] });
  await expect.poll(selected).toEqual(["comments", "billing"]);
  await option("Billing").click({ modifiers: ["Meta"] });
  await option("Comments").click();
  await option("Sign-ins").click({ modifiers: ["Shift"] });
  await expect.poll(selected).toEqual(["comments", "mentions", "sign-ins"]);
  await option("Mentions").click({ modifiers: ["Shift"] });
  await expect.poll(selected).toEqual(["comments", "mentions"]);
  expect(onChange).toHaveBeenLastCalledWith(["comments", "mentions"]);
});

test("many: a tap or a screen reader's click adds, having no key to hold", async () => {
  render(<Mails start={["comments"]} />);
  (option("Billing").element() as HTMLElement).click();
  await expect.poll(selected).toEqual(["comments", "billing"]);
  const mentions = option("Mentions").element();
  mentions.setPointerCapture = () => undefined;
  mentions.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }),
  );
  mentions.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  await expect.poll(selected).toEqual(["comments", "mentions", "billing"]);
});

test("many: the arrows only move, Space turns one, Shift extends, ⌘A takes all", async () => {
  render(<Mails start={["comments"]} />);
  get("listbox").focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(active).toBe("mentions");
  expect(selected()).toEqual(["comments"]);
  await userEvent.keyboard(" ");
  await expect.poll(selected).toEqual(["comments", "mentions"]);
  await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
  await expect.poll(selected).toEqual(["mentions", "sign-ins", "billing"]);
  await userEvent.keyboard("{Control>}a{/Control}");
  await expect
    .poll(selected)
    .toEqual(["comments", "mentions", "sign-ins", "billing"]);
});

test("a closed choice can neither be made nor lost", async () => {
  render(<Mails start={["reactions"]} />);
  await option("Comments").click();
  await expect.poll(selected).toEqual(["comments", "reactions"]);
  await option("Reactions").click({ force: true });
  expect(selected()).toEqual(["comments", "reactions"]);
});

test("the highlight follows the pointer and leaves with it", async () => {
  render(<Mails />);
  expect(find("listbox-highlight")).toBeNull();
  await option("Mentions").hover();
  await expect.poll(() => find("listbox-highlight")).not.toBeNull();
  const y = () => get("listbox-highlight").getBoundingClientRect().y;
  await option("Billing").hover();
  await expect
    .poll(() => y() - option("Billing").element().getBoundingClientRect().y)
    .toBeCloseTo(0, 0);
  await userEvent.unhover(get("listbox"));
  await expect.poll(() => find("listbox-highlight")).toBeNull();
});

test("a long list opens at its choice and keeps the keys in sight", async () => {
  const items = Array.from({ length: 40 }, (_, at) => ({
    label: `Row ${at}`,
    value: `row-${at}`,
  }));
  render(<Listbox aria-label="Rows" defaultValue="row-20" items={items} />);
  const inside = (name: string) => {
    const row = option(name).element().getBoundingClientRect();
    const list = get("listbox").getBoundingClientRect();
    return row.top >= list.top && row.bottom <= list.bottom;
  };
  expect(inside("Row 20")).toBe(true);
  get("listbox").focus();
  await userEvent.keyboard("{End}");
  await expect.poll(() => inside("Row 39")).toBe(true);
});

test("a form gets every choice; a closed list takes none", () => {
  const draw = render(
    <form>
      <Mails start={["comments", "billing"]} />
    </form>,
  );
  const sent = () =>
    new FormData(document.querySelector("form")!).getAll("mail");
  expect(sent()).toEqual(["comments", "billing"]);
  const onChange = vi.fn();
  draw(
    <Listbox aria-label="Mail" disabled items={ITEMS} onChange={onChange} />,
  );
  (option("Billing").element() as HTMLElement).click();
  expect(onChange).not.toHaveBeenCalled();
  expect(get("listbox").hasAttribute("tabindex")).toBe(false);
});

test("the value is an array only when many can be chosen", () => {
  render(
    <>
      <Listbox
        items={ITEMS}
        onChange={(value) => {
          expectTypeOf(value).toEqualTypeOf<(typeof ITEMS)[number]["value"]>();
        }}
      />
      <Listbox
        items={ITEMS}
        multiple
        onChange={(value) => {
          expectTypeOf(value).toEqualTypeOf<
            readonly (typeof ITEMS)[number]["value"][]
          >();
        }}
      />
    </>,
  );
});

test("groups and descriptions: the arrows and ranges run through them", async () => {
  const onChange = vi.fn();
  render(
    <Listbox
      aria-label="Rows"
      items={[
        { label: "Mail", items: [{ label: "Digest", value: "digest" }] },
        {
          label: "Phone",
          items: [
            { description: "At once", label: "Calls", value: "calls" },
            { label: "Texts", value: "texts" },
          ],
        },
      ]}
      multiple
      onChange={onChange}
    />,
  );
  await expect
    .element(page.getByRole("group", { name: "Phone" }))
    .toBeVisible();
  await option("Digest").click();
  await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
  expect(onChange).toHaveBeenLastCalledWith(["digest", "calls"]);
  expect(get("listbox-description").textContent).toBe("At once");
});
