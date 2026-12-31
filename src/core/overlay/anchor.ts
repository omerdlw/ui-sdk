export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Edges {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export type Side = "bottom" | "left" | "right" | "top";

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Placement {
  /** A point to stand at, in place of the anchor's box; a pointer, say. */
  readonly at?: Point;
  /** Where it goes when there is room; else to the opposite side. */
  readonly side?: Side;
  readonly align?: "center" | "end" | "start";
  /** The height it may grow to, so that it need not change sides later. */
  readonly least?: number;
}

export interface Spot {
  readonly side: Side;
  readonly left: number;
  readonly top: number;
  /** The height it may take there. */
  readonly room: number;
}

const GAP = 6;
const MARGIN = 8;

const OPPOSITE = {
  bottom: "top",
  left: "right",
  right: "left",
  top: "bottom",
} as const satisfies Record<Side, Side>;

const within = (at: number, size: number, view: number) =>
  Math.max(Math.min(at, view - size - MARGIN), MARGIN);

const middle = (low: number, high: number, size: number) =>
  (low + high - size) / 2;

/** Beside the anchor, on the side asked for if it fits; never off the screen. */
export function spotFor(
  anchor: Edges,
  floating: Size,
  view: Size,
  rightToLeft: boolean,
  { align = "start", at, least = 0, side: asked = "bottom" }: Placement = {},
): Spot {
  /** A pointer is stood at; only a box is kept clear of. */
  const gap = at ? 0 : GAP;
  const space = {
    bottom: view.height - anchor.bottom - gap - MARGIN,
    left: anchor.left - gap - MARGIN,
    right: view.width - anchor.right - gap - MARGIN,
    top: anchor.top - gap - MARGIN,
  };
  const upright = asked === "bottom" || asked === "top";
  const needed = upright ? Math.max(floating.height, least) : floating.width;
  const other = OPPOSITE[asked];
  const stays = needed <= space[asked] || space[asked] >= space[other];
  const side = stays ? asked : other;

  if (!upright) {
    const beside =
      side === "right"
        ? anchor.right + gap
        : anchor.left - gap - floating.width;
    const level = {
      center: middle(anchor.top, anchor.bottom, floating.height),
      end: anchor.bottom - floating.height,
      start: anchor.top,
    }[align];
    return {
      left: within(beside, floating.width, view.width),
      room: view.height - 2 * MARGIN,
      side,
      top: within(level, floating.height, view.height),
    };
  }

  const room = Math.max(space[side], 0);
  const height = Math.min(floating.height, room);
  const atRight = rightToLeft ? align === "start" : align === "end";
  const across =
    align === "center"
      ? middle(anchor.left, anchor.right, floating.width)
      : atRight
        ? anchor.right - floating.width
        : anchor.left;
  return {
    left: within(across, floating.width, view.width),
    room,
    side,
    top: side === "bottom" ? anchor.bottom + gap : anchor.top - gap - height,
  };
}

/** Gives the height it would like to have. */
export function layBeside(
  node: HTMLElement,
  anchor: HTMLElement,
  placement: Placement,
): number {
  const { style } = node;
  const { at } = placement;
  const edges = at
    ? { bottom: at.y, left: at.x, right: at.x, top: at.y }
    : anchor.getBoundingClientRect();
  const height = window.innerHeight;
  style.position = "fixed";
  style.inset = "auto";
  style.margin = "0";
  style.setProperty("--ui-anchor-width", `${edges.right - edges.left}px`);
  style.setProperty("--ui-room", `${height}px`);
  const size = { height: node.offsetHeight, width: node.offsetWidth };
  const spot = spotFor(
    edges,
    size,
    { height, width: document.documentElement.clientWidth },
    getComputedStyle(anchor).direction === "rtl",
    placement,
  );
  style.setProperty("--ui-room", `${spot.room}px`);
  style.left = `${spot.left}px`;
  style.top = `${spot.top}px`;
  node.dataset.side = spot.side;
  return size.height;
}
