import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: "flex min-w-0 text-ui-foreground",
  variants: {
    size: {
      xs: "gap-2 text-ui-xs",
      sm: "gap-2.5 text-ui-sm",
      md: "gap-3 text-ui-md",
      lg: "gap-3.5 text-ui-lg",
    },
    layout: { column: "flex-col items-start", row: "flex-wrap gap-x-6" },
  },
  defaultVariants: { size: "md", layout: "column" },
});

const option = defineRecipe({
  base: [
    "relative inline-flex w-fit max-w-full cursor-pointer items-start select-none",
    "before:absolute before:-inset-x-1 before:-inset-y-1.5",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    size: { xs: "gap-1.5", sm: "gap-2", md: "gap-2.5", lg: "gap-3" },
  },
  defaultVariants: { size: "md" },
});

const ring = defineRecipe({
  base: [
    "relative grid shrink-0 place-items-center rounded-full",
    "bg-ui-control ring-1 ring-ui-border-strong ring-inset transition-[color,background-color,box-shadow] duration-200",
    "data-hovered:bg-ui-control-hover data-hovered:ring-ui-foreground/45 data-invalid:ring-ui-danger",
    "data-selected:bg-ui-primary data-selected:ring-transparent data-selected:data-hovered:bg-ui-primary-hover",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
  ],
  variants: {
    /** Centred on the first line of the label, however many follow. */
    size: {
      xs: "mt-[calc((1lh-0.875rem)/2)] size-3.5",
      sm: "mt-[calc((1lh-1rem)/2)] size-4",
      md: "mt-[calc((1lh-1.125rem)/2)] size-4.5",
      lg: "mt-[calc((1lh-1.375rem)/2)] size-5.5",
    },
  },
  defaultVariants: { size: "md" },
});

const dot = defineRecipe({
  base: "pointer-events-none rounded-full bg-ui-primary-foreground",
  variants: {
    size: { xs: "size-1.5", sm: "size-1.5", md: "size-2", lg: "size-2.5" },
  },
  defaultVariants: { size: "md" },
});

export const radioGroup = defineComponent({
  name: "radio-group",
  states: ["selected", "invalid", "disabled"],
  look: {
    root,
    option,
    ring,
    dot,
    label: { base: "relative min-w-0 text-pretty" },
  },
  motion: {
    ring: { press: { scale: 0.88, spring: "touch" } },
    dot: {
      enter: { opacity: 0, scale: 0, spring: "snappy" },
      exit: { opacity: 0, scale: 0, spring: "touch" },
    },
  },
  draw: {},
});
