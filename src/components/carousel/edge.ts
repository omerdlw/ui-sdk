export interface Frame {
  /** The part of the slides' height that has the corners. */
  readonly top: number;
  readonly bottom: number;
  readonly radius: number;
}

interface Opening {
  readonly width: number;
  readonly height: number;
  /** Kept free on both sides. */
  readonly inset: number;
}

/** Cuts a track off at its sides with the corners of the slides themselves. */
export function openingOf(
  { height, inset, width }: Opening,
  { bottom, radius, top }: Frame,
): string {
  const left = inset;
  const right = width - inset;
  const r = Math.min(radius, (bottom - top) / 2, (right - left) / 2);
  const arc = (x: number, y: number) => `A${r} ${r} 0 0 1 ${x} ${y}`;
  return `path("${[
    `M${left} 0H${right}V${top}H${right - r}`,
    arc(right, top + r),
    `V${bottom - r}`,
    arc(right - r, bottom),
    `H${right}V${height}H${left}V${bottom}H${left + r}`,
    arc(left, bottom - r),
    `V${top + r}`,
    arc(left + r, top),
    `H${left}Z`,
  ].join("")}")`;
}

const radiusOf = (element: Element, { height, width }: DOMRect): number => {
  const { borderTopLeftRadius: corner } = getComputedStyle(element);
  const value = Number.parseFloat(corner) || 0;
  const limit = Math.min(width, height) / 2;
  return Math.min(corner.endsWith("%") ? (value / 100) * width : value, limit);
};

/** The outermost thing in a slide that is as wide as the slide and has corners. */
export function frameOf(slide: HTMLElement): Frame {
  const outer = slide.getBoundingClientRect();
  const zoom = outer.height / slide.offsetHeight || 1;
  let level: Element[] = [slide];
  while (level.length > 0) {
    for (const element of level) {
      const box = element.getBoundingClientRect();
      if (Math.abs(box.width - outer.width) > 2 || box.height === 0) continue;
      const radius = radiusOf(element, box) / zoom;
      if (radius === 0) continue;
      const top = slide.offsetTop + (box.top - outer.top) / zoom;
      return { bottom: top + box.height / zoom, radius, top };
    }
    level = level.flatMap((element) => Array.from(element.children));
  }
  return {
    bottom: slide.offsetTop + slide.offsetHeight,
    radius: 0,
    top: slide.offsetTop,
  };
}
