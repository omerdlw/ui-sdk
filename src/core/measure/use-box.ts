import {
  type RefObject,
  useEffectEvent,
  useLayoutEffect,
  useState,
} from "react";

import { type Box, boxOf } from "./box";

export interface Measured {
  /** False until the page has been measured once; always false on the server. */
  readonly ready: boolean;
  /** The box, and which child it belongs to. */
  readonly box: (Box & { readonly at: string }) | null;
}

const SIDES = ["x", "y", "width", "height"] as const;

const same = (a: Measured["box"], b: Measured["box"], slack: number) =>
  a?.at === b?.at &&
  (!a || !b || SIDES.every((side) => Math.abs(a[side] - b[side]) <= slack));

const childrenOf = (element: HTMLElement) =>
  Array.from(element.querySelectorAll<HTMLElement>("[data-value]"));

/** Follows the child whose `data-value` is `at`, through every resize. */
export function useBox(
  parent: RefObject<HTMLElement | null>,
  at: string | null,
  /** Changes when children are added, removed or reordered. */
  order: string,
): Measured {
  const [measured, setMeasured] = useState<Measured>({
    box: null,
    ready: false,
  });

  const measure = useEffectEvent((slack: number) => {
    const element = parent.current;
    if (!element) return;
    const child = childrenOf(element).find(
      ({ dataset }) => dataset.value === at,
    );
    const box = child && at !== null ? { at, ...boxOf(child, element) } : null;
    setMeasured((last) =>
      last.ready && same(last.box, box, slack) ? last : { box, ready: true },
    );
  });

  /**
   * At every render, not only when a size changes: a new look can move a child
   * without resizing it, which no observer tells. Fractions are left out, since
   * a track that scrolls or grows gives other ones each time.
   */
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useLayoutEffect(() => measure(1));

  useLayoutEffect(() => {
    const element = parent.current;
    if (!element) return;
    const sizes = new ResizeObserver(() => measure(0));
    for (const watched of [element, ...childrenOf(element)])
      sizes.observe(watched);
    return () => sizes.disconnect();
  }, [at, order, parent]);

  return measured;
}
