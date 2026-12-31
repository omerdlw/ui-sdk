import { type MotionValue, value } from "@omerdlw/motion/values";
import { type RefObject, useEffect, useRef, useState } from "react";

import {
  type Box,
  boxOf,
  centreOf,
  type Drag,
  isDrag,
  nearest,
  type Offset,
  useDrag,
} from "../../core";
import type { Place } from "../motion";
import { useClock } from "../theme";

interface Stop extends Box {
  readonly at: string;
}

interface Trip {
  readonly list: HTMLElement;
  readonly stops: readonly Stop[];
  readonly middle: MotionValue<number>;
  readonly start: number;
  readonly end: number;
  /** Where the thumb's middle belongs before any move, as seen in the track. */
  readonly from: number;
  readonly half: number;
  /** Falls from 1 to 0 as a thumb pressed from elsewhere reaches the pointer. */
  apart: number;
  offset: number;
  over: Stop | null;
  frame: number;
}

export interface SlideOptions {
  readonly track: RefObject<HTMLElement | null>;
  readonly thumb: RefObject<HTMLElement | null>;
  readonly value: string | null;
  /** Lets a finger pick it up from the whole track too, as a mouse does. */
  readonly anywhere?: boolean;
  /** Brings it to the pointer at once. */
  readonly still?: boolean;
  readonly onDrop: (value: string) => void;
}

export interface Slide extends Drag {
  /** The stop the thumb would take now, and what leads it there. */
  readonly place: Place | null;
}

/** Share of the overshoot scrolled per millisecond, and its limit in pixels. */
const PULL = 0.012;
const FASTEST = 0.9;
/** The speed of a throw: pixels per second, or stops where they lie closer. */
const THROW = 250;
const THROW_STOPS = 5;
/** Share of the way to the next stop a throw needs; less is a slip. */
const PASSED = 0.25;
/** Milliseconds a thumb takes to reach a pointer that pressed elsewhere. */
const CATCH = 160;

const isUnder = (thumb: HTMLElement | null, { x }: Offset): boolean => {
  if (!thumb) return false;
  const { left, right } = thumb.getBoundingClientRect();
  return x >= left && x <= right;
};

function plan(list: HTMLElement, thumb: HTMLElement, pointer: Offset): Trip {
  const segments = Array.from(
    list.querySelectorAll<HTMLElement>("[data-value]"),
  );
  const all = segments.map((segment) => ({
    at: segment.dataset.value ?? "",
    ...boxOf(segment, list),
  }));
  const box = boxOf(thumb, list);
  const under = isUnder(thumb, pointer);
  const from = under
    ? centreOf(box) - list.scrollLeft
    : pointer.x - list.getBoundingClientRect().left - list.clientLeft;
  return {
    apart: under ? 0 : 1,
    end: Math.max(...all.map(({ width, x }) => x + width)),
    frame: 0,
    from,
    half: box.width / 2,
    list,
    middle: value(centreOf(box)),
    offset: 0,
    over: null,
    start: Math.min(...all.map(({ x }) => x)),
    stops: all.filter((_, index) => !segments[index]?.matches(":disabled")),
  };
}

const goalOf = ({ from, list, offset }: Trip) =>
  from + offset + list.scrollLeft;

/** Whether there is a stop to go to on the side of `x`. */
function hasRoom(list: HTMLElement, value: string | null, x: number): boolean {
  const stops = Array.from(list.querySelectorAll<HTMLElement>("[data-value]"));
  const from = stops.find(({ dataset }) => dataset.value === value);
  if (!from) return true;
  const start = centreOf(boxOf(from, list));
  return stops.some(
    (stop) =>
      !stop.matches(":disabled") &&
      (centreOf(boxOf(stop, list)) - start) * Math.sign(x) > 0,
  );
}

/** The stop nearest to where it was let go; a throw never leaves it at `value`. */
function landing(now: Trip, speed: number, value: string | null): Stop | null {
  const { over, stops } = now;
  if (over?.at !== value) return over;
  const way = Math.sign(speed);
  const start = centreOf(over);
  const ahead = stops
    .filter((stop) => (centreOf(stop) - start) * way > 0)
    .sort((a, b) => (centreOf(a) - centreOf(b)) * way)[0];
  if (!ahead) return over;
  const apart = Math.abs(centreOf(ahead) - start);
  const thrown = Math.abs(speed) > Math.min(THROW, apart * THROW_STOPS);
  const passed = (goalOf(now) - start) * way >= apart * PASSED;
  return thrown && passed ? ahead : over;
}

/** How far the thumb reaches past what the track shows; negative to the left. */
function overshoot({ from, half, list, offset }: Trip): number {
  const seen = from + offset;
  return Math.min(seen - half, 0) + Math.max(seen + half - list.clientWidth, 0);
}

/** Lets a thumb be picked up and dropped on another `data-value` of its track. */
export function useSlide({
  anywhere = false,
  onDrop,
  still = false,
  thumb,
  track,
  value,
}: SlideOptions): Slide {
  const [place, setPlace] = useState<Place | null>(null);
  const trip = useRef<Trip | null>(null);
  const clock = useClock(still);

  const lead = (now: Trip) => {
    const goal = goalOf(now);
    if (now.apart === 0) now.middle.set(goal);
    const over = nearest(now.stops, goal);
    if (!over || over === now.over) return;
    now.over = over;
    const { end, start } = now;
    setPlace({ ...over, follows: { end, middle: now.middle, start } });
  };

  /** Closes in on the pointer, and scrolls a long track under it. */
  const run = (now: Trip) => {
    const scrolls = now.list.scrollWidth > now.list.clientWidth;
    let before = performance.now();
    const step = (time: number) => {
      const elapsed = Math.min(Math.max(time - before, 0), 32);
      before = time;
      if (now.apart > 0) {
        const left = Math.max(now.apart - elapsed / CATCH, 0);
        const share = (left / now.apart) ** 2;
        const goal = goalOf(now);
        now.apart = left;
        now.middle.set(goal + (now.middle.get() - goal) * share);
      }
      const pull = scrolls ? overshoot(now) * PULL : 0;
      const speed = Math.max(-FASTEST, Math.min(pull, FASTEST));
      if (speed !== 0) {
        now.list.scrollLeft += speed * elapsed;
        lead(now);
      }
      if (scrolls || now.apart > 0) now.frame = requestAnimationFrame(step);
    };
    now.frame = requestAnimationFrame(step);
  };

  const drag = useDrag({
    canHold: (target, pointerType) => {
      const stop = target.closest<HTMLElement>("[data-value]");
      if (stop?.matches(":disabled")) return false;
      if (anywhere || pointerType !== "touch") return true;
      return stop?.dataset.value === value;
    },
    begins: ({ x, y }, from) =>
      isUnder(thumb.current, from)
        ? isDrag({ x, y: 0 }) &&
          track.current !== null &&
          hasRoom(track.current, value, x)
        : isDrag({ x, y }),
    onStart: (from) => {
      if (!track.current || !thumb.current) return;
      const now = plan(track.current, thumb.current, from);
      trip.current = now;
      if (clock.mode !== "full") now.apart = 0;
      run(now);
    },
    onMove: ({ x }) => {
      if (!trip.current) return;
      trip.current.offset = x;
      lead(trip.current);
    },
    onEnd: (outcome, speed) => {
      const now = trip.current;
      if (!now) return;
      cancelAnimationFrame(now.frame);
      trip.current = null;
      setPlace(null);
      const stop = landing(now, speed.x, value);
      if (outcome === "dropped" && stop) onDrop(stop.at);
    },
  });

  useEffect(
    () => () => {
      if (trip.current) cancelAnimationFrame(trip.current.frame);
    },
    [],
  );

  return { ...drag, place };
}
