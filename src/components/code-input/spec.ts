import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Dash } from "./dash";

const root = defineRecipe({
  base: "relative inline-flex w-fit max-w-full items-center",
  variants: {
    size: {
      xs: "gap-1 text-ui-xs",
      sm: "gap-1.5 text-ui-sm",
      md: "gap-2 text-ui-md",
      lg: "gap-2.5 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const slot = defineRecipe({
  base: [
    "inline-flex min-w-0 items-center justify-center font-medium tabular-nums",
    "bg-ui-control text-ui-foreground ring-1 ring-ui-border ring-inset",
    "transition-[background-color,box-shadow] duration-200 data-hovered:ring-ui-border-strong",
    "data-invalid:ring-ui-danger data-active:bg-ui-control-hover data-active:ring-2 data-active:ring-ui-foreground/60",
    "data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "h-ui-xs w-ui-xs rounded-ui-xs",
      sm: "h-ui-sm w-ui-sm rounded-ui-sm",
      md: "h-ui-md w-ui-md rounded-ui-md",
      lg: "h-ui-lg w-ui-lg rounded-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

export const codeInput = defineComponent({
  name: "code-input",
  states: ["invalid", "disabled", "active"],
  look: {
    root,
    slot,
    character: { base: "inline-flex" },
    caret: { base: "h-[1.2em] w-px animate-ui-blink bg-ui-foreground" },
    gap: { base: "inline-flex shrink-0 text-ui-foreground-muted" },
    /** Over the slots and out of sight: what is written, read and pasted into. */
    control: {
      base: "absolute inset-0 size-full cursor-text appearance-none border-0 bg-transparent p-0 text-base text-transparent caret-transparent outline-none selection:bg-transparent selection:text-transparent disabled:cursor-not-allowed",
    },
  },
  motion: {
    character: {
      enter: { opacity: 0, scale: 0.6, y: 4, spring: "touch" },
    },
  },
  draw: { gap: Dash },
});
