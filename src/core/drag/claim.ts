import type { PointerEvent } from "react";

const taken = new WeakSet<Event>();

/** The innermost thing that wants a press gets it, and those around it do not. */
export function claim({ nativeEvent }: PointerEvent): boolean {
  if (taken.has(nativeEvent)) return false;
  taken.add(nativeEvent);
  return true;
}
