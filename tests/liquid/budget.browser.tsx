import { Button, Carousel, Popover, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { ReactNode } from "react";
import { expect, test } from "vitest";
import { server, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const lenses = test.runIf(server.browser === "chromium");

const filterOf = (element: Element) =>
  getComputedStyle(element).getPropertyValue("backdrop-filter");
const buttons = () => Array.from(document.querySelectorAll("button"));
const bent = () =>
  buttons().filter((button) => filterOf(button).includes("url("));

const page = (node: ReactNode) => (
  <UIProvider liquid={liquid}>{node}</UIProvider>
);
const many = (count: number, height = 40) =>
  Array.from({ length: count }, (_, index) => (
    <div key={index} style={{ display: "inline-block", height }}>
      <Button>{index}</Button>
    </div>
  ));

lenses("sixteen have a lens; the rest keep their tone", async () => {
  render(page(many(20)));
  await expect.poll(() => bent().length).toBe(16);
  expect(filterOf(buttons()[19])).toContain("saturate(");
});

lenses(
  "what floats takes a lens from a control, and gives it back",
  async () => {
    render(
      page(
        <>
          <Popover content="Words">
            <Button>More</Button>
          </Popover>
          {many(20)}
        </>,
      ),
    );
    await expect.poll(() => bent().length).toBe(16);
    await userEvent.click(get("button"));
    await expect.poll(() => find("popover")).not.toBeNull();
    await expect.poll(() => filterOf(get("popover"))).toContain("url(");
    await expect.poll(() => bent().length).toBe(15);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => find("popover")).toBeNull();
    await expect.poll(() => bent().length).toBe(16);
  },
);

lenses("the lenses go where the page is scrolled to", async () => {
  render(page(<div style={{ width: 100 }}>{many(40, 300)}</div>));
  await expect.poll(() => bent().includes(buttons()[0])).toBe(true);
  buttons()[39].scrollIntoView();
  await expect.poll(() => bent().includes(buttons()[39])).toBe(true);
  expect(bent().length).toBeLessThanOrEqual(16);
  window.scrollTo(0, 0);
});

lenses("a product sets the limit, and none is left marked", async () => {
  document.documentElement.style.setProperty("--ui-glass-lenses", "4");
  const draw = render(page(many(8)));
  await expect.poll(() => bent().length).toBe(4);
  document.documentElement.style.removeProperty("--ui-glass-lenses");
  draw(<UIProvider liquid={false}>{many(8)}</UIProvider>);
  await expect
    .poll(() => document.querySelectorAll("[data-ui-glass-plain]").length)
    .toBe(0);
});

lenses("what has opened comes before the arrows of the page", async () => {
  document.documentElement.style.setProperty("--ui-glass-lenses", "2");
  const slides = [1, 2, 3, 4, 5, 6].map((name) => (
    <div key={name} style={{ height: 40, width: 400 }}>
      {name}
    </div>
  ));
  render(
    page(
      <>
        {["a", "b", "c"].map((name) => (
          <Carousel aria-label={name} key={name}>
            {slides}
          </Carousel>
        ))}
        <Popover content="Words">
          <Button id="more">More</Button>
        </Popover>
      </>,
    ),
  );
  const arrows = document.querySelectorAll('[data-part="carousel-arrow"]');
  expect(arrows.length).toBeGreaterThanOrEqual(3);
  await userEvent.click(document.getElementById("more")!);
  await expect.poll(() => find("popover")).not.toBeNull();
  await expect.poll(() => filterOf(get("popover"))).toContain("url(");
  document.documentElement.style.removeProperty("--ui-glass-lenses");
});
