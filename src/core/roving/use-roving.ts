import { type KeyboardEvent, type RefCallback, useRef } from "react";

import { stepFrom, stepOf, tabStopOf } from "./roving";

export interface RovingOptions {
  readonly enabled: readonly boolean[];
  /** The item Tab lands on; -1 for the first open one. */
  readonly current: number;
  /** Runs after an arrow, Home or End moved focus. */
  readonly onMove: (index: number) => void;
}

export interface RovingProps {
  readonly onKeyDown: (event: KeyboardEvent) => void;
  readonly ref: RefCallback<HTMLElement>;
  readonly tabIndex: 0 | -1;
}

/** Makes a group one Tab stop whose items are reached with the arrow keys. */
export function useRoving({
  current,
  enabled,
  onMove,
}: RovingOptions): (index: number) => RovingProps {
  const items = useRef(new Map<number, HTMLElement>());
  const tabStop = tabStopOf(current, enabled);

  return (index) => ({
    onKeyDown: (event) => {
      if (event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const { direction } = getComputedStyle(event.currentTarget);
      const step = stepOf(event.key, direction === "rtl");
      if (!step) return;
      event.preventDefault();
      const next = stepFrom(index, step, enabled);
      if (next < 0 || next === index) return;
      items.current.get(next)?.focus();
      onMove(next);
    },
    ref: (node) => {
      if (!node) return;
      const known = items.current;
      known.set(index, node);
      return () => {
        if (known.get(index) === node) known.delete(index);
      };
    },
    tabIndex: index === tabStop ? 0 : -1,
  });
}
