import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Chevron } from "./chevron";

const root = defineRecipe({
  base: "w-full min-w-0 divide-y divide-ui-border",
  variants: { size: { xs: "", sm: "", md: "", lg: "" } },
  defaultVariants: { size: "md" },
});

const trigger = defineRecipe({
  base: [
    "flex w-full cursor-pointer items-center justify-between text-left font-medium text-ui-foreground",
    "rounded-ui-sm outline-0 outline-ui-ring data-focused:outline-2 data-focused:-outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "gap-2 py-2 text-ui-xs",
      sm: "gap-3 py-2.5 text-ui-sm",
      md: "gap-4 py-3.5 text-ui-md",
      lg: "gap-5 py-4 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const content = defineRecipe({
  base: "text-pretty text-ui-foreground-muted",
  variants: {
    size: {
      xs: "pb-2.5 text-ui-xs",
      sm: "pb-3 text-ui-sm",
      md: "pb-4 text-ui-md",
      lg: "pb-5 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

export const accordion = defineComponent({
  name: "accordion",
  states: ["open"],
  look: {
    root,
    item: { base: "min-w-0" },
    heading: { base: "m-0 flex font-[inherit] text-[length:inherit]" },
    trigger,
    label: { base: "min-w-0" },
    chevron: {
      base: "inline-flex shrink-0 text-ui-foreground-muted transition-colors duration-200 data-hovered:text-ui-foreground",
    },
    /** Its height; the time it takes follows the product's tempo. */
    panel: {
      base: "grid grid-rows-[0fr] transition-[grid-template-rows] ease-[cubic-bezier(0.3,0,0,1)] data-open:grid-rows-[1fr]",
    },
    content,
  },
  motion: {
    chevron: { open: { rotate: 180, spring: "snappy" } },
  },
  draw: { chevron: Chevron },
});
