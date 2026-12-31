import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";

export type PanelSide = "bottom" | "left" | "right" | "top";

const claims = {
  bottom: new Map<object, number>(),
  left: new Map<object, number>(),
  right: new Map<object, number>(),
  top: new Map<object, number>(),
};

/** The largest at a side, so the page holds still while one replaces another. */
function claim(side: PanelSide, owner: object, size: number): void {
  if (size > 0) claims[side].set(owner, size);
  else claims[side].delete(owner);
  const most = Math.max(0, ...claims[side].values());
  const { style } = document.documentElement;
  if (most > 0) style.setProperty(`--ui-panel-${side}`, `${most}px`);
  else style.removeProperty(`--ui-panel-${side}`);
}

/**
 * Says on the document how much of the window the panel takes, for a page that
 * makes way. One that covers the window takes nothing: there is no way to make.
 * Returns what follows the panel on its way, 0 in and 1 out of sight.
 */
export function useRoom(
  side: PanelSide,
  panel: RefObject<HTMLElement | null>,
  shown: boolean,
): (away: number) => void {
  const away = useRef(1);
  const take = useCallback(() => {
    const node = panel.current;
    if (!node) return;
    const upright = side === "left" || side === "right";
    const size = upright ? node.offsetWidth : node.offsetHeight;
    const { clientHeight, clientWidth } = document.documentElement;
    const covers = size >= (upright ? clientWidth : clientHeight);
    claim(
      side,
      panel,
      covers ? 0 : Math.round(size * (1 - away.current) * 100) / 100,
    );
  }, [panel, side]);

  useLayoutEffect(() => {
    const node = panel.current;
    if (!shown || !node) return;
    take();
    const sizes = new ResizeObserver(take);
    sizes.observe(node);
    window.addEventListener("resize", take);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", take);
      claim(side, panel, 0);
    };
  }, [panel, shown, side, take]);

  return useCallback(
    (at: number) => {
      away.current = at;
      take();
    },
    [take],
  );
}
