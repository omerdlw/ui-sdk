import { useRef } from "react";

import { type Offset, useDrag } from "../../core";
import type { Level } from "../../system";

export type Side = "bottom" | "left" | "right" | "top";

export interface PullOptions {
  readonly side: Side;
  /** What it is held by, besides a grip. */
  readonly header: string;
  readonly disabled: boolean;
  readonly level: Level;
  readonly onPull: (pulling: boolean) => void;
  readonly onAway: () => void;
}

/** Share of its size after which it does not come back. */
const FAR = 0.4;
/** Pixels per second that throw it away from anywhere. */
const FAST = 500;

const GRIP = "[data-pull]";
const HOLDS_ITSELF = "input, textarea, select, [contenteditable]";

const along = (side: Side, { x, y }: Offset) =>
  ({ bottom: y, left: -x, right: x, top: -y })[side];

/** Lets the panel be pulled back to the edge it came from. */
export function usePull<Panel extends HTMLElement = HTMLDivElement>({
  disabled,
  header,
  level,
  onAway,
  onPull,
  side,
}: PullOptions) {
  const panel = useRef<Panel>(null);
  const trip = useRef({ from: 0, size: 1 });
  const sideways = side === "left" || side === "right";

  const drag = useDrag({
    canHold: (target, pointerType) => {
      if (disabled || target.closest(HOLDS_ITSELF)) return false;
      if (sideways && pointerType === "touch") return true;
      return target.closest(`${GRIP}, ${header}`) !== null;
    },
    onStart: () => {
      const node = panel.current;
      if (!node) return;
      const size = sideways ? node.offsetWidth : node.offsetHeight;
      trip.current = { from: level.now(), size };
      onPull(true);
    },
    onMove: (offset) => {
      const at = along(side, offset);
      const { from, size } = trip.current;
      level.lead(Math.min(Math.max(from + at / size, 0), 1));
    },
    onEnd: (outcome, speed) => {
      onPull(false);
      const pace = along(side, speed);
      const away = pace > FAST || (level.now() > FAR && pace > -FAST);
      level.release(pace / trip.current.size);
      if (outcome === "dropped" && away) onAway();
    },
  });

  return { panel, props: drag.props };
}
