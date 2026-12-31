export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The width without transforms, to a fraction of a pixel where the page has it. */
function widthOf(element: HTMLElement): number {
  const exact = Number.parseFloat(getComputedStyle(element).width);
  const rounded = element.offsetWidth;
  return Math.abs(exact - rounded) < 1 ? exact : rounded;
}

/**
 * Where an element sits in its positioned parent. Its own scale changes
 * nothing, since its middle stays put; neither does a scale around the parent.
 */
export function boxOf(element: HTMLElement, parent: HTMLElement): Box {
  const inner = element.getBoundingClientRect();
  const outer = parent.getBoundingClientRect();
  const zoom = outer.width / widthOf(parent) || 1;
  const width = widthOf(element);
  const middle = (inner.left + inner.width / 2 - outer.left) / zoom;
  return {
    x: middle - parent.clientLeft + parent.scrollLeft - width / 2,
    y: element.offsetTop,
    width,
    height: element.offsetHeight,
  };
}

export const centreOf = ({ width, x }: Pick<Box, "x" | "width">): number =>
  x + width / 2;

/** The box whose middle is closest to a point along x. */
export function nearest<B extends Box>(
  boxes: readonly B[],
  x: number,
): B | undefined {
  const distance = (box: B) => Math.abs(centreOf(box) - x);
  return boxes.reduce<B | undefined>(
    (best, box) => (best && distance(best) <= distance(box) ? best : box),
    undefined,
  );
}
