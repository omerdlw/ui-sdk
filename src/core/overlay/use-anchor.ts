import { type RefObject, useLayoutEffect } from "react";

import { layBeside, type Placement } from "./anchor";

/**
 * Keeps a top layer element beside its anchor while `active`. Its look can use
 * `--ui-room`, `--ui-anchor-width` and `data-side`.
 */
export function useAnchor(
  active: boolean,
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  { align, at, least, side }: Placement = {},
): void {
  useLayoutEffect(() => {
    const from = anchor.current;
    const node = floating.current;
    if (!active || !from || !node) return;

    /** With `least` it stays on a side that had room for its tallest so far. */
    let tallest = least;
    const update = () => {
      const placement = { align, at, least: tallest, side };
      const height = layBeside(node, from, placement);
      if (tallest !== undefined) tallest = Math.max(tallest, height);
    };
    const onScroll = ({ target }: Event) => {
      if (!(target instanceof Node && node.contains(target))) update();
    };

    update();
    const sizes = new ResizeObserver(update);
    sizes.observe(from);
    sizes.observe(node);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [active, align, anchor, at, floating, least, side]);
}
