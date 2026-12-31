import { type RefObject, useLayoutEffect } from "react";

function fit(area: HTMLTextAreaElement, maxRows: number): void {
  const box = area.parentElement;
  /** Held while it is measured, or a page scrolled to its end would jump. */
  if (box) box.style.minHeight = `${box.offsetHeight}px`;
  area.style.height = "";
  const { lineHeight, paddingBottom, paddingTop } = getComputedStyle(area);
  const [line = 0, above = 0, below = 0] = [
    lineHeight,
    paddingTop,
    paddingBottom,
  ].map(Number.parseFloat);
  const most = Math.max(maxRows * line + above + below, area.offsetHeight);
  const height = Math.min(area.scrollHeight, most);
  /** Out of sight it has no height; it is measured again when shown. */
  if (height > 0) area.style.height = `${height}px`;
  if (box) box.style.minHeight = "";
}

/** As high as its text, from `rows` up to `maxRows`. */
export function useHeight(
  control: RefObject<HTMLTextAreaElement | null>,
  text: string,
  { maxRows = Infinity, rows }: { maxRows: number | undefined; rows: number },
): void {
  useLayoutEffect(() => {
    const area = control.current;
    if (!area) return;
    fit(area, maxRows);

    let width = area.offsetWidth;
    const sizes = new ResizeObserver(() => {
      if (area.offsetWidth === width) return;
      width = area.offsetWidth;
      fit(area, maxRows);
    });
    sizes.observe(area);
    return () => sizes.disconnect();
  }, [control, maxRows, rows, text]);
}
