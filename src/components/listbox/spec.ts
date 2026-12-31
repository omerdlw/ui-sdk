import { defineRecipe } from "@omerdlw/core/recipes";

import { Check, defineComponent, optionLook } from "../../system";

const root = defineRecipe({
  base: [
    "relative isolate flex max-h-80 max-w-full min-w-0 flex-col gap-px overflow-x-hidden overflow-y-auto overscroll-contain p-1 select-none",
    "bg-ui-control text-ui-foreground ring-1 ring-ui-border ring-inset data-invalid:ring-ui-danger",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    /** The options' radius and the padding, so the two curves run parallel. */
    size: {
      xs: "rounded-[calc(var(--radius-ui-xs)+4px)]",
      sm: "rounded-[calc(var(--radius-ui-sm)+4px)]",
      md: "rounded-[calc(var(--radius-ui-md)+4px)]",
      lg: "rounded-[calc(var(--radius-ui-lg)+4px)]",
    },
    width: { auto: "w-60", full: "w-full" },
  },
  defaultVariants: { size: "md", width: "auto" },
});

const highlight = defineRecipe({
  base: "pointer-events-none absolute bg-ui-control-hover",
  variants: {
    size: {
      xs: "rounded-ui-xs",
      sm: "rounded-ui-sm",
      md: "rounded-ui-md",
      lg: "rounded-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const option = defineRecipe({
  base: [
    "relative z-1 flex shrink-0 cursor-pointer items-center justify-between transition-colors duration-150 data-selected:bg-ui-control-hover",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-disabled:cursor-[inherit] data-disabled:opacity-100",
  ],
  variants: {
    size: {
      xs: "min-h-ui-xs gap-3 rounded-ui-xs pr-1.5 pl-2 text-ui-xs",
      sm: "min-h-ui-sm gap-4 rounded-ui-sm pr-2 pl-2.5 text-ui-sm",
      md: "min-h-ui-md gap-5 rounded-ui-md pr-2.5 pl-3 text-ui-md",
      lg: "min-h-ui-lg gap-6 rounded-ui-lg pr-3 pl-4 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

export const listbox = defineComponent({
  name: "listbox",
  states: ["selected", "active", "invalid", "disabled"],
  look: {
    root,
    highlight,
    option,
    ...optionLook,
  },
  motion: {
    highlight: {
      enter: { opacity: 0, spring: "touch" },
      exit: { opacity: 0, spring: "touch" },
      move: { spring: { duration: 0.15, bounce: 0 } },
    },
  },
  draw: { check: Check },
});
