export const LOOKS = {
  slider: {
    root: "h-10 cursor-ew-resize overflow-hidden rounded-xl bg-(--panel) [--ui-slider-thumb:2px] [--ui-slider-track:100%] has-focus-visible:outline-2 has-focus-visible:outline-ui-ring",
    track: "h-full rounded-none bg-transparent data-hovered:bg-transparent",
    fill: "rounded-none bg-ui-control-hover",
    thumb: "h-full opacity-0",
  },
  segmented: {
    root: "h-auto rounded-xl bg-(--panel) p-[3px]",
    thumb: "rounded-[9px] bg-ui-control-hover shadow-none",
    segment: "h-7 rounded-[9px] px-2 text-[13px] font-normal",
  },
  button: { root: "font-normal ring-0" },
  input: { root: "h-10 rounded-xl ring-0" },
  dialog: {
    panel: "rounded-[18px] p-2",
    backdrop: "backdrop-blur-xs",
    header: "hidden",
    body: "p-0",
  },
};
