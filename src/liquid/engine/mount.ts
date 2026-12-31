import { mountGlass, mountTouch } from "@omerdlw/glass";

import { startBudget } from "./budget";
import { mountInk } from "./ink";
import { GLASS, PRIVATE, TOUCH } from "./options";
import { startSurroundings } from "./surroundings";

interface Brands {
  readonly userAgentData?: { readonly brands: readonly { brand: string }[] };
}

/** Only Chromium runs an SVG filter on what lies behind an element. */
const refracts = () =>
  (navigator as Navigator & Brands).userAgentData?.brands.some(
    ({ brand }) => brand === "Chromium",
  ) === true;

function start(): () => void {
  const page = document.documentElement;
  const lensed = refracts();
  /** First, so that glass is marked before the engine fits it. */
  const stops = lensed ? [startBudget(), mountInk()] : [];
  stops.push(mountGlass(GLASS), mountTouch(TOUCH), startSurroundings());
  page.toggleAttribute("data-ui-lens", lensed);
  return () => {
    for (const stop of stops) stop();
    page.removeAttribute("data-ui-lens");
    const left = document.querySelectorAll<HTMLElement>(
      `[style*="${PRIVATE}"]`,
    );
    for (const { style } of left)
      for (const name of Array.from(style))
        if (name.startsWith(PRIVATE)) style.removeProperty(name);
  };
}

let asked = 0;
let stop: (() => void) | null = null;

/** One engine for the page, for as long as anyone asks for it. */
export function mountLiquid(): () => void {
  asked += 1;
  stop ??= start();
  return () => {
    asked -= 1;
    if (asked > 0) return;
    stop?.();
    stop = null;
  };
}
