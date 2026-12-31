import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const corners = {
  xs: "rounded-ui-xs",
  sm: "rounded-ui-sm",
  md: "rounded-ui-md",
  lg: "rounded-ui-lg",
};

const root = defineRecipe({
  base: "grid min-w-0 gap-4",
  variants: {
    size: { xs: "", sm: "", md: "", lg: "" },
    variant: { line: "", pill: "" },
    width: { auto: "", full: "" },
  },
  defaultVariants: { size: "md", variant: "line", width: "auto" },
});

const list = defineRecipe({
  base: "relative isolate flex max-w-full min-w-0 items-center overflow-x-auto [scrollbar-width:none] select-none",
  variants: {
    variant: {
      line: "gap-1 shadow-[inset_0_-1px_var(--color-ui-border)]",
      pill: "gap-1",
    },
  },
  defaultVariants: { variant: "line" },
});

const thumb = defineRecipe({
  base: "pointer-events-none absolute inset-0",
  variants: {
    size: corners,
    variant: {
      line: "rounded-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-ui-foreground",
      pill: "bg-ui-control-hover",
    },
  },
  defaultVariants: { size: "md", variant: "line" },
});

const tab = defineRecipe({
  base: [
    "relative z-1 inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap text-ui-foreground-muted",
    "transition-colors duration-200 data-hovered:text-ui-foreground data-selected:text-ui-foreground",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:-outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: `h-ui-xs px-2 text-ui-xs ${corners.xs}`,
      sm: `h-ui-sm px-2.5 text-ui-sm ${corners.sm}`,
      md: `h-ui-md px-3.5 text-ui-md ${corners.md}`,
      lg: `h-ui-lg px-4 text-ui-lg ${corners.lg}`,
    },
    width: { auto: "", full: "flex-1" },
  },
  defaultVariants: { size: "md", width: "auto" },
});

const label = defineRecipe({
  base: "inline-flex items-center",
  variants: {
    size: { xs: "gap-1", sm: "gap-1.5", md: "gap-2", lg: "gap-2.5" },
  },
  defaultVariants: { size: "md" },
});

export const tabs = defineComponent({
  name: "tabs",
  states: ["selected"],
  look: {
    root,
    list,
    thumb,
    /** Over the labels, where the thumb is. Only glass draws these. */
    ink: {},
    lens: {},
    tab,
    label,
    panel: {
      base: "min-w-0 rounded-ui-sm outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
    },
  },
  motion: {
    thumb: { move: { spring: "snappy" } },
    label: { press: { scale: 0.96, spring: "touch" } },
    panel: { enter: { opacity: 0, y: 4, spring: "touch" } },
  },
  draw: {},
});
