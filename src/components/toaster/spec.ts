import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent, Ring } from "../../system";
import { Alert, Close, Done } from "./icons";

const root = defineRecipe({
  base: "pointer-events-none fixed inset-auto m-0 flex max-h-dvh w-[min(24rem,100vw)] flex-col overflow-visible border-0 bg-transparent px-4 py-2 text-ui-foreground outline-none",
  variants: {
    side: {
      top: "top-[env(safe-area-inset-top)] flex-col-reverse",
      bottom: "bottom-[env(safe-area-inset-bottom)]",
    },
    align: {
      start: "left-0 rtl:right-0 rtl:left-auto",
      center: "left-1/2 -translate-x-1/2",
      end: "right-0 rtl:right-auto rtl:left-0",
    },
  },
  defaultVariants: { side: "bottom", align: "end" },
});

export const toaster = defineComponent({
  name: "toaster",
  states: ["dragging"],
  look: {
    root,
    /** The room a toast has: opened for it, and closed behind it. */
    row: {
      base: "grid shrink-0 grid-rows-[1fr] transition-[grid-template-rows] ease-out data-leaving:grid-rows-[0fr] starting:grid-rows-[0fr]",
    },
    toast: {
      base: [
        "pointer-events-auto my-1 flex touch-pan-y items-start gap-3 rounded-ui-lg p-3.5 text-ui-md select-none",
        "bg-ui-overlay text-ui-foreground shadow-xl ring-1 ring-ui-border",
        "[translate:calc(var(--ui-toast-away)*100%)_0]",
      ],
    },
    icon: {
      base: "mt-px inline-flex shrink-0 text-[1.1em] text-ui-foreground-muted data-[intent=danger]:text-ui-danger data-[intent=success]:text-ui-foreground",
    },
    words: { base: "grid min-w-0 flex-1 gap-0.5" },
    title: { base: "font-medium text-pretty wrap-break-word" },
    description: {
      base: "text-ui-sm text-pretty wrap-break-word text-ui-foreground-muted",
    },
    action: { base: "-my-0.5 shrink-0" },
    close: {
      base: [
        "relative inline-flex shrink-0 cursor-pointer rounded-ui-xs p-0.5 text-ui-foreground-muted transition-colors duration-200 data-hovered:text-ui-foreground",
        "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2 after:absolute after:-inset-2",
      ],
    },
  },
  motion: {
    toast: {
      enter: { opacity: 0, scale: 0.94, spring: "snappy" },
      exit: { opacity: 0, scale: 0.96, spring: { duration: 0.2, bounce: 0 } },
      move: { spring: "touch" },
    },
    close: { press: { scale: 0.88, spring: "touch" } },
  },
  draw: { close: Close, danger: Alert, loading: Ring, success: Done },
});
