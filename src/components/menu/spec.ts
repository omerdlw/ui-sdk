import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: [
    "m-0 flex max-h-[min(24rem,var(--ui-room))] max-w-[calc(100vw-1rem)] min-w-44 flex-col overflow-hidden border-0 p-0 outline-none",
    "bg-ui-overlay text-ui-foreground shadow-xl ring-1 ring-ui-border",
    "origin-top select-none data-[side=left]:origin-right data-[side=right]:origin-left data-[side=top]:origin-bottom",
  ],
  variants: {
    size: {
      sm: "rounded-[calc(var(--radius-ui-sm)+4px)]",
      md: "rounded-[calc(var(--radius-ui-md)+4px)]",
      lg: "rounded-[calc(var(--radius-ui-lg)+4px)]",
    },
  },
  defaultVariants: { size: "md" },
});

const highlight = defineRecipe({
  base: "pointer-events-none absolute bg-ui-control-hover",
  variants: {
    size: { sm: "rounded-ui-sm", md: "rounded-ui-md", lg: "rounded-ui-lg" },
  },
  defaultVariants: { size: "md" },
});

const item = defineRecipe({
  base: [
    "relative z-1 flex shrink-0 cursor-pointer items-center text-left whitespace-nowrap outline-none",
    "data-danger:text-ui-danger aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  ],
  variants: {
    size: {
      sm: "h-ui-sm gap-2 px-2.5 text-ui-sm",
      md: "h-ui-md gap-2.5 px-3 text-ui-md",
      lg: "h-ui-lg gap-3 px-4 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

export const menu = defineComponent({
  name: "menu",
  states: ["active", "danger"],
  look: {
    root,
    header: {
      base: "flex shrink-0 items-center gap-2.5 border-b border-ui-border px-4 py-2.5 text-ui-sm text-ui-foreground-muted",
    },
    list: {
      base: "relative isolate flex min-h-0 flex-col overflow-y-auto overscroll-contain p-1",
    },
    highlight,
    item,
    icon: {
      base: "inline-flex shrink-0 text-ui-foreground-muted data-danger:text-ui-danger",
    },
    label: { base: "min-w-0 flex-1 truncate" },
    shortcut: {
      base: "shrink-0 pl-6 text-ui-sm text-ui-foreground-muted",
    },
    divider: { base: "-mx-1 my-1 h-px shrink-0 bg-ui-border" },
  },
  motion: {
    root: {
      enter: { opacity: 0, scale: 0.95, spring: "touch" },
      exit: { opacity: 0, scale: 0.97, spring: { duration: 0.15, bounce: 0 } },
    },
    highlight: { move: { spring: { duration: 0.15, bounce: 0 } } },
  },
  draw: {},
});
