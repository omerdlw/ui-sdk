import { type RefObject, useLayoutEffect, useState } from "react";

/** Whether a track's `data-value` stops reach past it. True until it is measured. */
export function useScrolls(
  track: RefObject<HTMLElement | null>,
  /** Changes when stops are added, removed or reordered. */
  order: string,
  enabled = true,
): boolean {
  const [scrolls, setScrolls] = useState(true);

  useLayoutEffect(() => {
    const list = track.current;
    if (!list || !enabled) return;
    /** By the stops alone: whatever else swells past the track is no reason to scroll. */
    const stops = Array.from(
      list.querySelectorAll<HTMLElement>("[data-value]"),
    );
    const measure = () => {
      const starts = stops.map(({ offsetLeft }) => offsetLeft);
      const ends = stops.map(
        ({ offsetLeft, offsetWidth }) => offsetLeft + offsetWidth,
      );
      /** From edge to edge, so that the gaps between them count. */
      const wide = Math.max(...ends) - Math.min(...starts);
      const { paddingLeft, paddingRight } = getComputedStyle(list);
      const room =
        list.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      setScrolls(wide > room + 1);
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(list);
    for (const stop of stops) sizes.observe(stop);
    return () => sizes.disconnect();
  }, [enabled, order, track]);

  return scrolls;
}
