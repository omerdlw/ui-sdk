import { useRef, useState } from "react";

import { useDrag } from "../../core";
import type { Level } from "../../system";

interface SwipeOptions {
  readonly level: Level;
  /** Given the side it went to: -1 or 1. */
  readonly onAway: (side: number) => void;
}

/** Share of its width after which it does not come back. */
const FAR = 0.35;
/** Pixels per second that throw it away from anywhere. */
const FAST = 500;

/** Lets a toast be thrown out to either side. */
export function useSwipe({ level, onAway }: SwipeOptions) {
  const panel = useRef<HTMLDivElement>(null);
  const width = useRef(1);
  const [dragging, setDragging] = useState(false);

  const drag = useDrag({
    canHold: (target) => target.closest("a, button") === null,
    begins: ({ x, y }) => Math.abs(x) > 4 && Math.abs(x) > Math.abs(y),
    onStart: () => {
      width.current = panel.current?.offsetWidth ?? 1;
      setDragging(true);
    },
    onMove: ({ x }) => level.lead(x / width.current),
    onEnd: (outcome, { x: speed }) => {
      setDragging(false);
      const at = level.now();
      const pace = speed * Math.sign(at);
      const away = pace > FAST || (Math.abs(at) > FAR && pace > -FAST);
      level.release(speed / width.current);
      if (outcome === "dropped" && away) onAway(Math.sign(at));
    },
  });

  return { dragging, panel, props: drag.props };
}
