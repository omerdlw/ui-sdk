import { type RefObject, useLayoutEffect } from "react";

import { frameOf, openingOf } from "./edge";

/** Rounds the sides of the track like the slides, so none looks cut. */
export function useEdge(
  track: RefObject<HTMLElement | null>,
  order: string,
): void {
  useLayoutEffect(() => {
    const list = track.current;
    const first = list?.firstElementChild as HTMLElement | null | undefined;
    if (!list || !first) return;

    const cut = () => {
      const { marginInlineStart } = getComputedStyle(list);
      const opening = openingOf(
        {
          height: list.offsetHeight,
          inset: Math.max(-Number.parseFloat(marginInlineStart) || 0, 0),
          width: list.offsetWidth,
        },
        frameOf(first),
      );
      list.style.setProperty("--ui-carousel-edge", opening);
    };
    cut();
    const sizes = new ResizeObserver(cut);
    for (const watched of [list, first]) sizes.observe(watched);
    return () => sizes.disconnect();
  }, [order, track]);
}
