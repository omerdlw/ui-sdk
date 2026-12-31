import { FLOATING, isInside } from "./materials";

/** Glass that mirrors what stands around it. */
const MIRRORS = `${FLOATING}, .ui-glass-sheer`;
const INNER = "--_ui-glass-around";
const RIM = "--_ui-glass-around-rim";

/**
 * How near a colour has to be, and where up to there it is looked for. Small
 * glass sees less far, for its height: a capsule mirrors what stands next to it
 * in a row, and not what comes after that.
 */
const NEAR = 28;
const SIGHT = 0.5;
/** Close enough together that no gap between two controls falls between them. */
const STEPS = [3, 8, 13, 18, 26];
/** Measured on Apple's: a hairline of colour, and hardly any inside. */
const DOSE = { inner: 0.12, rim: 0.45 };
/** One look for every so many pixels of an edge, and no more than so many. */
const EVERY = 56;
const MOST = 6;
/** Greys mirror as nothing. */
const DULL = 0.22;
/** A page that keeps changing is looked at this often, in milliseconds. */
const PAUSE = 120;

type Rgb = readonly [red: number, green: number, blue: number];
type Side = "bottom" | "left" | "right" | "top";

interface Colour {
  readonly alpha: number;
  readonly rgb: Rgb;
}

interface Light {
  readonly rgb: Rgb;
  readonly side: Side;
  /** It reaches under the glass, which shows it there already. */
  readonly under: boolean;
  /** From 0 at the end of what can be seen to 1 at the glass. */
  readonly strength: number;
  /** Along the edge, in pixels. */
  readonly middle: number;
  readonly length: number;
}

const read = new Map<string, Colour>();
let pen: OffscreenCanvasRenderingContext2D | null = null;

/** Any colour CSS knows, as the screen shows it. */
function colourOf(value: string): Colour {
  const known = read.get(value);
  if (known) return known;
  pen ??= new OffscreenCanvas(1, 1).getContext("2d", {
    willReadFrequently: true,
  });
  let colour: Colour = { alpha: 0, rgb: [0, 0, 0] };
  if (pen) {
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = "transparent";
    pen.fillStyle = value;
    pen.fillRect(0, 0, 1, 1);
    const [red = 0, green = 0, blue = 0, alpha = 0] = pen.getImageData(
      0,
      0,
      1,
      1,
    ).data;
    colour = { alpha: alpha / 255, rgb: [red, green, blue] };
  }
  read.set(value, colour);
  return colour;
}

const isVivid = ([red, green, blue]: Rgb) =>
  (Math.max(red, green, blue) - Math.min(red, green, blue)) / 255 > DULL;

/** What gives `glass` its colour at a point beside it, if anything does. */
function sourceAt(glass: Element, x: number, y: number): Element | null {
  let element = document.elementFromPoint(x, y);
  for (; element; element = element.parentElement) {
    /** It stands on this one, so its colour is behind the glass already. */
    if (element.contains(glass)) return null;
    const { alpha, rgb } = colourOf(getComputedStyle(element).backgroundColor);
    if (alpha < 0.5) continue;
    return isVivid(rgb) ? element : null;
  }
  return null;
}

/** The colours that stand beside `glass`, each with the part of the edge it faces. */
function lightsOn(glass: Element, box: DOMRect): readonly Light[] {
  const found = new Map<string, Light>();
  const sources: Element[] = [];
  const near = Math.min(NEAR, box.height * SIGHT);
  const look = (side: Side, along: number) => {
    const across = side === "left" || side === "right";
    for (const step of STEPS) {
      if (step > near) return;
      const far = side === "left" || side === "top" ? -step : step;
      const from = box[side];
      const x = across ? from + far : along;
      const y = across ? along : from + far;
      const source = sourceAt(glass, x, y);
      if (!source) continue;
      if (!sources.includes(source)) sources.push(source);
      const key = `${side}${String(sources.indexOf(source))}`;
      if (found.has(key)) return;
      const { alpha, rgb } = colourOf(getComputedStyle(source).backgroundColor);
      const other = source.getBoundingClientRect();
      const gap = {
        bottom: other.top - box.bottom,
        left: box.left - other.right,
        right: other.left - box.right,
        top: box.top - other.bottom,
      }[side];
      const [start, end] = across
        ? [Math.max(box.top, other.top), Math.min(box.bottom, other.bottom)]
        : [Math.max(box.left, other.left), Math.min(box.right, other.right)];
      found.set(key, {
        length: Math.max(end - start, 8),
        middle: (start + end) / 2 - (across ? box.top : box.left),
        rgb,
        side,
        under: gap < 0,
        strength: alpha * Math.min(Math.max(1 - gap / near, 0), 1) ** 0.6,
      });
      return;
    }
  };
  const along = (start: number, size: number, side: Side) => {
    const count = Math.min(Math.max(Math.round(size / EVERY), 1), MOST);
    for (let index = 0; index < count; index++)
      look(side, start + (size * (index + 0.5)) / count);
  };
  along(box.top, box.height, "left");
  along(box.top, box.height, "right");
  along(box.left, box.width, "top");
  along(box.left, box.width, "bottom");
  return Array.from(found.values());
}

const px = (value: number) => `${value.toFixed(1)}px`;

/** A light at the edge of the glass, which reaches `depth` into it. */
function glow(light: Light, box: DOMRect, depth: number, alpha: number) {
  const { length, middle, rgb, side, strength } = light;
  const across = side === "left" || side === "right";
  const spread = length * 0.62 + depth * 0.4;
  const size = across
    ? `${px(depth)} ${px(spread)}`
    : `${px(spread)} ${px(depth)}`;
  const at = {
    bottom: `${px(middle)} ${px(box.height)}`,
    left: `0px ${px(middle)}`,
    right: `${px(box.width)} ${px(middle)}`,
    top: `${px(middle)} 0px`,
  }[side];
  const ink = (share: number) =>
    `rgb(${rgb.join(" ")} / ${(alpha * strength * share).toFixed(3)})`;
  /** Falls off as light does, fast at first and with a long end. */
  return `radial-gradient(${size} at ${at}, ${ink(1)}, ${ink(0.42)} 34%, ${ink(0.12)} 68%, transparent)`;
}

const layers = (lights: readonly string[]) => lights.join(", ") || "none";

/**
 * Glass sees the colours that stand beside it, and carries them on its edge. A
 * filter cannot: it is given only what lies behind the element, and of that
 * only what was painted before. So the page is looked at instead, from every
 * piece of glass outwards, when something may have changed.
 */
export function startSurroundings(): () => void {
  const lit = new Set<HTMLElement>();
  let timer = 0;

  const update = () => {
    timer = 0;
    const seen: { element: HTMLElement; inner: string; rim: string }[] = [];
    for (const element of document.querySelectorAll<HTMLElement>(MIRRORS)) {
      if (isInside(element)) continue;
      const box = element.getBoundingClientRect();
      const { height, width, x, y } = box;
      if (width === 0 || height === 0) continue;
      const middle = document.elementFromPoint(x + width / 2, y + height / 2);
      /** Out of sight, or under something: it stays as it was. */
      if (!middle || !element.contains(middle)) continue;
      const own = colourOf(getComputedStyle(element).backgroundColor);
      const coloured = own.alpha > 0.5 && isVivid(own.rgb);
      const lights = coloured ? [] : lightsOn(element, box);
      const depth = Math.min(Math.max(height * 0.9, 24), 64);
      const deep = (side: Side) =>
        side === "left" || side === "right"
          ? Math.min(depth, width * 0.4)
          : Math.min(depth * 0.6, height * 0.5);
      seen.push({
        element,
        inner: layers(
          lights
            .filter(({ under }) => !under)
            .map((light) => glow(light, box, deep(light.side), DOSE.inner)),
        ),
        rim: layers(
          lights.map((light) =>
            glow(light, box, deep(light.side) * 1.5, DOSE.rim),
          ),
        ),
      });
    }
    for (const { element, inner, rim } of seen) {
      if (rim === "none") {
        if (!lit.delete(element)) continue;
        element.style.removeProperty(INNER);
        element.style.removeProperty(RIM);
        continue;
      }
      lit.add(element);
      element.style.setProperty(INNER, inner);
      element.style.setProperty(RIM, rim);
    }
    for (const element of lit) if (!element.isConnected) lit.delete(element);
  };
  const soon = () => {
    if (timer === 0) timer = window.setTimeout(update, PAUSE);
  };

  const page = new MutationObserver(soon);
  /** Not `style`: glass itself writes there on every frame. */
  page.observe(document.documentElement, {
    attributeFilter: [
      "class",
      "data-checked",
      "data-current",
      "data-selected",
      "disabled",
      "open",
    ],
    attributes: true,
    childList: true,
    subtree: true,
  });
  const sizes = new ResizeObserver(soon);
  sizes.observe(document.body);
  const listening = new AbortController();
  const { signal } = listening;
  window.addEventListener("scroll", soon, {
    capture: true,
    passive: true,
    signal,
  });
  window.addEventListener("resize", soon, { signal });
  window.addEventListener("transitionend", soon, { capture: true, signal });
  soon();

  return () => {
    window.clearTimeout(timer);
    page.disconnect();
    sizes.disconnect();
    listening.abort();
  };
}
