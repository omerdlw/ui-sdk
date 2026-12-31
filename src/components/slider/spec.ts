import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: [
    "relative isolate flex max-w-full min-w-0 cursor-pointer touch-pan-y items-center select-none",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "h-ui-xs [--ui-slider-thumb:0.875rem] [--ui-slider-track:0.1875rem]",
      sm: "h-ui-sm [--ui-slider-thumb:1rem] [--ui-slider-track:0.25rem]",
      md: "h-ui-md [--ui-slider-thumb:1.25rem] [--ui-slider-track:0.375rem]",
      lg: "h-ui-lg [--ui-slider-thumb:1.5rem] [--ui-slider-track:0.5rem]",
    },
    width: { auto: "w-60", full: "w-full" },
  },
  defaultVariants: { size: "md", width: "auto" },
});

/** The thumb stays inside the track, so its middle has a thumb less to go. */
export const slider = defineComponent({
  name: "slider",
  states: ["held", "invalid", "disabled"],
  look: {
    root,
    track: {
      base: "relative h-(--ui-slider-track) w-full overflow-hidden rounded-full bg-ui-control-active transition-colors duration-200 data-hovered:bg-ui-border-strong data-invalid:bg-ui-danger/35",
    },
    fill: {
      base: [
        "absolute inset-y-0 rounded-full bg-ui-primary",
        "start-0 w-[calc(var(--ui-slider-end)*(100%-var(--ui-slider-thumb))+var(--ui-slider-thumb)/2)]",
        "data-range:start-[calc(var(--ui-slider-start)*(100%-var(--ui-slider-thumb))+var(--ui-slider-thumb)/2)]",
        "data-range:w-[calc((var(--ui-slider-end)-var(--ui-slider-start))*(100%-var(--ui-slider-thumb)))]",
      ],
    },
    thumb: {
      base: [
        "absolute size-(--ui-slider-thumb) rounded-full bg-ui-primary-foreground shadow-md ring-2 ring-ui-primary ring-inset",
        "start-[calc(var(--ui-slider-end)*(100%-var(--ui-slider-thumb)))] data-start:start-[calc(var(--ui-slider-start)*(100%-var(--ui-slider-thumb)))]",
        "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2 data-held:z-1",
      ],
    },
    bubble: {
      base: "pointer-events-none absolute bottom-[calc(100%+0.5rem)] -inset-x-40 mx-auto w-max origin-bottom rounded-ui-sm bg-ui-foreground px-2 py-1 text-ui-sm font-medium text-ui-background tabular-nums",
    },
  },
  motion: {
    fill: { move: { spring: "touch" } },
    thumb: {
      hover: { scale: 1.08, spring: "touch" },
      press: { scale: 1.2, spring: "snappy" },
    },
    bubble: {
      enter: { opacity: 0, scale: 0.8, y: 6, spring: "snappy" },
      exit: { opacity: 0, scale: 0.9, y: 4, spring: "touch" },
    },
  },
  draw: {},
});
