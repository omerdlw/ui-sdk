import {
  type KeyboardEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";

import type { PanelSide } from "./use-room";

export interface BesideOptions {
  readonly open: boolean;
  readonly side: PanelSide;
  readonly dismissible: boolean;
  readonly onClose: () => void;
  /** What gets focus first; the panel itself when left out. */
  readonly focus: RefObject<HTMLElement | null> | undefined;
}

interface Standing {
  readonly side: PanelSide;
  readonly latest: RefObject<BesideOptions>;
}

/** The panels that are open, the one opened last at the end. */
let standing: readonly Standing[] = [];

/**
 * How a panel behaves beside a page that goes on: one at a side, Escape for the
 * one in hand, and focus that goes in and comes back.
 */
export function useBeside(
  panel: RefObject<HTMLElement | null>,
  options: BesideOptions,
) {
  const { open, side } = options;
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });

  useLayoutEffect(() => {
    if (!open) return;
    const me: Standing = { latest, side };
    const there = standing.filter((other) => other.side === side);
    standing = [...standing, me];
    for (const other of there) other.latest.current.onClose();

    /** From outside every panel, Escape is for the one opened last. */
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.isComposing) return;
      if (standing.findLast((p) => p.latest.current.dismissible) !== me) return;
      event.preventDefault();
      latest.current.onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      standing = standing.filter((other) => other !== me);
    };
  }, [open, side]);

  /** One that is open from the start was not asked for, so focus stays. */
  const quiet = useRef(open);
  useLayoutEffect(() => {
    if (!open) {
      quiet.current = false;
      return;
    }
    const node = panel.current;
    if (!node || quiet.current) return;
    const from = document.activeElement as HTMLElement | null;
    (latest.current.focus?.current ?? node).focus({ preventScroll: true });
    return () => {
      const { activeElement, body } = document;
      if (activeElement === body || node.contains(activeElement))
        from?.focus({ preventScroll: true });
    };
  }, [open, panel]);

  return {
    onKeyDown: (event: KeyboardEvent) => {
      const { dismissible, onClose } = latest.current;
      if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
      if (event.defaultPrevented || !dismissible) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    },
  };
}
