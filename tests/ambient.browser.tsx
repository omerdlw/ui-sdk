import { Avatar, Button, Input, Switch, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { CSSProperties, ReactNode } from "react";
import { afterEach, expect, test } from "vitest";

import { get, render } from "./support/render";

const RED = {
  "--ambient-page": "oklch(0.16 0.05 25)",
  "--ambient-presence": "1",
  "--ambient-vibrant": "oklch(0.6 0.2 250)",
} as CSSProperties;
const BLUE = { ...RED, "--ambient-page": "oklch(0.16 0.05 250)" };
const GREY = {
  "--ambient-page": "oklch(0.16 0 0)",
  "--ambient-presence": "0",
} as CSSProperties;

afterEach(() => document.documentElement.classList.remove("ui-dark"));

/** Lightness, chroma and hue of a colour, wherever it was mixed. */
const lchOf = (role: string, on: Element) => {
  const probe = document.createElement("i");
  probe.style.color = `oklch(from ${role} l c h)`;
  on.append(probe);
  const said = getComputedStyle(probe).color;
  probe.remove();
  const [l = 0, c = 0, h = 0] = (said.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(
    Number,
  );
  return { c, h, l };
};

const role = (name: string) => `var(--color-ui-${name})`;

const light = (
  style: CSSProperties,
  from = "",
  children: ReactNode = undefined,
) => {
  render(
    <div data-testid="light" data-ui-ambient={from} style={style}>
      {children}
    </div>,
  );
  return document.querySelector('[data-testid="light"]')!;
};

for (const scheme of ["light", "dark"]) {
  const turn = () =>
    document.documentElement.classList.toggle("ui-dark", scheme === "dark");

  test(`the main action takes the hue of the page, ${scheme}`, () => {
    turn();
    const red = lchOf(role("primary"), light(RED));
    expect(red.h).toBeGreaterThan(10);
    expect(red.h).toBeLessThan(40);
    expect(red.c).toBeGreaterThan(0.1);
    expect(Math.abs(lchOf(role("primary"), light(BLUE)).h - 250)).toBeLessThan(
      15,
    );
  });

  test(`"vibrant" takes the picture's strongest colour, ${scheme}`, () => {
    turn();
    const { h } = lchOf(role("primary"), light(RED, "vibrant"));
    expect(Math.abs(h - 250)).toBeLessThan(15);
  });

  test(`a grey picture colours nothing, ${scheme}`, () => {
    turn();
    const on = light(GREY);
    for (const name of ["primary", "foreground", "overlay", "border"])
      expect(lchOf(role(name), on).c, name).toBeLessThan(0.005);
  });

  test(`without a picture the page is the default one, ${scheme}`, () => {
    turn();
    const own = lchOf(role("background"), document.body).l;
    expect(lchOf(role("background"), light({})).l).toBeCloseTo(own, 2);
  });
}

/** WCAG contrast of two colours, painted to know their channels. */
const contrast = (one: string, two: string, on: Element) => {
  const paint = document.createElement("canvas").getContext("2d")!;
  const probe = document.createElement("i");
  on.append(probe);
  const [high = 0, low = 0] = [one, two]
    .map((color) => {
      probe.style.color = color;
      paint.fillStyle = getComputedStyle(probe).color;
      paint.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = [...paint.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((value) => value / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((a, b) => b - a);
  probe.remove();
  return (high + 0.05) / (low + 0.05);
};

test("a dark page stays calm, and its words stand clear of it", () => {
  document.documentElement.classList.add("ui-dark");
  for (const hue of [25, 80, 160, 250, 320]) {
    const on = light({
      ...RED,
      "--ambient-page": `oklch(0.18 0.05 ${hue})`,
    } as CSSProperties);
    const page = role("background");
    expect(lchOf(page, on).c, `${hue}`).toBeLessThan(0.025);
    expect(contrast(page, role("foreground"), on)).toBeGreaterThan(15);
    expect(contrast(page, role("foreground-muted"), on)).toBeGreaterThan(9);
    expect(lchOf(role("primary"), on).c, `${hue}`).toBeGreaterThan(0.1);
  }
});

test("a part of the page stands in a light of its own", () => {
  const outer = light(
    RED,
    "",
    <div data-testid="inner" data-ui-ambient="" style={BLUE} />,
  );
  const inner = document.querySelector('[data-testid="inner"]')!;
  expect(lchOf(role("primary"), outer).h).toBeLessThan(40);
  expect(lchOf(role("primary"), inner).h).toBeGreaterThan(235);
});

test("a token of the product wins", () => {
  const on = light({ ...RED, "--color-ui-primary": "lime" } as CSSProperties);
  const probe = document.createElement("i");
  probe.style.color = role("primary");
  on.append(probe);
  expect(getComputedStyle(probe).color).toBe("rgb(0, 255, 0)");
});

test("the thumb of a chosen switch stands out from its track", () => {
  document.documentElement.classList.add("ui-dark");
  for (const [picture, bright] of [
    [RED, true],
    [GREY, false],
  ] as const) {
    render(
      <UIProvider liquid={liquid}>
        <div data-ui-ambient="" style={picture}>
          <Button>Play</Button>
          <Switch aria-label="Liked" defaultChecked />
        </div>
      </UIProvider>,
    );
    const thumb = get("switch-thumb");
    const { l } = lchOf("var(--ui-glass-solid)", thumb);
    /** Not handed down, so it is asked of the thumb itself. */
    const solid = getComputedStyle(thumb).getPropertyValue("--ui-glass-solid");
    expect(lchOf(solid, thumb).l > 0.8, `${solid} ${l}`).toBe(bright);
  }
});

const frostOf = (element: Element) => {
  const style = getComputedStyle(element);
  return (
    style.getPropertyValue("backdrop-filter") ||
    style.getPropertyValue("-webkit-backdrop-filter")
  );
};

test("a control frosts a picture, and only once", () => {
  light(
    RED,
    "",
    <>
      <Input aria-label="Name" />
      <Avatar name="Sofia Marino" />
      <div className="ui-ambient-frost" data-testid="plate">
        <Button>On a plate</Button>
      </div>
    </>,
  );
  const plate = document.querySelector('[data-testid="plate"]')!;
  expect(frostOf(get("input"))).toContain("blur(16px)");
  expect(frostOf(plate)).toContain("blur(16px)");
  expect(frostOf(get("button"))).toBe("none");
  expect(frostOf(get("avatar"))).toBe("none");
});

test("without ambient light nothing is frosted", () => {
  render(<Button>Save</Button>);
  expect(frostOf(get("button"))).toBe("none");
});

test("glass is never blurred by it", () => {
  render(
    <UIProvider liquid={liquid}>
      <div data-ui-ambient="" style={RED}>
        <Input aria-label="Name" />
        <Button>Save</Button>
        <Switch aria-label="Liked" />
        <Avatar name="Sofia Marino" />
      </div>
    </UIProvider>,
  );
  for (const element of document.querySelectorAll("[data-part]"))
    expect(frostOf(element), element.outerHTML.slice(0, 80)).not.toContain(
      "blur(16px)",
    );
});
