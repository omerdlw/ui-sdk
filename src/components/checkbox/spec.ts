import { defineRecipe } from "@omerdlw/core/recipes";

import { Check, defineComponent } from "../../system";
import { Dash } from "./dash";

const root = defineRecipe({
  base: [
    "relative inline-flex w-fit max-w-full cursor-pointer items-start text-ui-foreground select-none",
    "before:absolute before:-inset-x-1 before:-inset-y-1.5",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "gap-1.5 text-ui-xs",
      sm: "gap-2 text-ui-sm",
      md: "gap-2.5 text-ui-md",
      lg: "gap-3 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const box = defineRecipe({
  base: [
    "relative grid shrink-0 place-items-center",
    "bg-ui-control text-ui-primary-foreground ring-1 ring-ui-border-strong ring-inset transition-[color,background-color,box-shadow] duration-200",
    "data-hovered:bg-ui-control-hover data-hovered:ring-ui-foreground/45 data-invalid:ring-ui-danger",
    "data-checked:bg-ui-primary data-checked:ring-transparent data-checked:data-hovered:bg-ui-primary-hover",
    "data-mixed:bg-ui-primary data-mixed:ring-transparent data-mixed:data-hovered:bg-ui-primary-hover",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
  ],
  variants: {
    /** Centred on the first line of the label, however many follow. */
    size: {
      xs: "mt-[calc((1lh-0.875rem)/2)] size-3.5 rounded-[4px] text-[0.625rem]",
      sm: "mt-[calc((1lh-1rem)/2)] size-4 rounded-[5px] text-[0.6875rem]",
      md: "mt-[calc((1lh-1.125rem)/2)] size-4.5 rounded-[5px] text-[0.75rem]",
      lg: "mt-[calc((1lh-1.375rem)/2)] size-5.5 rounded-[6px] text-[0.9375rem]",
    },
  },
  defaultVariants: { size: "md" },
});

export const checkbox = defineComponent({
  name: "checkbox",
  states: ["checked", "mixed", "invalid", "disabled"],
  look: {
    root,
    box,
    mark: {
      base: "pointer-events-none inline-flex [grid-area:1/1] [&_path]:[stroke-width:3.5]",
    },
    label: { base: "relative min-w-0 text-pretty" },
  },
  motion: {
    box: { press: { scale: 0.88, spring: "touch" } },
    mark: {
      enter: { opacity: 0, scale: 0.4, spring: "snappy" },
      exit: { opacity: 0, scale: 0.6, spring: { duration: 0.15, bounce: 0 } },
    },
  },
  draw: { check: Check, dash: Dash },
});
