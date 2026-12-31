/** How long after one hint closed the next still opens without a wait. */
const WARM = 300;

let closeCurrent: (() => void) | null = null;
let closedAt = Number.NEGATIVE_INFINITY;

export const isWarm = (now: number): boolean =>
  closeCurrent !== null || now - closedAt < WARM;

/** One hint is open at a time on a page. */
export function takeTurn(close: () => void): void {
  if (closeCurrent !== close) closeCurrent?.();
  closeCurrent = close;
}

export function endTurn(close: () => void, now: number): void {
  if (closeCurrent !== close) return;
  closeCurrent = null;
  closedAt = now;
}
