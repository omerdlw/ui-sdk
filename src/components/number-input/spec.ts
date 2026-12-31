import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Minus, Plus } from "./icons";

const root = defineRecipe({
  base: [
    "inline-flex max-w-full min-w-0 items-stretch overflow-hidden font-medium",
    "bg-ui-control text-ui-foreground ring-1 ring-ui-border ring-inset",
    "transition-[background-color,box-shadow] duration-200 data-hovered:ring-ui-border-strong",
    "data-focused:bg-ui-control-hover data-focused:ring-ui-foreground/45",
    "data-invalid:ring-ui-danger data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "h-ui-xs rounded-ui-xs text-ui-xs",
      sm: "h-ui-sm rounded-ui-sm text-ui-sm",
      md: "h-ui-md rounded-ui-md text-ui-md",
      lg: "h-ui-lg rounded-ui-lg text-ui-lg",
    },
    shape: { rounded: "", pill: "rounded-full" },
    width: { auto: "w-40", full: "flex w-full" },
  },
  defaultVariants: { size: "md", shape: "rounded", width: "auto" },
});

const button = defineRecipe({
  base: [
    "inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center text-ui-foreground-muted select-none [-webkit-touch-callout:none]",
    "transition-colors duration-200 data-hovered:bg-ui-control-hover data-hovered:text-ui-foreground data-pressed:bg-ui-control-active",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-40",
  ],
  variants: {
    size: { xs: "w-ui-xs", sm: "w-ui-sm", md: "w-ui-md", lg: "w-ui-lg" },
  },
  defaultVariants: { size: "md" },
});

export const numberInput = defineComponent({
  name: "number-input",
  states: ["invalid", "focused", "disabled"],
  look: {
    root,
    decrease: button,
    control: {
      base: [
        "h-full min-w-0 flex-1 bg-transparent text-center text-inherit tabular-nums outline-none placeholder:text-ui-foreground-muted disabled:cursor-not-allowed",
        "pointer-coarse:text-[max(1rem,1em)]",
      ],
    },
    increase: button,
    icon: { base: "inline-flex" },
  },
  motion: { icon: { press: { scale: 0.8, spring: "touch" } } },
  draw: { minus: Minus, plus: Plus },
});
