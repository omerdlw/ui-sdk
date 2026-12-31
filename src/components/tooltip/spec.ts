import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: [
    "m-0 w-max max-w-[min(16rem,calc(100vw-1rem))] overflow-visible border-0 font-medium text-pretty wrap-break-word",
    "bg-ui-foreground text-ui-background shadow-lg",
    "origin-bottom data-[side=bottom]:origin-top data-[side=left]:origin-right data-[side=right]:origin-left",
  ],
  variants: {
    size: {
      sm: "rounded-ui-xs px-2 py-1 text-ui-xs",
      md: "rounded-ui-sm px-2.5 py-1.5 text-ui-sm",
      lg: "rounded-ui-md px-3 py-2 text-ui-md",
    },
  },
  defaultVariants: { size: "md" },
});

export const tooltip = defineComponent({
  name: "tooltip",
  states: [],
  look: { root },
  motion: {
    root: {
      enter: { opacity: 0, scale: 0.92, spring: "touch" },
      exit: { opacity: 0, scale: 0.96, spring: { duration: 0.12, bounce: 0 } },
    },
  },
  draw: {},
});
