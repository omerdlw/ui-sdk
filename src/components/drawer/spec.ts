import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent, modalLook } from "../../system";

/** It leaves the way it came. */
const CALM = { duration: 0.36, bounce: 0 } as const;

const panel = defineRecipe({
  base: "absolute flex flex-col bg-ui-overlay text-ui-foreground shadow-2xl ring-1 ring-ui-border",
  variants: {
    size: { sm: "", md: "", lg: "" },
    /** Past its own size by a little, so its shadow leaves with it. */
    side: {
      left: "inset-y-0 left-0 w-full touch-pan-y [translate:calc(var(--ui-drawer-away)*(-100%-2rem))_0]",
      right:
        "inset-y-0 right-0 w-full touch-pan-y [translate:calc(var(--ui-drawer-away)*(100%+2rem))_0]",
      top: "inset-x-0 top-0 mx-auto max-h-[85dvh] rounded-b-[calc(var(--radius-ui-lg)+8px)] pt-[env(safe-area-inset-top)] [translate:0_calc(var(--ui-drawer-away)*(-100%-2rem))]",
      bottom:
        "inset-x-0 bottom-0 mx-auto max-h-[85dvh] rounded-t-[calc(var(--radius-ui-lg)+8px)] pb-[env(safe-area-inset-bottom)] [translate:0_calc(var(--ui-drawer-away)*(100%+2rem))]",
    },
  },
  compoundVariants: [
    { side: ["left", "right"], size: "sm", class: "max-w-[min(18rem,85vw)]" },
    { side: ["left", "right"], size: "md", class: "max-w-[min(24rem,88vw)]" },
    { side: ["left", "right"], size: "lg", class: "max-w-[min(36rem,92vw)]" },
    { side: ["top", "bottom"], size: "sm", class: "max-w-md" },
    { side: ["top", "bottom"], size: "md", class: "max-w-2xl" },
    { side: ["top", "bottom"], size: "lg", class: "max-w-none" },
  ],
  defaultVariants: { size: "md", side: "right" },
});

export const drawer = defineComponent({
  name: "drawer",
  states: ["dragging"],
  look: {
    root: defineRecipe({
      base: "fixed inset-0 m-0 block h-dvh max-h-none w-full max-w-none overflow-clip border-0 bg-transparent p-0 text-inherit outline-none",
      variants: {
        size: { sm: "", md: "", lg: "" },
        side: { left: "", right: "", top: "", bottom: "" },
      },
      defaultVariants: { size: "md", side: "right" },
    }),
    /** Dims and clears with the panel, whoever moves it. */
    backdrop: {
      base: "absolute inset-0 bg-[color-mix(in_srgb,var(--color-ui-backdrop)_calc((1-var(--ui-drawer-away))*50%),transparent)]",
    },
    panel,
    grip: defineRecipe({
      base: "grid shrink-0 cursor-grab touch-none place-items-center data-dragging:cursor-grabbing",
      variants: {
        side: {
          left: "hidden",
          right: "hidden",
          top: "order-last h-5",
          bottom: "h-5",
        },
      },
      defaultVariants: { side: "right" },
    }),
    bar: {
      base: "h-1 w-9 rounded-full bg-ui-border-strong transition-colors duration-200 data-dragging:bg-ui-foreground-muted",
    },
    ...modalLook.look,
    header: {
      base: [modalLook.look.header.base, "touch-none"],
    },
  },
  motion: {
    panel: {
      enter: { spring: CALM },
      exit: { spring: CALM },
    },
    bar: { dragging: { scale: 1.15, spring: "touch" } },
    ...modalLook.motion,
  },
  draw: modalLook.draw,
});
