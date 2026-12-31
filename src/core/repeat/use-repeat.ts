import { type PointerEvent, useEffect, useRef } from "react";

/** How long a button is held before it goes on by itself, and how fast then. */
const WAIT = 400;
const PACE = 60;

/**
 * Acts on a click, and again and again while the button is held. The click
 * that ends a hold does nothing more.
 */
export function useRepeat(act: () => void) {
  const latest = useRef(act);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const repeated = useRef(false);
  useEffect(() => {
    latest.current = act;
  });

  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);

  const goOn = () => {
    repeated.current = true;
    latest.current();
    timer.current = setTimeout(goOn, PACE);
  };

  return {
    onClick: () => {
      stop();
      if (!repeated.current) latest.current();
      repeated.current = false;
    },
    /** A long press on a touch screen would open a menu. */
    onContextMenu: (event: { preventDefault: () => void }) =>
      event.preventDefault(),
    onLostPointerCapture: stop,
    onPointerCancel: stop,
    onPointerDown: (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      stop();
      repeated.current = false;
      timer.current = setTimeout(goOn, WAIT);
    },
    onPointerUp: stop,
  };
}
