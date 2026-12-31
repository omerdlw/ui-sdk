import { type RefObject, useLayoutEffect, useRef } from "react";

import type { Measured } from "../measure";

/** Keeps the choice in the middle of a long track, with neighbours in sight. */
export function useReveal(
  track: RefObject<HTMLElement | null>,
  box: Measured["box"],
  smooth: boolean,
): void {
  const last = useRef<string | null>(null);

  useLayoutEffect(() => {
    const list = track.current;
    if (!list || !box) return;
    const moved = last.current !== null && last.current !== box.at;
    last.current = box.at;
    list.scrollTo({
      behavior: moved && smooth ? "smooth" : "instant",
      left: box.x - (list.clientWidth - box.width) / 2,
    });
  }, [box, smooth, track]);
}
