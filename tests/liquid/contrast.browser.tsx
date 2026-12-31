import {
  Accordion,
  Button,
  Input,
  Menu,
  Pagination,
  Popover,
  Segmented,
  Tooltip,
  UIProvider,
} from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { CSSProperties, ReactNode } from "react";
import { afterEach, expect, test } from "vitest";
import { page, server, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

type Rgb = readonly number[];

const canvas = document.createElement("canvas").getContext("2d", {
  willReadFrequently: true,
})!;

const rgbOf = (colour: string): Rgb => {
  canvas.canvas.width = 1;
  canvas.canvas.height = 1;
  canvas.fillStyle = colour;
  canvas.fillRect(0, 0, 1, 1);
  return Array.from(canvas.getImageData(0, 0, 1, 1).data.slice(0, 3));
};

const lightOf = (colour: Rgb) => {
  const [r = 0, g = 0, b = 0] = colour.map((part) => {
    const share = part / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: Rgb, b: Rgb) => {
  const [low = 0, high = 0] = [lightOf(a), lightOf(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

/** The colour on screen inside a part, `inset` from its left edge. */
async function seen(part: string, inset: number): Promise<Rgb> {
  const base64 = await page.screenshot({ save: false });
  const picture = new Image();
  picture.src = `data:image/png;base64,${base64}`;
  await picture.decode();
  const box = get(part).getBoundingClientRect();
  const scale = picture.width / window.innerWidth;
  canvas.canvas.width = 1;
  canvas.canvas.height = 1;
  canvas.drawImage(
    picture,
    -(box.x + inset) * scale,
    -(box.y + box.height / 2) * scale,
  );
  return Array.from(canvas.getImageData(0, 0, 1, 1).data.slice(0, 3));
}

const click = () => userEvent.click(get("button"));

const cases: Record<
  string,
  { node: ReactNode; on: string; texts: string[]; open?: () => Promise<void> }
> = {
  danger: {
    node: <Button intent="danger">Delete it</Button>,
    on: "button",
    texts: ["button"],
  },
  plate: {
    node: (
      <div className="ui-ambient-frost p-6" data-part="plate">
        <span className="text-ui-foreground-muted" data-part="plate-words">
          Words
        </span>
      </div>
    ),
    on: "plate",
    texts: ["plate-words"],
  },
  input: {
    node: <Input aria-label="Name" start="@" />,
    on: "input",
    texts: ["input", "input-start"],
  },
  menu: {
    node: (
      <Menu
        items={[
          {
            danger: true,
            label: "Delete",
            onSelect: () => undefined,
            shortcut: "D",
          },
        ]}
      >
        <Button>More</Button>
      </Menu>
    ),
    on: "menu",
    open: click,
    texts: ["menu", "menu-item", "menu-shortcut"],
  },
  neutral: {
    node: <Button>Save it</Button>,
    on: "button",
    texts: ["button"],
  },
  popover: {
    node: (
      <Popover content="Words">
        <Button>More</Button>
      </Popover>
    ),
    on: "popover",
    open: click,
    texts: ["popover"],
  },
  primary: {
    node: <Button intent="primary">Save it</Button>,
    on: "button",
    texts: ["button"],
  },
  accordion: {
    node: <Accordion items={[{ content: "Yes", label: "Why?", value: "a" }]} />,
    on: "accordion",
    texts: ["accordion-trigger", "accordion-chevron"],
  },
  pagination: {
    node: <Pagination count={5} defaultPage={2} />,
    on: "pagination-list",
    texts: ["pagination-page"],
  },
  segmented: {
    node: (
      <Segmented
        aria-label="Plan"
        defaultValue="b"
        items={[
          { label: "One", value: "a" },
          { label: "Two", value: "b" },
        ]}
      />
    ),
    on: "segmented",
    texts: ["segmented-segment"],
  },
  tooltip: {
    node: (
      <Tooltip content="Some more words">
        <Button>More</Button>
      </Tooltip>
    ),
    on: "tooltip",
    open: () => userEvent.hover(get("button")),
    texts: ["tooltip"],
  },
};

afterEach(() => {
  document.documentElement.classList.remove("ui-dark");
});

/** Glass past the limit, and every browser without lenses: tint and tone. */
const LENSES = { lens: "16", tone: "0" };

/** What glass keeps vivid, and words still have to stand out from. */
const COLOURS = ["#ffcc00", "#ff3b30", "#007aff", "#34c759", "#ff8ad8"];
const { menu, neutral } = cases;
/** The plate is only there in ambient light. */
const onGlass = Object.fromEntries(
  Object.entries(cases).filter(([name]) => name !== "plate"),
);

/** Headless WebKit and Firefox leave backdrop filters out, so Chromium draws for them. */
const draws = server.browser === "chromium";

for (const scheme of ["light", "dark"])
  for (const behind of ["white", "black", ...COLOURS])
    for (const glassy of ["lens", "tone"] as const)
      for (const [name, { node, on, open, texts }] of Object.entries(
        COLOURS.includes(behind) ? { menu, neutral } : onGlass,
      ))
        test.runIf(draws)(
          `${name} is readable over ${behind}, ${scheme}, ${glassy}`,
          async () => {
            document.documentElement.classList.toggle(
              "ui-dark",
              scheme === "dark",
            );
            render(
              <UIProvider liquid={liquid}>
                <style>{`:root { --ui-glass-lenses: ${LENSES[glassy]} }`}</style>
                <div
                  style={{ background: behind, height: "100vh", padding: 60 }}
                >
                  {node}
                </div>
              </UIProvider>,
            );
            await open?.();
            await expect.poll(() => find(on)).not.toBeNull();
            await new Promise((resolve) => setTimeout(resolve, 600));
            const glass = await seen(on, name === "menu" ? 2.5 : 7);
            const unread = texts
              .map((text) => {
                const colour = rgbOf(getComputedStyle(get(text)).color);
                return `${text} ${contrast(glass, colour).toFixed(2)} for ${colour.join()} on ${glass.join()}`;
              })
              .filter((said) => Number(said.split(" ")[1]) < 4.5);
            expect(unread).toEqual([]);
          },
        );

/** The bridge changes the tint, the tone and the words, all at once. */
const HUES = { blue: 250, red: 25, yellow: 95 };

for (const scheme of ["light", "dark"])
  for (const [hue, turn] of Object.entries(HUES))
    for (const behind of ["white", "black"])
      for (const [name, glassy] of [
        ["neutral", true],
        ["segmented", true],
        ["menu", true],
        ["neutral", false],
        ["input", false],
        ["segmented", false],
        ["danger", false],
        ["plate", false],
      ] as const)
        test.runIf(draws)(
          `${name} is readable in ${hue} ambient light over ${behind}, ${scheme}, ${glassy ? "glass" : "frost"}`,
          async () => {
            const { node, on, open, texts } = cases[name];
            const dark = scheme === "dark";
            document.documentElement.classList.toggle("ui-dark", dark);
            render(
              <UIProvider liquid={glassy && liquid}>
                <div
                  data-ui-ambient=""
                  style={
                    {
                      "--ambient-page": `oklch(${dark ? 0.16 : 0.93} 0.04 ${turn})`,
                      "--ambient-presence": 1,
                      background: behind,
                      height: "100vh",
                      padding: 60,
                    } as CSSProperties
                  }
                >
                  {node}
                </div>
              </UIProvider>,
            );
            await open?.();
            await expect.poll(() => find(on)).not.toBeNull();
            await new Promise((resolve) => setTimeout(resolve, 600));
            const glass = await seen(on, name === "menu" ? 2.5 : 7);
            for (const text of texts) {
              const words = rgbOf(getComputedStyle(get(text)).color);
              expect(
                contrast(glass, words),
                `${text}: ${words.join()} on ${glass.join()}`,
              ).toBeGreaterThan(4.5);
            }
          },
        );

test.runIf(draws)("light glass over white stays white", async () => {
  for (const lenses of Object.values(LENSES)) {
    render(
      <UIProvider liquid={liquid}>
        <style>{`:root { --ui-glass-lenses: ${lenses} }`}</style>
        <div style={{ background: "white", height: "100vh", padding: 60 }}>
          <Button>Save it</Button>
        </div>
      </UIProvider>,
    );
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(Math.min(...(await seen("button", 7)))).toBeGreaterThan(250);
  }
});
