import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent, modalLook } from "../../system";

/** It leaves the way it came. */
const CALM = { duration: 0.36, bounce: 0 } as const;

export const sidePanel = defineComponent({
  name: "side-panel",
  states: ["dragging"],
  look: {
    root: defineRecipe({
      base: "fixed z-40 m-0 flex flex-col border-ui-border bg-ui-overlay text-ui-foreground shadow-2xl outline-none",
      variants: {
        size: { sm: "", md: "", lg: "" },
        /* Along the top or bottom it stands between those at the sides. */
        side: {
          left: "inset-y-0 left-0 w-full touch-pan-y border-r pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] [translate:calc(var(--ui-side-panel-away)*-100%)_0]",
          right:
            "inset-y-0 right-0 w-full touch-pan-y border-l pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] [translate:calc(var(--ui-side-panel-away)*100%)_0]",
          top: "top-0 right-(--ui-panel-right,0px) left-(--ui-panel-left,0px) touch-pan-x border-b pt-[env(safe-area-inset-top)] [translate:0_calc(var(--ui-side-panel-away)*-100%)]",
          bottom:
            "right-(--ui-panel-right,0px) bottom-0 left-(--ui-panel-left,0px) touch-pan-x border-t pb-[env(safe-area-inset-bottom)] [translate:0_calc(var(--ui-side-panel-away)*100%)]",
        },
      },
      compoundVariants: [
        {
          side: ["left", "right"],
          size: "sm",
          class: "sm:w-[min(20rem,85vw)]",
        },
        {
          side: ["left", "right"],
          size: "md",
          class: "sm:w-[min(30rem,85vw)] lg:w-[min(30rem,40vw)]",
        },
        {
          side: ["left", "right"],
          size: "lg",
          class: "sm:w-[min(40rem,85vw)] lg:w-[min(40rem,50vw)]",
        },
        { side: ["top", "bottom"], size: "sm", class: "h-[min(12rem,35dvh)]" },
        { side: ["top", "bottom"], size: "md", class: "h-[min(20rem,50dvh)]" },
        { side: ["top", "bottom"], size: "lg", class: "h-[min(32rem,70dvh)]" },
      ],
      defaultVariants: { size: "md", side: "right" },
    }),
    /** Where one along the top or bottom is held. */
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
    header: {
      base: [modalLook.look.header.base, "touch-none"],
    },
    title: modalLook.look.title,
    close: modalLook.look.close,
    description: modalLook.look.description,
    body: modalLook.look.body,
    footer: modalLook.look.footer,
  },
  motion: {
    root: {
      enter: { spring: CALM },
      exit: { spring: CALM },
    },
    bar: { dragging: { scale: 1.15, spring: "touch" } },
    ...modalLook.motion,
  },
  draw: modalLook.draw,
});
