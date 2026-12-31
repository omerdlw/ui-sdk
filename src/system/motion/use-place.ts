import { type MotionValue, value } from "@omerdlw/motion/values";
import {
  type CSSProperties,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { Box } from "../../core";
import type { Moment } from "./language";
import { AT_REST, type Clock, transitionOf } from "./resolve";

/** Leads a part along x by its middle, within the ends of a track. */
export interface Guide {
  readonly middle: MotionValue<number>;
  readonly start: number;
  readonly end: number;
}

/** A box a part is laid over, inside its positioned parent. */
export interface Place extends Box {
  /** Names the place. The same place in another box is a resize, not a move. */
  readonly at: string;
  /** Leads the part without a render per step; its size still takes its time. */
  readonly follows?: Guide;
}

export interface PlaceOptions {
  readonly place: Place | undefined;
  readonly move: Moment | undefined;
  readonly clock: Clock;
}

export interface PlaceBinding {
  readonly moving: boolean;
  readonly ref: RefCallback<HTMLElement>;
  readonly style: CSSProperties | undefined;
}

type Side = keyof Box;

const SIDES: readonly Side[] = ["x", "y", "width", "height"];
const ARRIVED = 1;

/** Uses `left` and `top`: `translate` belongs to the pose of the same part. */
const laid = (box: Box) => ({
  height: `${box.height}px`,
  left: `${box.x}px`,
  top: `${box.y}px`,
  width: `${box.width}px`,
});

const valuesOf = (place: Place | undefined) =>
  Object.fromEntries(
    SIDES.map((side) => [side, value(place?.[side] ?? 0)]),
  ) as Record<Side, MotionValue<number>>;

export function usePlace({ clock, move, place }: PlaceOptions): PlaceBinding {
  const element = useRef<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => {
    element.current = node;
  }, []);
  const [moving, setMoving] = useState(false);
  const [values] = useState(() => valuesOf(place));
  const [style] = useState(
    () =>
      place && {
        bottom: "auto",
        position: "absolute" as const,
        right: "auto",
        ...laid(place),
      },
  );

  const last = useRef(place);
  const travelling = useRef(false);

  useLayoutEffect(() => {
    const write = () => {
      const now = {
        height: values.height.get(),
        width: values.width.get(),
        x: values.x.get(),
        y: values.y.get(),
      };
      if (element.current) Object.assign(element.current.style, laid(now));
      const to = last.current;
      if (!travelling.current || !to) return;
      if (SIDES.some((side) => Math.abs(now[side] - to[side]) >= ARRIVED))
        return;
      travelling.current = false;
      setMoving(false);
    };
    const stops = SIDES.map((side) => values[side].on(write));
    return () => {
      for (const stop of stops) stop();
    };
  }, [values]);

  const latest = useRef({ clock, move });
  useLayoutEffect(() => {
    latest.current = { clock, move };
  });

  useLayoutEffect(() => {
    const { clock, move } = latest.current;
    const from = last.current;
    if (!place || !from || place === from) return;
    last.current = place;

    const released = from.follows !== undefined && !place.follows;
    const travels =
      travelling.current ||
      released ||
      place.follows !== undefined ||
      place.at !== from.at;

    const sprung =
      travels && clock.mode === "full"
        ? SIDES.filter((side) => !(place.follows && side === "x"))
        : [];
    for (const side of SIDES) {
      if (sprung.includes(side)) continue;
      values[side].stop();
      if (!(place.follows && side === "x")) values[side].set(place[side]);
    }

    const distant =
      !place.follows &&
      SIDES.some(
        (side) => Math.abs(values[side].get() - place[side]) >= ARRIVED,
      );
    travelling.current = distant;
    setMoving(distant);
    for (const side of sprung)
      values[side].animate(place[side], {
        ...transitionOf(move ?? {}, clock, side),
        ...(!released && !values[side].isAnimating() && AT_REST),
      });

    if (!place.follows) return;
    const { end, middle, start } = place.follows;
    const follow = () => {
      const width = values.width.get();
      const x = Math.min(middle.get() - width / 2, end - width);
      values.x.set(Math.max(x, start));
    };
    follow();
    const stops = [middle, values.width].map((on) => on.on(follow));
    return () => {
      for (const stop of stops) stop();
    };
  }, [place, values]);

  return { moving, ref, style };
}
