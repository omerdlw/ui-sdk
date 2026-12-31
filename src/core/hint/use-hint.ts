import {
  type FocusEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { isKeyboardFocus, watchModality } from "../focus";
import { endTurn, isWarm, takeTurn } from "./turns";

export interface HintOptions {
  /** Milliseconds the pointer rests before it opens. */
  readonly delay: number;
  readonly disabled: boolean;
}

interface Region {
  onPointerEnter: (event: PointerEvent) => void;
  onPointerLeave: (event: PointerEvent) => void;
}

export interface Hint {
  readonly open: boolean;
  readonly popup: Region;
  readonly trigger: Region & {
    onBlur: () => void;
    onFocus: (event: FocusEvent) => void;
    onPointerDown: () => void;
  };
}

/** Time to cross the gap between the trigger and its hint. */
const GRACE = 120;

/** Opens after a rest of the pointer, or at once for the keyboard. */
export function useHint({ delay, disabled }: HintOptions): Hint {
  const [open, setOpen] = useState(false);
  const timer = useRef(0);
  const shown = open && !disabled;

  const after = (wait: number, next: boolean) => {
    window.clearTimeout(timer.current);
    if (wait === 0) setOpen(next);
    else timer.current = window.setTimeout(() => setOpen(next), wait);
  };

  useEffect(() => {
    watchModality();
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (!shown) return;
    const close = () => {
      window.clearTimeout(timer.current);
      setOpen(false);
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") close();
    };
    takeTurn(close);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      endTurn(close, performance.now());
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [shown]);

  const leave = () => after(GRACE, false);
  return {
    open: shown,
    popup: {
      onPointerEnter: () => {
        if (shown) after(0, true);
      },
      onPointerLeave: leave,
    },
    trigger: {
      onBlur: () => after(0, false),
      onFocus: ({ currentTarget }) => {
        if (isKeyboardFocus(currentTarget)) after(0, true);
      },
      onPointerDown: () => after(0, false),
      onPointerEnter: ({ pointerType }) => {
        if (pointerType === "touch") return;
        after(shown || isWarm(performance.now()) ? 0 : delay, true);
      },
      onPointerLeave: leave,
    },
  };
}
