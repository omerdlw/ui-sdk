import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Caps, Clear, Hide, Mail, Search, Show } from "./icons";

const root = defineRecipe({
  base: [
    "inline-flex max-w-full min-w-0 cursor-text items-center font-medium",
    "bg-ui-control text-ui-foreground ring-1 ring-ui-border ring-inset",
    "transition-[background-color,box-shadow] duration-200 data-hovered:bg-ui-control-hover data-hovered:ring-ui-border-strong",
    "data-focused:bg-ui-control-hover data-focused:ring-ui-foreground/45",
    "data-invalid:ring-ui-danger data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "h-ui-xs gap-1.5 rounded-ui-xs px-2 text-ui-xs",
      sm: "h-ui-sm gap-2 rounded-ui-sm px-2.5 text-ui-sm",
      md: "h-ui-md gap-2.5 rounded-ui-md px-3.5 text-ui-md",
      lg: "h-ui-lg gap-3 rounded-ui-lg px-4 text-ui-lg",
    },
    shape: { rounded: "", pill: "rounded-full" },
    width: { auto: "w-60", full: "flex w-full" },
  },
  defaultVariants: { size: "md", shape: "rounded", width: "auto" },
});

const side =
  "inline-flex shrink-0 items-center text-ui-foreground-muted transition-colors duration-200";

export const input = defineComponent({
  name: "input",
  states: ["invalid", "focused", "disabled"],
  look: {
    root,
    start: { base: [side, "data-focused:text-ui-foreground"] },
    control: {
      base: [
        "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-ui-foreground-muted disabled:cursor-not-allowed",
        "pointer-coarse:text-[max(1rem,1em)]",
        // What browsers draw by themselves for a search and a password.
        "[&::-ms-reveal]:hidden [&::-webkit-caps-lock-indicator]:hidden [&::-webkit-search-cancel-button]:hidden",
      ],
    },
    caps: { base: "inline-flex shrink-0 text-ui-danger" },
    end: { base: side },
    action: {
      base: [
        "relative inline-flex cursor-pointer rounded-ui-xs text-ui-foreground-muted transition-colors duration-200",
        "data-hovered:text-ui-foreground disabled:cursor-not-allowed",
        "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
        // Easier to hit than it looks.
        "after:absolute after:-inset-1.5",
      ],
    },
  },
  motion: {
    action: {
      enter: { opacity: 0, scale: 0.8, spring: "touch" },
      exit: { opacity: 0, scale: 0.8, spring: "touch" },
      press: { scale: 0.88, spring: "touch" },
    },
    caps: {
      enter: { opacity: 0, scale: 0.8, spring: "touch" },
      exit: { opacity: 0, scale: 0.8, spring: "touch" },
    },
    start: { focused: { scale: 1.1, spring: "snappy" } },
  },
  draw: {
    caps: Caps,
    clear: Clear,
    hide: Hide,
    mail: Mail,
    search: Search,
    show: Show,
  },
});
