import {
  Button,
  Checkbox,
  Popover,
  Segmented,
  Switch,
  UIProvider,
} from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { ReactNode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { cdp, server, userEvent } from "vitest/browser";

import { find, get, pointer, render } from "../support/render";

interface Session {
  send: (method: string, params: object) => Promise<unknown>;
}

const asked = test.runIf(server.browser === "chromium");
const prefer = (name?: string, value = "reduce") =>
  (cdp() as unknown as Session).send("Emulation.setEmulatedMedia", {
    features: name ? [{ name, value }] : [],
  });

afterEach(async () => {
  document.documentElement.removeAttribute("style");
  vi.restoreAllMocks();
  if (server.browser === "chromium") await prefer();
});

const page = (node: ReactNode) => (
  <UIProvider liquid={liquid}>{node}</UIProvider>
);
const settled = (time = 500) =>
  new Promise((resolve) => setTimeout(resolve, time));

/** How opaque a colour is, once it is drawn. */
function alphaOf(element: Element): number {
  const pen = document.createElement("canvas").getContext("2d")!;
  pen.fillStyle = getComputedStyle(element).backgroundColor;
  pen.fillRect(0, 0, 1, 1);
  return (pen.getImageData(0, 0, 1, 1).data[3] ?? 0) / 255;
}

for (const [name, value] of [
  ["prefers-reduced-transparency", "reduce"],
  ["prefers-contrast", "more"],
] as const)
  asked(`${name} makes every surface solid, a product's too`, async () => {
    await prefer(name, value);
    for (const token of ["tint", "tint-hover", "track"])
      document.documentElement.style.setProperty(
        `--ui-glass-${token}`,
        "oklch(0.5 0.1 200 / 0.3)",
      );
    render(
      page(
        <>
          <Popover content="Words">
            <Button>More</Button>
          </Popover>
          <Button intent="primary">Save</Button>
          <Button intent="danger">Delete</Button>
          <Segmented
            aria-label="Plan"
            items={[{ label: "One", value: "one" }]}
          />
          <Checkbox>Yes</Checkbox>
        </>,
      ),
    );
    await userEvent.click(get("button"));
    await expect.poll(() => find("popover")).not.toBeNull();
    await settled();
    const surfaces = [
      ...document.querySelectorAll('[data-part="button"]'),
      ...["popover", "checkbox-box"].map(get),
    ];
    for (const surface of surfaces) {
      const said = `${surface.getAttribute("data-part")} ${surface.textContent}`;
      expect(alphaOf(surface), said).toBe(1);
      expect(
        getComputedStyle(surface).getPropertyValue("backdrop-filter"),
        said,
      ).toBe("none");
    }
    const bed = getComputedStyle(get("segmented"), "::before");
    expect(bed.getPropertyValue("backdrop-filter")).toBe("none");
    expect(bed.backgroundColor).toBe("oklch(1 0 0)");
  });

asked("under reduced motion a held thumb does not swell", async () => {
  vi.spyOn(Element.prototype, "setPointerCapture").mockReturnValue(undefined);
  await prefer("prefers-reduced-motion");
  /** Whoever listens for it hears of it a moment later. */
  await settled(100);
  render(page(<Switch aria-label="Sound" />));
  await settled();
  expect(get("switch-thumb").hasAttribute("data-own-motion")).toBe(true);
  const { x, y } = get("switch-thumb").getBoundingClientRect();
  get("switch-thumb").dispatchEvent(pointer("pointerdown", x + 5, y + 5));
  await settled();
  expect(getComputedStyle(get("switch-thumb")).scale).toBe("none");
  get("switch").dispatchEvent(pointer("lostpointercapture", x, y, 0));
});
