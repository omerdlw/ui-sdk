import { value } from "@omerdlw/motion/values";
import {
  type DragEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  type Align,
  type DragProps,
  landingOf,
  measureRail,
  offsetOf,
  pageFrom,
  type Rail,
  scrollRail,
  spanOf,
  stopAt,
  stopsOf,
  useDrag,
} from "../../core";
import { type Clock, type Moment, transitionOf } from "../motion";

export interface GlideOptions {
  readonly track: RefObject<HTMLElement | null>;
  readonly align: Align;
  readonly clock: Clock;
  /** How the track travels to a slide. */
  readonly move: Moment | undefined;
  /** Changes when slides are added, removed or reordered. */
  readonly order: string;
  /** The slide it opens at. */
  readonly start: number;
  /** Runs when someone brought another slide to rest, as the track sets off. */
  readonly onSettle: (index: number) => void;
}

/** What can be seen of the slides. */
export interface Sight {
  /** False until the page has been measured once; always false on the server. */
  readonly ready: boolean;
  readonly current: number;
  /** The slides in full sight. */
  readonly first: number;
  readonly last: number;
  /** How many different places the track can rest at. */
  readonly stops: number;
  readonly atStart: boolean;
  readonly atEnd: boolean;
  /** The last slide is in sight, or a view away at most. */
  readonly nearEnd: boolean;
}

export interface Glide {
  readonly sight: Sight;
  readonly dragging: boolean;
  /** Travels to a slide; `quietly` when the app asked, so it is not told again. */
  readonly goTo: (index: number, quietly?: boolean) => void;
  readonly turn: (step: 1 | -1) => void;
  readonly props: DragProps & {
    readonly onDragStart: (event: DragEvent) => void;
  };
}

interface Plan {
  readonly rail: Rail;
  readonly stops: readonly number[];
}

/** Who moves the track: nobody or the browser, a pointer, or a spring. */
type Lead = "free" | "drag" | { readonly goal: number };

const REST_AFTER = 120;
const OWN_DRAG =
  "input, textarea, select, [contenteditable], [role=slider], [role=switch], [role=radiogroup]";

const same = (a: Sight, b: Sight) =>
  (Object.keys(a) as (keyof Sight)[]).every((key) => a[key] === b[key]);

/** The ends answer for where a trip is going, so controls need not wait for it. */
function sightOf({ rail, stops }: Plan, offset: number, goal?: number): Sight {
  const [first, last] = spanOf(rail, offset);
  const end = goal === undefined ? offset : offsetOf(stops, goal);
  return {
    atEnd: end >= rail.max - 1,
    atStart: end <= 1,
    current: goal ?? stopAt(stops, offset),
    first,
    last,
    nearEnd: (rail.slides.at(-1)?.start ?? 0) < end + rail.view * 2,
    ready: true,
    stops: new Set(stops.map(Math.round)).size,
  };
}

/** Moves a scrolling track with springs, and leaves touch and wheel to the browser. */
export function useGlide({
  align,
  clock,
  move,
  onSettle,
  order,
  start,
  track,
}: GlideOptions): Glide {
  const [sight, setSight] = useState<Sight>({
    atEnd: false,
    atStart: true,
    current: start,
    first: 0,
    last: Number.POSITIVE_INFINITY,
    nearEnd: false,
    ready: false,
    stops: 0,
  });
  const [dragging, setDragging] = useState(false);
  const [offset] = useState(() => value(0));
  const plan = useRef<Plan | null>(null);
  const lead = useRef<Lead>("free");
  const rested = useRef(start);
  const origin = useRef(0);

  const look = () => {
    if (!track.current || !plan.current) return;
    const goal =
      typeof lead.current === "object" ? lead.current.goal : undefined;
    const next = sightOf(plan.current, scrollRail.read(track.current), goal);
    setSight((last) => (same(last, next) ? last : next));
  };

  const snap = (on: boolean) => {
    track.current?.style.setProperty("scroll-snap-type", on ? "" : "none");
  };

  /** Starts from where the track is, unless a spring already holds it. */
  const take = () => {
    if (!track.current) return;
    snap(false);
    if (typeof lead.current !== "object")
      offset.jump(scrollRail.read(track.current));
  };

  const settle = (index: number, quietly = false) => {
    if (rested.current === index) return;
    rested.current = index;
    if (!quietly) onSettle(index);
  };

  const travel = (index: number, velocity?: number, quietly = false) => {
    if (!track.current || !plan.current) return;
    const { stops } = plan.current;
    const to = offsetOf(stops, index);
    const goal = stopAt(stops, to);
    if (lead.current !== "drag") take();
    lead.current = { goal };
    const trip = offset.animate(to, {
      ...transitionOf(move ?? {}, clock, "x"),
      ...(velocity !== undefined && { velocity }),
    });
    void trip.finished.then((outcome) => {
      if (outcome !== "finished") return;
      if (track.current) scrollRail.write(track.current, to);
      lead.current = "free";
      snap(true);
      look();
    });
    look();
    settle(goal, quietly);
  };

  const measure = useEffectEvent(() => {
    const list = track.current;
    if (!list) return;
    const rail = measureRail(list);
    list.style.setProperty("scroll-padding-inline", `${rail.padding}px`);
    const stops = stopsOf(rail, align);
    const opening = plan.current === null;
    plan.current = { rail, stops };
    if (opening && start > 0) {
      scrollRail.write(list, offsetOf(stops, start));
      rested.current = stopAt(stops, offsetOf(stops, start));
    }
    look();
  });

  useLayoutEffect(() => {
    const list = track.current;
    if (!list) return;
    measure();
    const sizes = new ResizeObserver(() => measure());
    for (const watched of [list, ...list.children]) sizes.observe(watched);
    return () => sizes.disconnect();
  }, [align, order, track]);

  const onOffset = useEffectEvent((next: number) => {
    if (track.current && lead.current !== "free")
      scrollRail.write(track.current, next);
  });
  const onScroll = useEffectEvent(look);
  /** The browser has stopped; it rests on a slide, or is brought to one. */
  const onStill = useEffectEvent(() => {
    const list = track.current;
    if (lead.current !== "free" || !list || !plan.current) return;
    const { stops } = plan.current;
    const now = scrollRail.read(list);
    const index = stopAt(stops, now);
    if (list.style.scrollSnapType === "none") travel(index);
    else settle(index);
  });
  /** A finger or a wheel takes over from the spring. */
  const onTaken = useEffectEvent(() => {
    if (typeof lead.current !== "object") return;
    offset.stop();
    lead.current = "free";
  });

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    let timer = 0;
    let touched = false;
    const wait = () => {
      window.clearTimeout(timer);
      if (!touched) timer = window.setTimeout(() => onStill(), REST_AFTER);
    };
    const scrolled = () => {
      onScroll();
      wait();
    };
    const taken = ({ deltaX, deltaY }: WheelEvent) => {
      if (Math.abs(deltaX) <= Math.abs(deltaY)) return;
      onTaken();
      wait();
    };
    const touch = ({ touches }: TouchEvent) => {
      touched = touches.length > 0;
      if (touched) onTaken();
      wait();
    };
    const passive = { passive: true };
    const touching = ["touchstart", "touchend", "touchcancel"] as const;
    const stop = offset.on((next) => onOffset(next));
    list.addEventListener("scroll", scrolled, passive);
    list.addEventListener("wheel", taken, passive);
    for (const type of touching) list.addEventListener(type, touch, passive);
    return () => {
      window.clearTimeout(timer);
      stop();
      offset.stop();
      list.removeEventListener("scroll", scrolled);
      list.removeEventListener("wheel", taken);
      for (const type of touching) list.removeEventListener(type, touch);
    };
  }, [offset, track]);

  const drag = useDrag({
    canHold: (target, pointerType) =>
      pointerType !== "touch" && !target.closest(OWN_DRAG),
    onStart: () => {
      take();
      offset.stop();
      lead.current = "drag";
      origin.current = offset.get();
      setDragging(true);
    },
    onMove: ({ x }) => {
      if (!track.current || !plan.current) return;
      const next = origin.current - x * scrollRail.signOf(track.current);
      offset.set(Math.min(Math.max(next, 0), plan.current.rail.max));
    },
    onEnd: (outcome, speed) => {
      setDragging(false);
      if (!track.current || !plan.current) return;
      const { max } = plan.current.rail;
      const thrown =
        outcome === "dropped" && offset.get() > 0 && offset.get() < max;
      const velocity = thrown ? -speed.x * scrollRail.signOf(track.current) : 0;
      travel(
        landingOf(plan.current.stops, origin.current, offset.get(), velocity),
        velocity,
      );
    },
  });

  return {
    dragging,
    goTo: (index, quietly) => travel(index, undefined, quietly),
    props: { ...drag.props, onDragStart: (event) => event.preventDefault() },
    sight,
    turn: (step) => {
      if (!track.current || !plan.current) return;
      const { rail, stops } = plan.current;
      const from =
        typeof lead.current === "object"
          ? offsetOf(stops, lead.current.goal)
          : scrollRail.read(track.current);
      travel(pageFrom(rail, stops, from, step));
    },
  };
}
