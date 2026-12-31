import { type RefObject, useEffect, useRef } from "react";

/** Calls back when the pointer goes down outside every given element. */
export function useOutside(
  active: boolean,
  inside: readonly RefObject<HTMLElement | null>[],
  onOutside: () => void,
): void {
  const latest = useRef({ inside, onOutside });
  useEffect(() => {
    latest.current = { inside, onOutside };
  });

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: PointerEvent) => {
      const path = event.composedPath();
      const { inside, onOutside } = latest.current;
      const within = inside.some(
        ({ current }) => current && path.includes(current),
      );
      if (!within) onOutside();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true);
  }, [active]);
}
