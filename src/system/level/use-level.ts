import { value as motionValue } from "@omerdlw/motion/values";
import {
  type CSSProperties,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { type Clock, type Moment, transitionOf } from "../motion";

export interface LevelOptions {
  /** The custom property that carries it, for the look to draw with. */
  readonly name: `--ui-${string}`;
  readonly to: number;
  /** Where it starts from; at `to` when left out. */
  readonly from?: number;
  readonly clock: Clock;
  readonly move: Moment | undefined;
  readonly onArrive?: (at: number) => void;
  /** At every frame of its way, for what follows it elsewhere. */
  readonly onWrite?: (at: number) => void;
}

export interface Level {
  readonly ref: RefCallback<HTMLElement>;
  readonly style: CSSProperties;
  readonly now: () => number;
  /** Follows a hand; `softly` when the hand began somewhere else. */
  readonly lead: (at: number, softly?: boolean) => void;
  /** Lets go: it moves on to `to`, from rest or at a `speed` per second. */
  readonly release: (speed?: number) => void;
}

const CAUGHT_UP = 0.004;

/** A number that takes its time, written to a custom property at every frame. */
export function useLevel({
  clock,
  from,
  move,
  name,
  onArrive,
  onWrite,
  to,
}: LevelOptions): Level {
  const element = useRef<HTMLElement | null>(null);
  const [value] = useState(() => motionValue(from ?? to));
  const [style] = useState(() => ({ [name]: from ?? to }));
  const [releases, setReleases] = useState(0);
  const led = useRef(false);
  const chasing = useRef(false);
  const thrown = useRef<number | null>(null);

  const latest = useRef({ clock, move, onArrive, onWrite });
  useLayoutEffect(() => {
    latest.current = { clock, move, onArrive, onWrite };
  });

  const write = useCallback(() => {
    if (!element.current) return;
    element.current.style.setProperty(name, String(value.get()));
    latest.current.onWrite?.(value.get());
  }, [name, value]);
  const ref = useCallback(
    (node: HTMLElement | null) => {
      element.current = node;
      write();
    },
    [write],
  );
  useLayoutEffect(() => value.on(write), [value, write]);

  useLayoutEffect(() => {
    if (led.current) return;
    const { clock, move } = latest.current;
    const velocity = thrown.current;
    thrown.current = null;
    if (clock.mode !== "full" || value.get() === to) {
      value.jump(to);
      latest.current.onArrive?.(to);
      return;
    }
    const travel = value.animate(to, {
      ...transitionOf(move ?? {}, clock, "x"),
      ...(velocity !== null && { velocity }),
    });
    void travel.finished.then((outcome) => {
      if (outcome !== "finished") return;
      value.set(to);
      latest.current.onArrive?.(to);
    });
    return () => travel.stop();
  }, [releases, to, value]);

  const lead = (at: number, softly = false) => {
    led.current = true;
    if (softly) chasing.current = clock.mode === "full";
    if (chasing.current && Math.abs(value.get() - at) > CAUGHT_UP) {
      value.animate(at, transitionOf({ spring: "touch" }, clock, "x"));
      return;
    }
    chasing.current = false;
    value.stop();
    value.set(at);
  };

  return {
    lead,
    now: () => value.get(),
    ref,
    release: (speed = 0) => {
      thrown.current = speed;
      led.current = false;
      chasing.current = false;
      setReleases((count) => count + 1);
    },
    style,
  };
}
