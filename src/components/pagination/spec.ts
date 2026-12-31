import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Gap, Next, Previous } from "./icons";

const root = defineRecipe({
  base: "w-fit max-w-full",
  variants: {
    size: { xs: "", sm: "", md: "", lg: "" },
    shape: { rounded: "", pill: "" },
  },
  defaultVariants: { size: "md", shape: "rounded" },
});

const corners = {
  size: {
    xs: "rounded-ui-xs",
    sm: "rounded-ui-sm",
    md: "rounded-ui-md",
    lg: "rounded-ui-lg",
  },
  shape: { rounded: "", pill: "rounded-full" },
};

/** As wide as it is high, and wider only for long numbers. */
const slot = {
  size: {
    xs: "h-ui-xs min-w-ui-xs px-1 text-ui-xs",
    sm: "h-ui-sm min-w-ui-sm px-1 text-ui-sm",
    md: "h-ui-md min-w-ui-md px-1.5 text-ui-md",
    lg: "h-ui-lg min-w-ui-lg px-2 text-ui-lg",
  },
};

const pressable = defineRecipe({
  base: [
    "relative z-1 inline-flex cursor-pointer items-center justify-center font-medium text-ui-foreground-muted tabular-nums",
    "transition-colors duration-200 data-hovered:text-ui-foreground data-current:text-ui-primary-foreground",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-40",
  ],
  variants: {
    size: {
      xs: `${slot.size.xs} ${corners.size.xs}`,
      sm: `${slot.size.sm} ${corners.size.sm}`,
      md: `${slot.size.md} ${corners.size.md}`,
      lg: `${slot.size.lg} ${corners.size.lg}`,
    },
    shape: corners.shape,
  },
  defaultVariants: { size: "md", shape: "rounded" },
});

export const pagination = defineComponent({
  name: "pagination",
  states: ["current"],
  look: {
    root,
    list: {
      base: "relative isolate m-0 flex list-none items-center gap-0.5 p-0 select-none",
    },
    thumb: defineRecipe({
      base: "pointer-events-none absolute inset-0 bg-ui-primary",
      variants: corners,
      defaultVariants: { size: "md", shape: "rounded" },
    }),
    /** Over the numbers, where the thumb is. Only glass draws these. */
    ink: {},
    lens: {},
    page: pressable,
    arrow: pressable,
    label: { base: "inline-flex" },
    gap: defineRecipe({
      base: "inline-flex items-center justify-center text-ui-foreground-muted",
      variants: slot,
      defaultVariants: { size: "md" },
    }),
  },
  motion: {
    thumb: {
      enter: { opacity: 0, scale: 0.9, spring: "touch" },
      exit: { opacity: 0, scale: 0.9, spring: "touch" },
      move: { spring: "snappy" },
    },
    label: { press: { scale: 0.88, spring: "touch" } },
  },
  draw: { gap: Gap, next: Next, previous: Previous },
});
