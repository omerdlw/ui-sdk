import { boxOf } from "../measure";
import type { Rail } from "./rail";

const isRightToLeft = (track: HTMLElement) =>
  getComputedStyle(track).direction === "rtl";

/** Takes the track's children as its slides. */
export function measureRail(track: HTMLElement): Rail {
  const rightToLeft = isRightToLeft(track);
  const { clientWidth: view, scrollWidth } = track;
  const { paddingInlineStart } = getComputedStyle(track);
  return {
    max: Math.max(scrollWidth - view, 0),
    padding: Number.parseFloat(paddingInlineStart) || 0,
    slides: Array.from(track.children, (slide) => {
      const { width, x } = boxOf(slide as HTMLElement, track);
      return { start: rightToLeft ? view - x - width : x, width };
    }),
    view,
  };
}

/** The distance scrolled in reading direction; browsers count down right to left. */
export const scrollRail = {
  read: (track: HTMLElement): number => Math.abs(track.scrollLeft),
  write: (track: HTMLElement, offset: number): void => {
    track.scrollLeft = isRightToLeft(track) ? -offset : offset;
  },
  /** Which way the content goes when the offset grows. */
  signOf: (track: HTMLElement): 1 | -1 => (isRightToLeft(track) ? -1 : 1),
};
