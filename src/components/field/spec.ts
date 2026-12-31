import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: "grid min-w-0",
  variants: {
    size: { xs: "", sm: "", md: "", lg: "" },
    layout: {
      column: "",
      row: "grid-cols-[minmax(0,1fr)_auto] gap-x-6",
    },
  },
  defaultVariants: { size: "md", layout: "column" },
});

const label = defineRecipe({
  variants: {
    size: { xs: "", sm: "", md: "", lg: "" },
    layout: { column: "mb-2", row: "self-end" },
  },
  defaultVariants: { size: "md", layout: "column" },
});

const control = defineRecipe({
  base: "flex min-w-0",
  variants: {
    layout: {
      column: "",
      row: "col-start-2 row-span-2 row-start-1 items-center",
    },
  },
  defaultVariants: { layout: "column" },
});

const message = {
  base: "text-pretty wrap-break-word [grid-area:1/1]",
  variants: {
    size: {
      xs: "text-ui-xs",
      sm: "text-ui-sm",
      md: "text-ui-sm",
      lg: "text-ui-md",
    },
    layout: { column: "pt-2", row: "pt-0.5" },
  },
  defaultVariants: { size: "md", layout: "column" },
} as const;

export const field = defineComponent({
  name: "field",
  states: ["invalid", "disabled"],
  look: {
    root,
    label,
    control,
    messages: {
      base: "grid grid-rows-[0fr] transition-[grid-template-rows] duration-250 ease-out data-filled:grid-rows-[1fr]",
    },
    description: defineRecipe({
      ...message,
      base: [message.base, "text-ui-foreground-muted data-disabled:opacity-50"],
    }),
    error: defineRecipe({
      ...message,
      base: [message.base, "text-ui-danger"],
    }),
  },
  motion: {
    description: { invalid: { opacity: 0, y: 4, spring: "touch" } },
    error: {
      enter: { opacity: 0, y: -4, spring: "touch" },
      exit: { opacity: 0, y: -4, spring: "touch" },
    },
  },
  draw: {},
});
