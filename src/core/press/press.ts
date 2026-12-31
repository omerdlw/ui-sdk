export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Bounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export const contains = (bounds: Bounds, { x, y }: Point): boolean =>
  x >= bounds.left &&
  x <= bounds.right &&
  y >= bounds.top &&
  y <= bounds.bottom;

export const pressesByKey = (key: string, isLink: boolean): boolean =>
  key === "Enter" || (key === " " && !isLink);
