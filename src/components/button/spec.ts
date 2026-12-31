import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent, Ring } from "../../system";

const root = defineRecipe({
  base: [
    "ui:relative ui:inline-grid ui:cursor-pointer ui:place-items-center ui:font-medium ui:whitespace-nowrap ui:select-none",
    "ui:transition-[color,background-color,box-shadow] ui:duration-200",
    "ui:outline-0 ui:outline-ui-ring ui:data-focused:outline-2 ui:data-focused:outline-offset-2",
    "ui:disabled:cursor-not-allowed ui:disabled:opacity-50 ui:aria-busy:cursor-wait",
  ],
  variants: {
    intent: {
      neutral:
        "ui:bg-ui-control ui:text-ui-foreground-muted ui:ring-1 ui:ring-ui-border ui:ring-inset ui:data-hovered:bg-ui-control-hover ui:data-hovered:text-ui-foreground ui:data-hovered:ring-ui-border-strong",
      primary:
        "ui:bg-ui-primary ui:text-ui-primary-foreground ui:data-hovered:bg-ui-primary-hover",
      danger:
        "ui:bg-ui-danger/15 ui:text-ui-danger ui:ring-1 ui:ring-ui-danger/25 ui:ring-inset ui:data-hovered:bg-ui-danger/20",
      ghost:
        "ui:text-ui-foreground-muted ui:data-hovered:bg-ui-control-hover ui:data-hovered:text-ui-foreground ui:data-pressed:bg-ui-control-active",
    },
    size: {
      xs: "ui:h-ui-xs ui:rounded-ui-xs ui:px-2.5 ui:text-ui-xs",
      sm: "ui:h-ui-sm ui:rounded-ui-sm ui:px-3 ui:text-ui-sm",
      md: "ui:h-ui-md ui:rounded-ui-md ui:px-4 ui:text-ui-md",
      lg: "ui:h-ui-lg ui:rounded-ui-lg ui:px-5 ui:text-ui-lg",
    },
    shape: { rounded: "", pill: "ui:rounded-full" },
    icon: { false: "", true: "ui:aspect-square ui:px-0" },
    width: { auto: "", full: "ui:w-full" },
  },
  defaultVariants: {
    intent: "neutral",
    size: "md",
    shape: "rounded",
    icon: false,
    width: "auto",
  },
});

const label = defineRecipe({
  base: "ui:col-start-1 ui:row-start-1 ui:inline-flex ui:min-w-0 ui:items-center ui:justify-center",
  variants: {
    size: {
      xs: "ui:gap-1",
      sm: "ui:gap-1.5",
      md: "ui:gap-2",
      lg: "ui:gap-2.5",
    },
  },
  defaultVariants: { size: "md" },
});

const spinner = defineRecipe({
  base: "ui:pointer-events-none ui:col-start-1 ui:row-start-1 ui:inline-flex",
});

export const button = defineComponent({
  name: "button",
  states: ["loading"],
  look: { root, label, spinner },
  motion: {
    root: { press: { scale: 0.96, spring: "touch" } },
    label: { loading: { opacity: 0, scale: 0.94, spring: "touch" } },
    spinner: {
      enter: { opacity: 0, scale: 0.6, spring: "snappy" },
      exit: { opacity: 0, scale: 0.6, spring: "touch" },
    },
  },
  draw: { spinner: Ring },
});
