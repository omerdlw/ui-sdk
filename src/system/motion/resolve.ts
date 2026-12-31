import type { Box } from "../../core";
import type {
  Moment,
  PartMotion,
  PartMotionOverride,
  Pose,
  Springs,
  Timing,
} from "./language";

export interface Clock {
  readonly springs: Springs;
  /** Multiplies every duration and delay. */
  readonly tempo: number;
  /** `reduced` keeps fades and drops movement; `still` drops all animation. */
  readonly mode: "full" | "reduced" | "still";
}

export type Transition =
  | {
      readonly duration: number;
      readonly bounce: number;
      readonly delay: number;
    }
  | {
      readonly duration: number;
      readonly ease: [number, number, number, number];
      readonly delay: number;
    }
  | { readonly duration: 0 };

export const REST = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  blur: 0,
  opacity: 1,
} as const satisfies Required<Pose>;

export type Channel = keyof typeof REST;

export const CHANNELS = Object.keys(REST) as Channel[];

const GESTURES: ReadonlySet<string> = new Set([
  "enter",
  "exit",
  "hover",
  "move",
  "press",
]);

/** A value that rests starts its next way without speed. */
export const AT_REST = { velocity: 0 } as const;

const INSTANT = { duration: 0 } as const;

export function mergeMotion(
  base: PartMotion<string> = {},
  override: PartMotionOverride<string> | undefined,
): PartMotion<string> {
  if (override === false) return {};
  if (!override) return base;
  const merged: Record<string, Moment | undefined> = { ...base };
  for (const [name, moment] of Object.entries(override)) {
    if (moment === false) delete merged[name];
    else if (moment) merged[name] = { ...merged[name], ...moment };
  }
  return merged;
}

export function channelsOf(motion: PartMotion<string>): Channel[] {
  const moments = Object.values(motion).filter((moment) => moment != null);
  return CHANNELS.filter((channel) =>
    moments.some((moment) => moment[channel] !== undefined),
  );
}

/** The pose for the active moments; a later one wins over an earlier one. */
export function poseOf(
  motion: PartMotion<string>,
  active: readonly string[],
  mode: Clock["mode"],
): Required<Pose> {
  const pose: Record<Channel, number> = { ...REST };
  for (const name of active) {
    const moment = motion[name];
    if (!moment) continue;
    const gesture = GESTURES.has(name);
    if (gesture && mode === "still") continue;
    for (const channel of CHANNELS) {
      if (gesture && mode === "reduced" && channel !== "opacity") continue;
      pose[channel] = moment[channel] ?? pose[channel];
    }
  }
  return pose;
}

/** The strongest moment that began or ended sets the pace. */
export function paceOf(
  motion: PartMotion<string>,
  before: readonly string[],
  after: readonly string[],
): Timing {
  const changed = [
    ...before.filter((name) => !after.includes(name)),
    ...after.filter((name) => !before.includes(name)),
  ];
  const paced = changed.filter((name) => motion[name] !== undefined);
  return motion[paced.at(-1) ?? ""] ?? {};
}

export function transitionOf(
  { delay = 0, spring = "touch", tween }: Timing,
  { mode, springs, tempo }: Clock,
  channel: Channel | keyof Box,
): Transition {
  if (mode === "still") return INSTANT;
  if (mode === "reduced" && channel !== "opacity") return INSTANT;
  if (tween) {
    const [x1, y1, x2, y2] = tween.ease;
    return {
      duration: tween.duration * tempo,
      ease: [x1, y1, x2, y2],
      delay: delay * tempo,
    };
  }
  const { bounce, duration } =
    typeof spring === "string" ? springs[spring] : spring;
  return {
    /* The time it takes to look settled is a sixth shorter than the spring's. */
    duration: duration * tempo * 1.2,
    bounce,
    delay: delay * tempo,
  };
}
