import { Button, Segmented, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { CSSProperties, ReactNode } from "react";
import { expect, test } from "vitest";
import { page, server } from "vitest/browser";

import { get, pointer, render } from "../support/render";

const lenses = server.browser === "chromium";
const INNER = "--_ui-glass-around";
const RIM = "--_ui-glass-around-rim";

const around = (name = RIM) => get("button").style.getPropertyValue(name);

/** A piece of glass with a box beside it, `gap` away. */
const beside = (colour: string, gap = 6): ReactNode => (
  <UIProvider liquid={liquid}>
    <div style={{ display: "flex", gap, padding: 60 }}>
      <Button>Save it</Button>
      <div style={{ background: colour, height: 40, width: 80 }} />
    </div>
  </UIProvider>
);

/** The strongest a gradient gets. */
const most = (gradient: string) =>
  Math.max(
    ...Array.from(gradient.matchAll(/\/ ([\d.]+)\)/g), ([, alpha]) =>
      Number(alpha),
    ),
  );

test("glass mirrors a colour beside it, on its edge and hardly inside", async () => {
  render(beside("rgb(255, 102, 0)"));
  await expect.poll(() => around()).toContain("255 102 0");
  expect(most(around())).toBeGreaterThan(0.15);
  expect(most(around(INNER))).toBeLessThan(0.13);
});

test("buttons in a row mirror each other, at the usual gap", async () => {
  render(beside("rgb(255, 102, 0)", 12));
  await expect.poll(() => around()).toContain("255 102 0");
  expect(most(around())).toBeGreaterThan(0.2);
});

test("what it mirrored goes when that does", async () => {
  render(beside("rgb(255, 102, 0)"));
  await expect.poll(() => around()).not.toBe("");
  render(beside("transparent"));
  await expect.poll(() => around()).toBe("");
});

test("greys and what is far away are not mirrored", async () => {
  for (const node of [beside("#888"), beside("rgb(255, 102, 0)", 24)]) {
    render(node);
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(around()).toBe("");
  }
});

/** Reads the screen at points of the page. */
async function colours(points: readonly (readonly [number, number])[]) {
  const picture = new Image();
  picture.src = `data:image/png;base64,${await page.screenshot({ save: false })}`;
  await picture.decode();
  const canvas = document.createElement("canvas");
  canvas.width = picture.width;
  canvas.height = picture.height;
  const pen = canvas.getContext("2d")!;
  pen.drawImage(picture, 0, 0);
  const scale = picture.width / window.innerWidth;
  return points.map(([x, y]) =>
    Array.from(pen.getImageData(x * scale, y * scale, 1, 1).data.slice(0, 3)),
  );
}

test.runIf(lenses)(
  "the edge of a coloured button is lit in its colour, not in white",
  async () => {
    render(
      <UIProvider liquid={liquid}>
        <div
          style={
            {
              "--color-ui-primary": "rgb(15, 107, 230)",
              background: "white",
              padding: 60,
            } as CSSProperties
          }
        >
          <Button intent="primary">Save it</Button>
        </div>
      </UIProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 600));
    const { bottom, left, top, width } = get("button").getBoundingClientRect();
    const middle = left + width / 2;
    const [above = [], face = [], below = []] = await colours([
      [middle, top + 0.5],
      [left + 12, top + 20],
      [middle, bottom - 0.5],
    ]);
    for (const edge of [above, below]) {
      expect(edge[1]).toBeGreaterThan(face[1]);
      expect(edge[2] - edge[0]).toBeGreaterThan(150);
    }
  },
);

test.runIf(lenses).for([
  ["bare", "transparent"],
  ["tinted", "rgb(255 255 255 / 0.36)"],
])("a drop inside a %s glass panel stays clear", async ([, background]) => {
  render(
    <UIProvider liquid={liquid}>
      <div style={{ background: "rgb(255, 102, 0)", padding: 60 }}>
        <div
          className="ui-glass"
          style={{ background, padding: 30, width: 300 }}
        >
          <Segmented
            aria-label="Period"
            defaultValue="month"
            items={[
              { label: "Month", value: "month" },
              { label: "Year", value: "year" },
            ]}
          />
        </div>
      </div>
    </UIProvider>,
  );
  await new Promise((resolve) => setTimeout(resolve, 600));
  const thumb = get("segmented-thumb").getBoundingClientRect();
  const x = thumb.left + thumb.width / 2;
  get("segmented-thumb").dispatchEvent(
    pointer("pointerdown", x, thumb.top + thumb.height / 2),
  );
  await new Promise((resolve) => setTimeout(resolve, 700));
  const [inside = []] = await colours([[x, thumb.bottom - 5]]);
  /** Grey would have as much blue in it as red. */
  expect(inside[0] - inside[2]).toBeGreaterThan(15);
});
