import { useSyncExternalStore } from "react";

const CHANGED = "ui-scheme-changed";

const subscribe = (changed: () => void) => {
  window.addEventListener(CHANGED, changed);
  return () => window.removeEventListener(CHANGED, changed);
};

const isDark = () => document.documentElement.classList.contains("ui-dark");

export function useScheme() {
  const dark = useSyncExternalStore(subscribe, isDark);
  const toggle = () => {
    document.documentElement.classList.toggle("ui-dark", !dark);
    localStorage.setItem("ui-scheme", dark ? "light" : "dark");
    window.dispatchEvent(new Event(CHANGED));
  };
  return [dark, toggle] as const;
}
