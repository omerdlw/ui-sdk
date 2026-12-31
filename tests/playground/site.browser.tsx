import "../../playground/site.css";

import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { COMPONENTS, PAGES } from "../../playground/site/catalog";
import { Router } from "../../playground/site/router";
import { Current, Site } from "../../playground/site/site";
import { get, pointer, render } from "../support/render";

const start = location.href;
afterEach(() => {
  history.replaceState(null, "", start);
  localStorage.removeItem("ui-liquid");
  localStorage.removeItem("ui-backdrop");
});

const open = (href: string) => {
  history.replaceState(null, "", href);
  render(
    <Router>
      <Current />
    </Router>,
  );
};

test("every page of the guide draws without a complaint", () => {
  const complaint = vi.spyOn(console, "error");
  for (const { doc, href } of [
    ...PAGES,
    { doc: { title: "Components" }, href: "/components" },
    {
      doc: { title: "Introduction" },
      href: "/",
    },
  ]) {
    open(href);
    expect(document.querySelector("h1")?.textContent).toBe(doc.title);
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    expect(new Set(ids).size, `ids on ${href}`).toBe(ids.length);
  }
  expect(complaint).not.toHaveBeenCalled();
  complaint.mockRestore();
});

test("every link between pages leads somewhere", () => {
  const known = new Set(["/", "/components", ...PAGES.map(({ href }) => href)]);
  for (const href of known) {
    open(href);
    for (const link of document.querySelectorAll<HTMLAnchorElement>("a")) {
      const to = link.getAttribute("href")!;
      const [path = "", hash] = to.split(/[?#]/);
      if (to.startsWith("#"))
        expect(document.getElementById(hash), `${href} ${to}`).not.toBeNull();
      else if (to.startsWith("/"))
        expect(known, `${href} ${to}`).toContain(path);
      else expect(to, href).toMatch(/^https:/);
    }
  }
});

test("a control changes the preview and the code", async () => {
  expect(COMPONENTS).toHaveLength(29);
  open("/components/button");
  await page.getByRole("switch", { name: "loading" }).click();
  const preview = document.querySelector("[data-demo] button");
  expect(preview?.getAttribute("aria-busy")).toBe("true");
  await expect
    .element(page.getByRole("region", { name: "Code" }).first())
    .toHaveTextContent(
      '<Button intent="primary" loading>Save changes</Button>',
    );
});

test("the whole guide turns to glass, and remembers it", async () => {
  const backdrop = () =>
    document.querySelector<HTMLElement>("[data-backdrop]")?.dataset.backdrop;
  const isGlass = () =>
    document.querySelector("[data-demo] button")!.matches(".ui-glass-sheer");
  history.replaceState(null, "", "/components/button");
  render(<Site />);
  expect(isGlass()).toBe(false);
  expect(backdrop()).toBe("Plain");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("switch", { name: "Liquid glass" }).click();
  expect(isGlass()).toBe(true);
  expect(backdrop()).toBe("Moving");
  expect(localStorage.getItem("ui-liquid")).toBe("on");
  await page.getByRole("switch", { name: "Liquid glass" }).click();
  expect(isGlass()).toBe(false);
  expect(localStorage.getItem("ui-liquid")).toBe("off");
});

test("the glass guide is in the navigation", () => {
  history.replaceState(null, "", "/liquid-glass");
  render(<Site />);
  expect(document.querySelector("h1")?.textContent).toBe("Liquid glass");
  expect(
    document.querySelector('nav a[href="/liquid-glass"][aria-current]'),
  ).not.toBeNull();
});

test("a picture lights the whole page, and the next one too", async () => {
  const root = document.documentElement;
  const background = () =>
    getComputedStyle(root).getPropertyValue("--ambient-page");
  open("/components/button");
  await page.getByRole("button", { name: "Ocean" }).click();
  await expect.poll(() => root.dataset.uiAmbient).toBe("");
  await expect.poll(background).toContain("oklch");
  open("/components/switch");
  await expect.poll(() => root.dataset.uiAmbient).toBe("");
  expect(
    document.querySelector<HTMLElement>("[data-backdrop]")?.dataset.backdrop,
  ).toBe("Ocean");
  await page.getByRole("button", { exact: true, name: "Plain" }).click();
  await expect.poll(() => root.dataset.uiAmbient).toBeUndefined();
});

const carry = (on: Element, x: number, y: number) => {
  const box = on.getBoundingClientRect();
  const from = [box.x + box.width / 2, box.y + box.height / 2] as const;
  on.dispatchEvent(pointer("pointerdown", ...from));
  on.dispatchEvent(pointer("pointermove", from[0] + x / 2, from[1] + y / 2));
  on.dispatchEvent(pointer("pointermove", from[0] + x, from[1] + y));
  on.dispatchEvent(pointer("pointerup", from[0] + x, from[1] + y, 0));
};
/** Events of our own have no pointer to capture. */
const withoutCapture = () => {
  vi.spyOn(Element.prototype, "setPointerCapture").mockReturnValue();
};
const item = () => document.querySelector<HTMLElement>("[data-movable]")!;

test("a demo is carried around its frame, and never out of it", () => {
  withoutCapture();
  open("/components/button");
  const button = item().querySelector("button")!;
  carry(button, 60, 40);
  expect(item().style.left).toBe("60px");
  expect(item().style.top).toBe("40px");
  carry(item(), 5000, -5000);
  const frame = item().parentElement!.getBoundingClientRect();
  const box = item().getBoundingClientRect();
  expect(box.right).toBeLessThanOrEqual(frame.right + 1);
  expect(box.top).toBeGreaterThanOrEqual(frame.top - 1);
  vi.restoreAllMocks();
});

test("what slides by itself stays where it is", () => {
  withoutCapture();
  open("/components/slider");
  carry(item().querySelector('[data-part="slider"]')!, 50, 0);
  expect(item().style.left || "0px").toBe("0px");
  open("/components/input");
  carry(get("input-control"), 50, 0);
  expect(item().style.left || "0px").toBe("0px");
  vi.restoreAllMocks();
});

const chooseSide = async (side: string) => {
  await page.getByRole("combobox", { name: "side" }).click();
  await page.getByRole("option", { name: side }).click();
};

/* One test for the four edges: WebKit allows only so many address changes. */
test("the guide makes way for a panel at any edge", async () => {
  await page.viewport(1400, 900);
  history.replaceState(null, "", "/components/side-panel");
  for (const side of ["left", "right", "top", "bottom"] as const) {
    render(<Site />);
    await chooseSide(side);
    await page.getByRole("button", { name: "Toggle panel" }).click();
    await expect
      .poll(() =>
        get("side-panel").style.getPropertyValue("--ui-side-panel-away"),
      )
      .toBe("0");
    const aside = document.querySelector(".side")!;
    const panel = get("side-panel").getBoundingClientRect();
    const upright = side === "left" || side === "right";
    /* Once, and no more: the room is as large as the panel. */
    expect(
      getComputedStyle(aside.parentElement!).getPropertyValue(
        `padding-${side}`,
      ),
    ).toBe(`${upright ? panel.width : panel.height}px`);
    /* What sticks does so under the top panel, not behind it. */
    if (side === "top")
      expect(aside.getBoundingClientRect().top).toBeCloseTo(panel.bottom, 0);
  }
  await page.viewport(414, 896);
});

test("beside a panel the header of a narrow window still fits", async () => {
  await page.viewport(860, 768);
  history.replaceState(null, "", "/components/side-panel");
  render(<Site />);
  await page.getByRole("button", { name: "Toggle panel" }).click();
  await expect
    .poll(() =>
      get("side-panel").style.getPropertyValue("--ui-side-panel-away"),
    )
    .toBe("0");
  const row = document.querySelector(".bar")!;
  /* Nothing runs out of the row, and nothing in it over its neighbour. */
  expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
  const boxes = [...row.children]
    .filter((child) => child.getClientRects().length > 0)
    .map((child) => ({
      box: child.getBoundingClientRect(),
      wants: child.scrollWidth - child.clientWidth,
    }));
  for (const [index, { box, wants }] of boxes.entries()) {
    expect(wants).toBeLessThanOrEqual(0);
    const next = boxes[index + 1];
    if (next) expect(box.right).toBeLessThanOrEqual(next.box.left + 0.5);
  }
  await page.viewport(414, 896);
});
