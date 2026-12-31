import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: "inline-grid max-w-full min-w-0 gap-1.5",
  variants: {
    size: { xs: "", sm: "", md: "", lg: "" },
    width: { auto: "w-80", full: "grid w-full" },
  },
  defaultVariants: { size: "md", width: "auto" },
});

const box = defineRecipe({
  base: [
    "flex min-w-0 items-start overflow-hidden",
    "bg-ui-control text-ui-foreground ring-1 ring-ui-border ring-inset",
    "transition-[background-color,box-shadow] duration-200 data-hovered:bg-ui-control-hover data-hovered:ring-ui-border-strong",
    "data-focused:bg-ui-control-hover data-focused:ring-ui-foreground/45",
    "data-invalid:ring-ui-danger data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "rounded-ui-xs text-ui-xs",
      sm: "rounded-ui-sm text-ui-sm",
      md: "rounded-ui-md text-ui-md",
      lg: "rounded-ui-lg text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const control = defineRecipe({
  base: [
    "block w-full min-w-0 resize-none overflow-y-auto bg-transparent text-inherit outline-none placeholder:text-ui-foreground-muted disabled:cursor-not-allowed",
    "pointer-coarse:text-[max(1rem,1em)]",
  ],
  variants: {
    size: {
      xs: "px-2 py-1",
      sm: "px-2.5 py-2",
      md: "px-3.5 py-2.5",
      lg: "px-4 py-3",
    },
  },
  defaultVariants: { size: "md" },
});

const count = defineRecipe({
  base: "justify-self-end text-ui-foreground-muted tabular-nums transition-colors duration-200 data-full:text-ui-foreground",
  variants: {
    size: {
      xs: "text-ui-xs",
      sm: "text-ui-xs",
      md: "text-ui-sm",
      lg: "text-ui-sm",
    },
  },
  defaultVariants: { size: "md" },
});

export const textarea = defineComponent({
  name: "textarea",
  states: ["invalid", "focused", "disabled", "full"],
  look: { root, box, control, count },
  motion: {},
  draw: {},
});
