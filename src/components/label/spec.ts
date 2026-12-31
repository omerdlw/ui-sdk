import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: [
    "inline-flex w-fit max-w-full cursor-default items-baseline gap-1 font-medium text-ui-foreground select-none",
    "transition-opacity duration-200 data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "text-ui-xs",
      sm: "text-ui-sm",
      md: "text-ui-md",
      lg: "text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const Asterisk = () => "*";

export const label = defineComponent({
  name: "label",
  states: ["required", "invalid", "disabled"],
  look: { root, mark: { base: "text-ui-foreground-muted" } },
  motion: {
    mark: {
      enter: { opacity: 0, scale: 0.6, spring: "snappy" },
      exit: { opacity: 0, scale: 0.6, spring: "touch" },
    },
  },
  draw: { mark: Asterisk },
});
