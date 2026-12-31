import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: [
    "relative isolate inline-flex shrink-0 cursor-pointer touch-pan-y items-stretch justify-between rounded-full p-0.5 select-none",
    "bg-ui-control-active ring-1 ring-ui-border-strong ring-inset data-checked:bg-ui-primary data-checked:ring-transparent data-checked:data-hovered:bg-ui-primary-hover",
    "transition-[color,background-color,box-shadow] duration-200",
    "before:absolute before:-inset-x-1 before:-inset-y-2",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "h-4 w-7",
      sm: "h-5 w-9",
      md: "h-6 w-11",
      lg: "h-7 w-13",
    },
  },
  defaultVariants: { size: "md" },
});

/** The name `switch` is taken by the language. */
export const toggle = defineComponent({
  name: "switch",
  states: ["checked", "dragging"],
  look: {
    root,
    stop: { base: "pointer-events-none relative aspect-square" },
    thumb: {
      base: "pointer-events-none absolute inset-0 rounded-full bg-ui-foreground-muted transition-colors duration-200 data-checked:bg-ui-primary-foreground",
    },
  },
  motion: {
    thumb: {
      move: { spring: "snappy" },
      press: { scale: 0.86, spring: "touch" },
    },
  },
  draw: {},
});
