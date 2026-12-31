import { type MouseEvent, type PointerEvent, useRef, useState } from "react";

import { claim, isDrag } from "../drag";

export interface ScrubOptions {
  readonly disabled: boolean;
  /** Points are along x, in the window. */
  readonly onStart: (x: number) => void;
  readonly onMove: (x: number) => void;
  readonly onEnd: (outcome: "cancelled" | "dropped") => void;
}

export interface Scrub {
  readonly held: boolean;
  readonly props: {
    onLostPointerCapture: (event: PointerEvent) => void;
    onMouseDown: (event: MouseEvent) => void;
    onPointerCancel: (event: PointerEvent) => void;
    onPointerDown: (event: PointerEvent) => void;
    onPointerMove: (event: PointerEvent) => void;
    onPointerUp: (event: PointerEvent) => void;
  };
}

interface Hold {
  readonly pointer: number;
  readonly x: number;
  readonly y: number;
  begun: boolean;
}

/**
 * Follows the pointer along a track from the moment it goes down. A finger may
 * be about to scroll the page, so it counts once it moves sideways or taps.
 * The track needs `touch-action: pan-y`.
 */
export function useScrub({
  disabled,
  onEnd,
  onMove,
  onStart,
}: ScrubOptions): Scrub {
  const [held, setHeld] = useState(false);
  const hold = useRef<Hold | null>(null);

  const begin = (now: Hold, x: number) => {
    now.begun = true;
    setHeld(true);
    onStart(x);
  };
  const finish = (event: PointerEvent, outcome: "cancelled" | "dropped") => {
    const now = hold.current;
    if (now?.pointer !== event.pointerId) return;
    hold.current = null;
    if (!now.begun && outcome === "cancelled") return;
    if (!now.begun) begin(now, event.clientX);
    setHeld(false);
    onEnd(outcome);
  };

  return {
    held,
    props: {
      /** The browser would take focus away from the control inside. */
      onMouseDown: (event) => event.preventDefault(),
      onPointerDown: (event) => {
        const { clientX: x, clientY: y, pointerId: pointer } = event;
        if (disabled || event.button !== 0 || !event.isPrimary) return;
        if (!claim(event)) return;
        const now = { begun: false, pointer, x, y };
        hold.current = now;
        event.currentTarget.setPointerCapture(pointer);
        if (event.pointerType !== "touch") begin(now, x);
      },
      onPointerMove: (event) => {
        const now = hold.current;
        const { clientX: x, clientY: y } = event;
        if (now?.pointer !== event.pointerId) return;
        if (now.begun) onMove(x);
        else if (isDrag({ x: x - now.x, y: y - now.y })) begin(now, x);
      },
      onPointerUp: (event) => finish(event, "dropped"),
      onPointerCancel: (event) => finish(event, "cancelled"),
      onLostPointerCapture: (event) => finish(event, "cancelled"),
    },
  };
}
