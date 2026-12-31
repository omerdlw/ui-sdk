import {
  Checkbox,
  CodeInput,
  defineTheme,
  Field,
  Input,
  label,
  Listbox,
  NumberInput,
  RadioGroup,
  Rating,
  Segmented,
  Select,
  Slider,
  Switch,
  Textarea,
  UIProvider,
} from "@omerdlw/ui-sdk";
import type { ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { find, get, opacityOf, render } from "../support/render";

const ITEMS = [
  { label: "One", value: "one" },
  { label: "Two", value: "two" },
];
const CONTROLS: readonly (readonly [string, string, ReactNode])[] = [
  ["Input", "textbox", <Input key="i" />],
  ["Select", "combobox", <Select items={ITEMS} key="s" />],
  ["Switch", "switch", <Switch key="w" />],
  ["Checkbox", "checkbox", <Checkbox key="c" />],
  ["RadioGroup", "radiogroup", <RadioGroup items={ITEMS} key="r" />],
  ["Segmented", "radiogroup", <Segmented items={ITEMS} key="g" />],
  ["Listbox", "listbox", <Listbox items={ITEMS} key="l" />],
];

test.each(CONTROLS)(
  "%s gets its name, its help and its state",
  async (_, role, control) => {
    const draw = render(
      <Field description="Help" label="Topic">
        {control}
      </Field>,
    );
    const element = page.getByRole(role, { name: "Topic" });
    await expect.element(element).toBeVisible();
    await expect.element(element).toHaveAccessibleDescription("Help");

    draw(
      <Field description="Help" error="Wrong" label="Topic">
        {control}
      </Field>,
    );
    await expect.element(element).toHaveAttribute("aria-invalid", "true");
    await expect.element(element).toHaveAccessibleDescription("Wrong Help");

    draw(
      <Field disabled label="Topic">
        {control}
      </Field>,
    );
    const closed = element.element() as HTMLInputElement;
    expect(closed.disabled || closed.ariaDisabled === "true").toBe(true);
  },
);

test("a click on the label turns a switch, but only focuses what opens", async () => {
  const draw = render(
    <Field label="Alerts">
      <Switch />
    </Field>,
  );
  await page.getByText("Alerts").click();
  await expect.element(page.getByRole("switch")).toBeChecked();

  draw(
    <Field label="Sort">
      <Select items={ITEMS} />
    </Field>,
  );
  await page.getByText("Sort").click();
  await expect.element(page.getByRole("combobox")).toHaveFocus();
  expect(get("select").getAttribute("aria-expanded")).toBe("false");

  draw(
    <Field label="Speed">
      <RadioGroup defaultValue="two" items={ITEMS} />
    </Field>,
  );
  await page.getByText("Speed").click();
  await expect.element(page.getByRole("radio", { name: "Two" })).toHaveFocus();
});

test("the error takes the description's place, and its words stay while it leaves", async () => {
  const Name = ({ error }: { error?: string }) => (
    <Field
      description="Pick one"
      error={error}
      label="Name"
      motion={{ error: { exit: { spring: "heavy" } } }}
    >
      <Input />
    </Field>
  );
  const draw = render(<Name />);
  const height = get("field").offsetHeight;
  draw(<Name error="Taken" />);
  await expect.poll(() => opacityOf(get("field-description"))).toBe(0);
  await expect.poll(() => opacityOf(get("field-error"))).toBe(1);
  expect(get("field").offsetHeight).toBe(height);
  draw(<Name />);
  expect(get("field-error").textContent).toBe("Taken");
  await expect.poll(() => find("field-error"), { timeout: 3000 }).toBeNull();
  await expect.poll(() => opacityOf(get("field-description"))).toBe(1);
});

test("without a description it opens room for the error, at once when still", async () => {
  const Name = (props: { error?: string; motion?: false }) => (
    <Field label="Name" {...props}>
      <Input />
    </Field>
  );
  const draw = render(<Name />);
  const height = get("field").offsetHeight;
  expect(height).toBe(
    get("label").offsetHeight + 8 + get("input").offsetHeight,
  );
  draw(<Name error="Taken" />);
  await expect.poll(() => get("field").offsetHeight).toBe(height + 24);
  draw(<Name motion={false} />);
  await expect.poll(() => get("field").offsetHeight).toBe(height);
  draw(<Name error="Taken" motion={false} />);
  expect(get("field").offsetHeight).toBe(height + 24);
});

test("an error may be any node, made anew at every render", () => {
  render(
    <Field error={<b>Taken</b>} label="Name">
      <Input />
    </Field>,
  );
  expect(get("field-error").textContent).toBe("Taken");
});

test("a checkbox with its own words keeps them as its name", async () => {
  render(
    <Field error="Accept to go on" label="Terms">
      <Checkbox>I accept</Checkbox>
    </Field>,
  );
  const box = page.getByRole("checkbox", { name: "I accept" });
  await expect.element(box).toHaveAccessibleDescription("Accept to go on");
});

test("a theme for labels reaches the field's, and the field's own wins", () => {
  render(
    <UIProvider
      themes={[defineTheme(label, { look: { root: "uppercase italic" } })]}
    >
      <Field label="Name" look={{ label: "normal-case" }}>
        <Input />
      </Field>
    </UIProvider>,
  );
  const style = getComputedStyle(get("label"));
  expect(style.fontStyle).toBe("italic");
  expect(style.textTransform).toBe("none");
});

test("server markup is joined up and hydrates without a mismatch", async () => {
  const app = (
    <Field description="Help" error="Wrong" label="Topic" required>
      <Listbox items={ITEMS} />
    </Field>
  );
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(app);
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, app);
  await new Promise((resolve) => setTimeout(resolve, 100));
  await expect
    .element(page.getByRole("listbox", { name: "Topic" }))
    .toHaveAccessibleDescription("Wrong Help");
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});

const SIZED = [
  ["Input", (size?: "sm") => <Input size={size} />],
  ["Select", (size?: "sm") => <Select items={ITEMS} size={size} />],
  ["Switch", (size?: "sm") => <Switch size={size} />],
  ["Checkbox", (size?: "sm") => <Checkbox size={size} />],
  ["RadioGroup", (size?: "sm") => <RadioGroup items={ITEMS} size={size} />],
  ["Segmented", (size?: "sm") => <Segmented items={ITEMS} size={size} />],
  ["Listbox", (size?: "sm") => <Listbox items={ITEMS} size={size} />],
  ["Textarea", (size?: "sm") => <Textarea size={size} />],
  ["NumberInput", (size?: "sm") => <NumberInput size={size} />],
  ["CodeInput", (size?: "sm") => <CodeInput size={size} />],
  ["Slider", (size?: "sm") => <Slider size={size} />],
  ["Rating", (size?: "sm") => <Rating size={size} />],
] as const;

test.each(SIZED)(
  "%s takes the field's size, unless it has one",
  (_, control) => {
    const box = () => {
      const node = get("field-control").firstElementChild!;
      const { height, width } = node.getBoundingClientRect();
      /** A textarea keeps its height; its words tell the sizes apart. */
      const words = node.querySelector("textarea") ?? node;
      return [width, height, getComputedStyle(words).fontSize];
    };
    const draw = render(control());
    const alone = (node: ReactNode) => {
      draw(<Field>{node}</Field>);
      return box();
    };
    const medium = alone(control());
    const small = alone(control("sm"));
    expect(small).not.toEqual(medium);

    draw(<Field size="sm">{control()}</Field>);
    expect(box()).toEqual(small);
    draw(<Field size="lg">{control("sm")}</Field>);
    expect(box()).toEqual(small);
  },
);
