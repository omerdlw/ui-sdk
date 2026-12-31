import { Close } from "./close";

/** What every panel over the page has in common. */
export const modalLook = {
  draw: { close: Close },
  look: {
    header: { base: "flex shrink-0 items-start gap-4 p-5 pb-0 last:pb-5" },
    title: {
      base: "m-0 min-w-0 flex-1 text-ui-lg font-semibold text-balance wrap-break-word",
    },
    close: {
      base: [
        "-m-1 ml-auto inline-grid size-ui-sm shrink-0 cursor-pointer place-items-center rounded-full text-ui-foreground-muted transition-colors duration-200",
        "data-hovered:bg-ui-control-hover data-hovered:text-ui-foreground",
        "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2 rtl:mr-auto rtl:-ml-1",
      ],
    },
    description: {
      base: "m-0 shrink-0 px-5 pt-1.5 text-ui-md text-pretty text-ui-foreground-muted last:pb-5",
    },
    body: {
      base: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 text-ui-md data-bare:p-0",
    },
    footer: {
      base: "flex shrink-0 flex-wrap justify-end gap-2 p-5 [[data-part$=-body]+&]:pt-1",
    },
  },
  motion: { close: { press: { scale: 0.88, spring: "touch" } } },
} as const;
