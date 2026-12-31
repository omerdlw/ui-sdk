import { useSyncExternalStore } from "react";

const CHANGED = "ui-liquid-changed";
const KEPT = "ui-liquid";

const subscribe = (changed: () => void) => {
  window.addEventListener(CHANGED, changed);
  return () => window.removeEventListener(CHANGED, changed);
};

const isGlass = () => localStorage.getItem(KEPT) === "on";

const setGlass = (on: boolean) => {
  localStorage.setItem(KEPT, on ? "on" : "off");
  window.dispatchEvent(new Event(CHANGED));
};

/** Whether the whole guide is drawn in liquid glass. */
export const useGlass = () =>
  [useSyncExternalStore(subscribe, isGlass), setGlass] as const;
