import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: "relative isolate inline-flex max-w-full items-stretch overflow-x-auto overflow-y-hidden bg-ui-control p-0.5 select-none [scrollbar-width:none]",
  variants: {
    size: {
      xs: "h-ui-xs rounded-ui-xs",
      sm: "h-ui-sm rounded-ui-sm",
      md: "h-ui-md rounded-ui-md",
      lg: "h-ui-lg rounded-ui-lg",
    },
    shape: { rounded: "", pill: "rounded-full" },
    width: { auto: "", full: "flex w-full" },
  },
  defaultVariants: { size: "md", shape: "rounded", width: "auto" },
});

/** The track's radius less its padding, so the two curves run parallel. */
const inner = {
  size: {
    xs: "rounded-[calc(var(--radius-ui-xs)-2px)]",
    sm: "rounded-[calc(var(--radius-ui-sm)-2px)]",
    md: "rounded-[calc(var(--radius-ui-md)-2px)]",
    lg: "rounded-[calc(var(--radius-ui-lg)-2px)]",
  },
  shape: { rounded: "", pill: "rounded-full" },
};

const thumb = defineRecipe({
  base: "pointer-events-none absolute inset-0 bg-ui-raised shadow-sm",
  variants: inner,
  defaultVariants: { size: "md", shape: "rounded" },
});

const segment = defineRecipe({
  base: [
    "relative z-1 inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap",
    "text-ui-foreground-muted transition-colors duration-200 data-hovered:text-ui-foreground data-selected:text-ui-foreground",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:-outline-offset-2",
    "data-selected:touch-pan-y disabled:cursor-not-allowed disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: `px-2 text-ui-xs ${inner.size.xs}`,
      sm: `px-2.5 text-ui-sm ${inner.size.sm}`,
      md: `px-3.5 text-ui-md ${inner.size.md}`,
      lg: `px-4.5 text-ui-lg ${inner.size.lg}`,
    },
    shape: inner.shape,
    width: { auto: "", full: "min-w-fit flex-1" },
  },
  defaultVariants: { size: "md", shape: "rounded", width: "auto" },
});

const label = defineRecipe({
  base: "relative inline-flex items-center justify-center",
  variants: {
    size: { xs: "gap-1", sm: "gap-1.5", md: "gap-2", lg: "gap-2.5" },
  },
  defaultVariants: { size: "md" },
});

export const segmented = defineComponent({
  name: "segmented",
  states: ["selected", "dragging"],
  look: {
    root,
    thumb,
    /** Over the labels, where the thumb is. Only glass draws these. */
    ink: {},
    lens: {},
    segment,
    label,
  },
  motion: {
    thumb: {
      enter: { opacity: 0, scale: 0.9, spring: "snappy" },
      exit: { opacity: 0, scale: 0.9, spring: "touch" },
      move: { spring: "snappy" },
      press: { scale: 0.95, spring: "touch" },
    },
    label: { press: { scale: 0.95, spring: "touch" } },
  },
  draw: {},
});
