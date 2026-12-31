import { useEffect, useRef } from "react";

/** Counts only while nothing holds it, and goes on from where it was. */
export function useCountdown(
  duration: number,
  { held, turn }: { held: boolean; turn: number },
  onEnd: () => void,
): void {
  const left = useRef(duration);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => {
    left.current = duration;
  }, [duration, turn]);

  useEffect(() => {
    if (held || !Number.isFinite(duration)) return;
    const since = performance.now();
    const timer = setTimeout(() => end.current(), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= performance.now() - since;
    };
  }, [duration, held, turn]);
}
