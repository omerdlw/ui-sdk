import {
  Button,
  button,
  Carousel,
  CodeInput,
  defineTheme,
  Dialog,
  Drawer,
  Input,
  Menu,
  NumberInput,
  Popover,
  Select,
  SidePanel,
  Textarea,
  type Theme,
  toast,
  Toaster,
  Tooltip,
  UIProvider,
} from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { ReactNode } from "react";
import { expect, test } from "vitest";
import { server, userEvent } from "vitest/browser";

import { find, get, matrixOf, pointer, render } from "../support/render";

const lenses = server.browser === "chromium";
const SIZES = ["xs", "sm", "md", "lg"] as const;

const filterOf = (element: Element) =>
  getComputedStyle(element).getPropertyValue("backdrop-filter");
const lensed = (part: string) =>
  expect
    .poll(() => filterOf(get(part)), { message: part })
    .toContain(lenses ? "url(" : "saturate(");
const styleOf = (part: string) => getComputedStyle(get(part));
const settled = (time = 500) =>
  new Promise((resolve) => setTimeout(resolve, time));

const page = (
  node: ReactNode,
  on = true,
  themes: readonly Theme[] | undefined = undefined,
) => (
  <UIProvider liquid={on && liquid} themes={themes}>
    {node}
  </UIProvider>
);

/** Every element's own size, with whatever is open in it. */
const sizes = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-part]")).map(
    ({ dataset, offsetHeight, offsetWidth }) =>
      `${dataset.part} ${offsetWidth}x${offsetHeight}`,
  );

async function keepsSize(node: ReactNode, open?: () => Promise<unknown>) {
  const draw = render(page(node, false));
  await open?.();
  await settled();
  const before = sizes();
  draw(page(node));
  await settled(200);
  expect(sizes()).toEqual(before);
  draw(page(node, false));
  await settled(200);
  expect(sizes()).toEqual(before);
}

const options = [
  { label: "One", value: "one" },
  { label: "Two", value: "two" },
];

const controls: Record<string, ReactNode> = {
  button: <Button>Save</Button>,
  "code-input-slot": <CodeInput aria-label="Code" />,
  input: <Input aria-label="Name" />,
  "number-input": <NumberInput aria-label="Seats" />,
  select: <Select aria-label="Plan" items={options} />,
  "textarea-box": <Textarea aria-label="Note" />,
};

for (const [part, node] of Object.entries(controls))
  test(`${part} is glass on the page and a rim inside glass`, async () => {
    const draw = render(page(node));
    await lensed(part);
    draw(page(<div className="ui-glass">{node}</div>));
    await expect.poll(() => filterOf(get(part))).toBe("none");
    expect(getComputedStyle(get(part), "::after").content).toBe('""');
  });

test("every intent but ghost is glass", async () => {
  const draw = render(page(<Button intent="ghost">Save</Button>));
  await settled();
  expect(filterOf(get("button"))).toBe("none");
  for (const intent of ["neutral", "primary", "danger"] as const) {
    draw(page(<Button intent={intent}>Save</Button>));
    await lensed("button");
  }
});

test("controls keep their size", async () => {
  await keepsSize(
    SIZES.map((size) => (
      <div key={size}>
        <Button size={size}>Save</Button>
        <Button intent="ghost" size={size}>
          Save
        </Button>
        <Input aria-label="Name" size={size} />
        <Textarea aria-label="Note" size={size} />
        <NumberInput aria-label="Seats" size={size} />
        <CodeInput aria-label="Code" size={size} />
        <Select aria-label="Plan" items={options} size={size} />
      </div>
    )),
  );
});

test("a field on glass still says what it is", async () => {
  /* The shadow once the state has arrived and its transition is over, however slowly frames come. */
  const shadowWhen = async (state: string) => {
    await expect
      .poll(
        () =>
          get("input").matches(state) &&
          get("input").getAnimations().length === 0,
        { message: state, timeout: 5000 },
      )
      .toBe(true);
    return styleOf("input").boxShadow;
  };
  const draw = render(page(<Input aria-label="Name" />));
  const rest = await shadowWhen(":not([data-invalid])");
  draw(page(<Input aria-label="Name" invalid />));
  const invalid = await shadowWhen("[data-invalid]");
  draw(page(<Input aria-label="Name" />));
  await userEvent.click(get("input-control"));
  const focused = await shadowWhen("[data-focused]:not([data-invalid])");
  expect(new Set([rest, invalid, focused]).size).toBe(3);
  draw(page(<Input aria-label="Name" disabled />));
  await expect.poll(() => styleOf("input").opacity).toBe("0.5");
});

test("the glass has its own tint and shadow", async () => {
  render(page(<Button>Save</Button>));
  await settled(300);
  expect(styleOf("button").backgroundColor).toMatch(/\/ 0\.\d+\)$/);
  expect(styleOf("button").boxShadow).toContain("8px");
});

test("a product's colour tints the glass", async () => {
  const themes = [defineTheme(button, { look: { root: "bg-[rgb(1,2,3)]" } })];
  render(page(<Button>Save</Button>, true, themes));
  await expect
    .poll(() => styleOf("button").backgroundColor)
    .toBe("rgb(1, 2, 3)");
  await lensed("button");
});

const press = () => {
  const box = get("button").getBoundingClientRect();
  get("button").setPointerCapture = () => undefined;
  const at = [box.x + box.width / 2, box.y + box.height / 2] as const;
  get("button").dispatchEvent(pointer("pointermove", ...at, 0));
  get("button").dispatchEvent(pointer("pointerdown", ...at));
};

test("under the pointer it changes colour and stays where it is", async () => {
  render(page(<Button>Save</Button>));
  await settled(300);
  const before = styleOf("button").backgroundColor;
  const box = get("button").getBoundingClientRect();
  get("button").dispatchEvent(
    pointer("pointermove", box.x + 10, box.y + 10, 0),
  );
  await userEvent.hover(get("button"));
  const poses = new Set<string>();
  for (let frame = 0; frame < 30; frame += 1) {
    await new Promise(requestAnimationFrame);
    poses.add(styleOf("button").transform);
  }
  expect(Array.from(poses)).toEqual(["none"]);
  expect(styleOf("button").backgroundColor).not.toBe(before);
});

test("a main action is glass, but for the time it swells: its edge would flash", async () => {
  render(page(<Button intent="primary">Save</Button>));
  await lensed("button");
  press();
  await expect.poll(() => matrixOf(get("button")).a).toBeGreaterThan(1.01);
  expect(filterOf(get("button"))).toBe("none");
  window.dispatchEvent(pointer("pointerup", 0, 0, 0));
  document.body.dispatchEvent(pointer("pointermove", 0, 0, 0));
  await lensed("button");
});

test("a press lights it under the finger", async () => {
  for (const intent of ["neutral", "primary", "danger"] as const) {
    render(page(<Button intent={intent}>Save</Button>));
    await settled(300);
    press();
    await expect
      .poll(() => get("button").hasAttribute("data-ui-glass-glow"), {
        message: intent,
      })
      .toBe(true);
    window.dispatchEvent(pointer("pointerup", 0, 0, 0));
    render(null);
  }
});

test("a press swells it, unless a product moves it its own way", async () => {
  const draw = render(page(<Button>Save</Button>));
  press();
  await expect.poll(() => matrixOf(get("button")).a).toBeGreaterThan(1.01);
  window.dispatchEvent(pointer("pointerup", 0, 0, 0));
  document.body.dispatchEvent(pointer("pointermove", 0, 0, 0));
  await expect.poll(() => get("button").style.transform).toBe("");

  const themes = [
    defineTheme(button, { motion: { root: { press: { scale: 0.9 } } } }),
  ];
  draw(page(<Button key="own">Save</Button>, true, themes));
  press();
  await expect.poll(() => matrixOf(get("button")).a).toBeCloseTo(0.9, 2);
  window.dispatchEvent(pointer("pointerup", 0, 0, 0));
});

const slides = ["a", "b", "c", "d", "e", "f"].map((name) => (
  <div key={name} style={{ height: 120, width: 300 }}>
    {name}
  </div>
));
const click = (part: string) => () => userEvent.click(get(part));

const floating: Record<string, [ReactNode, (() => Promise<unknown>)?]> = {
  "carousel-arrow": [<Carousel aria-label="Letters">{slides}</Carousel>],
  "dialog-panel": [
    <Dialog onClose={() => undefined} open title="Title">
      Words
    </Dialog>,
  ],
  "drawer-panel": [
    <Drawer onClose={() => undefined} open title="Title">
      Words
    </Drawer>,
  ],
  menu: [
    <Menu items={[{ label: "Edit", onSelect: () => undefined }]}>
      <Button>More</Button>
    </Menu>,
    click("button"),
  ],
  popover: [
    <Popover content="Words">
      <Button>More</Button>
    </Popover>,
    click("button"),
  ],
  "select-popup": [controls.select, click("select")],
  "side-panel": [
    <SidePanel onClose={() => undefined} open title="Title">
      Words
    </SidePanel>,
  ],
  "toaster-toast": [
    <Toaster />,
    () => {
      toast("Saved", { duration: Infinity });
      return Promise.resolve();
    },
  ],
  tooltip: [
    <Tooltip content="Words">
      <Button>More</Button>
    </Tooltip>,
    () => userEvent.hover(get("button")),
  ],
};

for (const [part, [node, open]] of Object.entries(floating))
  test(`${part} floats as glass, at the size it had`, async () => {
    render(page(node));
    await open?.();
    await expect.poll(() => find(part)).not.toBeNull();
    await lensed(part);
    toast.dismiss();
    await keepsSize(node, open);
    toast.dismiss();
  });

test("in a dialog a button has no lens, and what it opens has one", async () => {
  render(
    page(
      <Dialog onClose={() => undefined} open title="Title">
        <Popover content="Words">
          <Button>More</Button>
        </Popover>
      </Dialog>,
    ),
  );
  await lensed("dialog-panel");
  await userEvent.click(get("button"));
  await expect.poll(() => find("popover")).not.toBeNull();
  await lensed("popover");
  expect(filterOf(get("button"))).toBe("none");
});

test("the rim of what scrolls stays at its edge", async () => {
  render(page(floating.popover[0]));
  await userEvent.click(get("button"));
  await expect.poll(() => find("popover")).not.toBeNull();
  expect(getComputedStyle(get("popover"), "::after").content).toBe("none");
  expect(styleOf("popover").boxShadow).toContain("inset");
});
