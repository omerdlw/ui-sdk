import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent, modalLook } from "../../system";

/** It leaves the way it came, and the page dims and clears with it. */
const CALM = { duration: 0.24, bounce: 0 } as const;

const panel = defineRecipe({
  base: [
    "relative flex max-h-full w-full flex-col overflow-hidden",
    "rounded-[calc(var(--radius-ui-lg)+6px)] bg-ui-overlay text-ui-foreground shadow-2xl ring-1 ring-ui-border",
  ],
  variants: {
    size: { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-3xl" },
  },
  defaultVariants: { size: "md" },
});

export const dialog = defineComponent({
  name: "dialog",
  states: [],
  look: {
    root: defineRecipe({
      base: "fixed inset-0 m-0 grid h-dvh max-h-none w-full max-w-none place-items-center overflow-clip border-0 bg-transparent p-4 text-inherit outline-none",
      variants: { size: { sm: "", md: "", lg: "" } },
      defaultVariants: { size: "md" },
    }),
    backdrop: { base: "absolute inset-0 bg-ui-backdrop/50" },
    panel,
    ...modalLook.look,
  },
  motion: {
    backdrop: {
      enter: { opacity: 0, spring: CALM },
      exit: { opacity: 0, spring: CALM },
    },
    panel: {
      enter: { opacity: 0, scale: 0.96, y: 8, spring: CALM },
      exit: { opacity: 0, scale: 0.96, y: 8, spring: CALM },
    },
    ...modalLook.motion,
  },
  draw: modalLook.draw,
});
