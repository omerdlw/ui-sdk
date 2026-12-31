export interface Offset {
  readonly x: number;
  readonly y: number;
}

/** How far a pointer travels before a press becomes a drag. */
export const SLOP = 4;

export const isDrag = ({ x, y }: Offset): boolean => Math.hypot(x, y) >= SLOP;
