import { animate, type Controls } from "@omerdlw/motion";
import {
  type CSSProperties,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { PartMotion, Pose } from "./language";
import {
  type Channel,
  channelsOf,
  type Clock,
  paceOf,
  poseOf,
  REST,
  transitionOf,
} from "./resolve";

export interface MotionOptions {
  readonly motion: PartMotion<string>;
  readonly clock: Clock;
  /** Names of the moments that hold now, weakest first. */
  readonly active: readonly string[];
  /** Plays `enter` when the part mounts. */
  readonly arrives: boolean;
  readonly present: boolean;
  readonly onLeft: () => void;
}

export interface MotionBinding {
  readonly ref: RefCallback<HTMLElement>;
  readonly style: CSSProperties | undefined;
}

/** What moves or sizes a part; a part held away from rest says so to the styles. */
const MOVES = ["x", "y", "scale", "rotate"] as const;
const POSED = "data-ui-posed";
const LEAVING = "exit";
const ARRIVING = "enter";
/** How long after its time a part that leaves is still waited for, in milliseconds. */
const OVERDUE = 150;

function styleOf(pose: Required<Pose>): CSSProperties | undefined {
  const { blur, opacity, rotate, scale, x, y } = pose;
  const style: CSSProperties = {
    ...(x || y ? { translate: `${x}px ${y}px` } : null),
    ...(scale === REST.scale ? null : { scale: String(scale) }),
    ...(rotate ? { rotate: `${rotate}deg` } : null),
    ...(blur ? { filter: `blur(${blur}px)` } : null),
    ...(opacity === REST.opacity ? null : { opacity }),
  };
  return Object.keys(style).length > 0 ? style : undefined;
}

export function useMotion({
  active,
  arrives,
  clock,
  motion,
  onLeft,
  present,
}: MotionOptions): MotionBinding {
  const element = useRef<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => {
    element.current = node;
  }, []);

  const [first] = useState(() => (arrives ? [...active, ARRIVING] : active));
  const [style] = useState(() => styleOf(poseOf(motion, first, clock.mode)));

  const held = useRef(first);
  /** Channels driven so far, and whether each is still on its way. */
  const driven = useRef(new Map<Channel, Controls | null>());
  const latest = useRef({ clock, motion, onLeft });
  useLayoutEffect(() => {
    latest.current = { clock, motion, onLeft };
  });

  const moments = (present ? active : [...active, LEAVING]).join(" ");
  const channels = channelsOf(motion).join(" ");

  useLayoutEffect(() => {
    const node = element.current;
    if (!node) return;
    const { clock, motion } = latest.current;
    const before = held.current;
    const after = moments.split(" ").filter(Boolean);
    held.current = after;

    const from = poseOf(motion, before, clock.mode);
    const to = poseOf(motion, after, clock.mode);
    const pace = paceOf(motion, before, after);
    const listed = channelsOf(motion);
    /* A channel the motion no longer names still has to get back to rest. */
    const dropped = [...driven.current.keys()].filter(
      (channel) => !listed.includes(channel),
    );
    const posed = () =>
      node.toggleAttribute(
        POSED,
        MOVES.some(
          (channel) =>
            to[channel] !== REST[channel] ||
            Boolean(driven.current.get(channel)),
        ),
      );
    const running = [...listed, ...dropped]
      .filter(
        (channel) =>
          dropped.includes(channel) ||
          from[channel] !== to[channel] ||
          (from[channel] !== REST[channel] && !driven.current.has(channel)),
      )
      .map((channel) => {
        const { current: known } = driven;
        const value: number | [number, number] = known.has(channel)
          ? to[channel]
          : [from[channel], to[channel]];
        const playing = animate(
          node,
          { [channel]: value },
          /* The clock already says what to drop when motion is reduced. */
          { ...transitionOf(pace, clock, channel), reduced: "ignore" },
        );
        known.set(channel, playing);
        void playing.finished.then(() => {
          if (known.get(channel) !== playing) return;
          if (dropped.includes(channel)) known.delete(channel);
          else known.set(channel, null);
          posed();
        });
        return playing;
      });

    posed();

    if (!after.includes(LEAVING)) return;
    let settled = false;
    const leave = () => {
      if (settled) return;
      settled = true;
      latest.current.onLeft();
    };
    void Promise.all(running.map(({ finished }) => finished)).then(leave);
    /** Safari can lose the end of a move, and a part has to leave all the same. */
    const longest = Math.max(0, ...running.map(({ duration }) => duration));
    const wait = ((pace.delay ?? 0) * clock.tempo + longest) * 1000 + OVERDUE;
    const deadline = window.setTimeout(leave, wait);
    return () => {
      settled = true;
      window.clearTimeout(deadline);
    };
  }, [moments, channels]);

  return { ref, style };
}
