import { type PointerEvent, type RefObject, useRef, useState } from "react";

import { clamp, useScrub } from "../../core";

interface StarsOptions {
  readonly root: RefObject<HTMLElement | null>;
  readonly control: RefObject<HTMLInputElement | null>;
  readonly max: number;
  readonly step: number;
  readonly disabled: boolean;
  readonly given: number | null;
  readonly give: (value: number | null) => void;
}

interface Trip {
  readonly from: number;
  moved: boolean;
  at: number;
}

/** Shows what the pointer would give, and gives it once it lets go. */
export function useStars({
  control,
  disabled,
  give,
  given,
  max,
  root,
  step,
}: StarsOptions) {
  const trip = useRef<Trip | null>(null);
  const [over, setOver] = useState<number | null>(null);
  /** Just given or cleared: shown as it is until the pointer moves on. */
  const settled = useRef<number | null>(null);

  const valueAt = (x: number) => {
    const node = root.current;
    if (!node) return step;
    const { left, width } = node.getBoundingClientRect();
    const along = (x - left) / width;
    const part = getComputedStyle(node).direction === "rtl" ? 1 - along : along;
    return clamp(Math.ceil((part * max) / step) * step, step, max);
  };

  const scrub = useScrub({
    disabled,
    onStart: (x) => {
      const at = valueAt(x);
      trip.current = { at, from: at, moved: false };
      control.current?.focus({ preventScroll: true });
      setOver(at);
    },
    onMove: (x) => {
      const now = trip.current;
      if (!now) return;
      now.at = valueAt(x);
      now.moved ||= now.at !== now.from;
      setOver(now.at);
    },
    onEnd: (outcome) => {
      const now = trip.current;
      trip.current = null;
      setOver(null);
      if (!now || outcome === "cancelled") return;
      settled.current = now.at;
      give(!now.moved && now.at === given ? null : now.at);
    },
  });

  const props = {
    ...scrub.props,
    onPointerLeave: () => {
      settled.current = null;
      if (!trip.current) setOver(null);
    },
    onPointerMove: (event: PointerEvent) => {
      scrub.props.onPointerMove(event);
      if (disabled || trip.current || event.pointerType === "touch") return;
      const at = valueAt(event.clientX);
      if (at === settled.current) return;
      settled.current = null;
      setOver(at);
    },
  };

  return { held: scrub.held, over: disabled ? null : over, props };
}
