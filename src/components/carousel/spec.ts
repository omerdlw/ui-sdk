import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Next, Previous } from "./icons";

const root = defineRecipe({
  base: "relative isolate grid w-full min-w-0 gap-3",
  variants: {
    gap: { none: "", xs: "", sm: "", md: "", lg: "" },
    align: { start: "", center: "" },
  },
  defaultVariants: { gap: "md", align: "start" },
});

/**
 * The padding, given back by the margin, leaves room for focus rings. The edge
 * is cut like the slides, and opens for whatever the keyboard is on.
 */
const track = defineRecipe({
  base: [
    "relative -m-1 flex touch-pan-x touch-pan-y snap-x snap-mandatory gap-(--ui-carousel-gap) overflow-x-auto overflow-y-hidden scroll-px-1 overscroll-x-contain p-1 select-none [scrollbar-width:none]",
    "rounded-ui-md outline-0 outline-ui-ring data-focused:outline-2 data-focused:-outline-offset-2",
    "[clip-path:var(--ui-carousel-edge)] data-focused:[clip-path:none] has-[:focus-visible]:[clip-path:none]",
    "data-dragging:cursor-grabbing data-dragging:**:cursor-grabbing",
  ],
  variants: {
    gap: {
      none: "[--ui-carousel-gap:0px]",
      xs: "[--ui-carousel-gap:0.375rem]",
      sm: "[--ui-carousel-gap:0.5rem]",
      md: "[--ui-carousel-gap:0.75rem]",
      lg: "[--ui-carousel-gap:1.25rem]",
    },
  },
  defaultVariants: { gap: "md" },
});

const slide = defineRecipe({
  base: "min-w-0 shrink-0",
  variants: { align: { start: "snap-start", center: "snap-center" } },
  defaultVariants: { align: "start" },
});

export const carousel = defineComponent({
  name: "carousel",
  states: ["outside", "current", "dragging"],
  look: {
    root,
    stage: { base: "relative min-w-0" },
    track,
    slide,
    arrow: {
      base: [
        "absolute top-(--ui-carousel-arrow,50%) z-1 grid size-ui-md -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ui-md pointer-coarse:hidden",
        "data-[side=next]:end-2 data-[side=previous]:start-2",
        "bg-ui-overlay text-ui-foreground-muted shadow-md ring-1 ring-ui-border transition-[color,background-color,box-shadow] duration-200 data-hovered:text-ui-foreground data-hovered:ring-ui-border-strong",
        "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2 aria-disabled:cursor-default aria-disabled:text-ui-foreground-muted/50",
      ],
    },
    dots: {
      base: "relative flex min-h-1.5 max-w-full items-center justify-center justify-self-center",
    },
    dot: {
      base: [
        "relative mx-1.25 size-1.5 shrink-0 cursor-pointer rounded-full bg-ui-control-active transition-colors duration-200 before:absolute before:-inset-x-1.25 before:-inset-y-2.5 data-hovered:bg-ui-border-strong",
        "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
      ],
    },
    thumb: {
      base: "pointer-events-none absolute z-1 rounded-full bg-ui-foreground",
    },
  },
  motion: {
    track: { move: { spring: "smooth" } },
    arrow: {
      enter: { opacity: 0, scale: 0.8, spring: "touch" },
      exit: { opacity: 0, scale: 0.8, spring: "touch" },
      press: { scale: 0.92, spring: "touch" },
    },
    thumb: { move: { spring: "snappy" } },
  },
  draw: { next: Next, previous: Previous },
});
