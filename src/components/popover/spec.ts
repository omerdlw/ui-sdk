import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: [
    "m-0 max-h-(--ui-room) max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain border-0 outline-none",
    "bg-ui-overlay text-ui-foreground shadow-xl ring-1 ring-ui-border",
    "origin-top data-[side=left]:origin-right data-[side=right]:origin-left data-[side=top]:origin-bottom",
  ],
  variants: {
    size: {
      sm: "w-56 rounded-ui-md p-3 text-ui-sm",
      md: "w-72 rounded-ui-lg p-4 text-ui-md",
      lg: "w-96 rounded-ui-lg p-5 text-ui-md",
    },
  },
  defaultVariants: { size: "md" },
});

export const popover = defineComponent({
  name: "popover",
  states: [],
  look: { root },
  motion: {
    root: {
      enter: { opacity: 0, scale: 0.95, spring: "touch" },
      exit: { opacity: 0, scale: 0.97, spring: { duration: 0.15, bounce: 0 } },
    },
  },
  draw: {},
});
