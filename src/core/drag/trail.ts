import type { Offset } from "./drag";

export interface Step extends Offset {
  /** In milliseconds, on the clock of the events. */
  readonly time: number;
}

/** How far back a hand's speed is read, and the shortest time it is read over. */
const RECENT = 80;
const BRIEF = 16;

/** Adds a step, and keeps one from before the recent ones to measure from. */
export function extend(trail: readonly Step[], step: Step): readonly Step[] {
  const all = [...trail, step];
  const before = all.findLastIndex(({ time }) => step.time - time >= RECENT);
  return all.slice(Math.max(before, 0));
}

/** Pixels per second at `now`. A pointer that sends nothing stands still. */
export function speedOf(trail: readonly Step[], now: number): Offset {
  const last = trail.at(-1);
  const from = trail.findLast(({ time }) => now - time >= RECENT) ?? trail[0];
  if (!last || !from) return { x: 0, y: 0 };
  const since = Math.min(Math.max(now - from.time, BRIEF), RECENT) / 1000;
  return { x: (last.x - from.x) / since, y: (last.y - from.y) / since };
}
