export interface Pose {
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly rotate?: number;
  readonly blur?: number;
  readonly opacity?: number;
}

export type Bezier = readonly [number, number, number, number];

export interface Spring {
  readonly duration: number;
  readonly bounce: number;
}

export interface Tween {
  readonly duration: number;
  readonly ease: Bezier;
}

export const SPRINGS = {
  touch: { duration: 0.25, bounce: 0 },
  snappy: { duration: 0.35, bounce: 0.15 },
  smooth: { duration: 0.55, bounce: 0 },
  heavy: { duration: 0.9, bounce: 0.1 },
} as const satisfies Record<string, Spring>;

export type SpringName = keyof typeof SPRINGS;
export type Springs = Readonly<Record<SpringName, Spring>>;

export interface Timing {
  readonly spring?: SpringName | Spring;
  /** Replaces the spring with a fixed curve. */
  readonly tween?: Tween;
  readonly delay?: number;
}

/** A pose a part takes for a while, and how it gets there and back. */
export type Moment = Pose & Timing;

/**
 * `enter` is the pose a part arrives from, `exit` the one it leaves to, and
 * `move` the one it holds on its way to another place.
 */
export type Gesture = "enter" | "exit" | "hover" | "move" | "press";

export type PartMotion<State extends string = never> = Readonly<
  Partial<Record<Gesture | State, Moment>>
>;

export type PartMotionOverride<State extends string = never> =
  false | Readonly<Partial<Record<Gesture | State, Moment | false>>>;
