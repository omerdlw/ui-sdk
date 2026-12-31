import { button, defineTheme, segmented, select } from "@omerdlw/ui-sdk";

/** Unlike the default in every way a test can measure. */
export const contrast = [
  defineTheme(button, {
    look: { root: "rounded-none" },
    motion: { root: { hover: { x: -2, y: -2, spring: "snappy" } } },
    draw: { spinner: () => <span>…</span> },
  }),
  defineTheme(segmented, {
    look: { thumb: "rounded-none bg-black" },
    motion: { thumb: { move: { scale: 0.7, spring: "snappy" } } },
  }),
  defineTheme(select, { look: { popup: "rounded-none" } }),
];
