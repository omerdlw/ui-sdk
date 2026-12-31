import { useLayoutEffect } from "react";

let locks = 0;
let unlock = () => {
  /* Nothing is locked yet. */
};

/** Keeps the scrollbar's room, so the page does not shift. */
function lock(): () => void {
  const { style, clientWidth } = document.documentElement;
  const { overflow, scrollbarGutter } = style;
  if (window.innerWidth > clientWidth) style.scrollbarGutter = "stable";
  style.overflow = "hidden";
  return () => {
    Object.assign(style, { overflow, scrollbarGutter });
  };
}

/** Holds the page still for as long as anything asks for it. */
export function useScrollLock(active: boolean): void {
  useLayoutEffect(() => {
    if (!active) return;
    if (locks === 0) unlock = lock();
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) unlock();
    };
  }, [active]);
}
