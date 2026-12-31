import { defineRecipe } from "@omerdlw/core/recipes";

import { Check, defineComponent, optionLook, Ring } from "../../system";
import { Chevron, Search } from "./icons";

const root = defineRecipe({
  base: [
    "relative inline-flex max-w-full cursor-pointer items-center justify-between font-medium whitespace-nowrap select-none",
    "bg-ui-control text-ui-foreground ring-1 ring-ui-border ring-inset",
    "transition-[color,background-color,box-shadow] duration-200 data-hovered:bg-ui-control-hover data-hovered:ring-ui-border-strong data-open:bg-ui-control-hover data-open:ring-ui-border-strong",
    "data-invalid:ring-ui-danger",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "h-ui-xs gap-1 rounded-ui-xs pr-1.5 pl-2.5 text-ui-xs",
      sm: "h-ui-sm gap-1.5 rounded-ui-sm pr-2 pl-3 text-ui-sm",
      md: "h-ui-md gap-2 rounded-ui-md pr-3 pl-4 text-ui-md",
      lg: "h-ui-lg gap-2.5 rounded-ui-lg pr-3.5 pl-5 text-ui-lg",
    },
    shape: { rounded: "", pill: "rounded-full" },
    width: { auto: "", full: "w-full" },
  },
  defaultVariants: { size: "md", shape: "rounded", width: "auto" },
});

const popup = defineRecipe({
  base: [
    "flex max-h-[min(20rem,var(--ui-room))] max-w-[calc(100vw-1rem)] min-w-[max(var(--ui-anchor-width),var(--ui-select-width,0px))] flex-col overflow-hidden border-0 p-0",
    "bg-ui-overlay text-ui-foreground shadow-xl ring-1 ring-ui-border",
    "origin-top select-none data-[side=top]:origin-bottom data-[side=top]:flex-col-reverse",
  ],
  variants: {
    size: {
      xs: "rounded-[calc(var(--radius-ui-xs)+4px)]",
      sm: "rounded-[calc(var(--radius-ui-sm)+4px)]",
      md: "rounded-[calc(var(--radius-ui-md)+4px)]",
      lg: "rounded-[calc(var(--radius-ui-lg)+4px)]",
    },
  },
  defaultVariants: { size: "md" },
});

const list = defineRecipe({
  base: "relative isolate flex min-h-0 flex-col overflow-y-auto overscroll-contain p-1 transition-opacity duration-200 data-loading:opacity-50",
});

/** Many names have a width of their own, or the button would grow with each. */
const value = defineRecipe({
  base: "min-w-0 truncate data-empty:text-ui-foreground-muted data-many:flex data-many:items-center data-many:gap-2 data-many:self-stretch",
  variants: { width: { auto: "data-many:max-w-56", full: "data-many:flex-1" } },
  defaultVariants: { width: "auto" },
});

const search = defineRecipe({
  base: "flex shrink-0 items-center border-b border-ui-border text-ui-foreground-muted in-data-[side=top]:border-t in-data-[side=top]:border-b-0",
  variants: {
    size: {
      xs: "h-ui-xs gap-1.5 px-3 text-ui-xs",
      sm: "h-ui-sm gap-2 px-3.5 text-ui-sm",
      md: "h-ui-md gap-2.5 px-4 text-ui-md",
      lg: "h-ui-lg gap-3 px-5 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const empty = defineRecipe({
  base: "block text-center text-ui-foreground-muted",
  variants: {
    size: {
      xs: "px-3 pt-1 pb-3 text-ui-xs",
      sm: "px-3.5 pt-2 pb-4 text-ui-sm",
      md: "px-4 pt-3 pb-5 text-ui-md",
      lg: "px-5 pt-4 pb-6 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const failed = defineRecipe({
  base: "flex items-center justify-between text-ui-foreground-muted",
  variants: {
    size: {
      xs: "gap-2 py-1.5 pr-1.5 pl-3 text-ui-xs",
      sm: "gap-2.5 py-2 pr-2 pl-3.5 text-ui-sm",
      md: "gap-3 py-2.5 pr-2.5 pl-4 text-ui-md",
      lg: "gap-4 py-3 pr-3 pl-5 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const highlight = defineRecipe({
  base: "pointer-events-none absolute bg-ui-control-hover",
  variants: {
    size: {
      xs: "rounded-ui-xs",
      sm: "rounded-ui-sm",
      md: "rounded-ui-md",
      lg: "rounded-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

const option = defineRecipe({
  base: "relative z-1 flex shrink-0 cursor-pointer items-center justify-between whitespace-nowrap aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  variants: {
    size: {
      xs: "min-h-ui-xs gap-3 pr-1.5 pl-2 text-ui-xs",
      sm: "min-h-ui-sm gap-4 pr-2 pl-2.5 text-ui-sm",
      md: "min-h-ui-md gap-5 pr-2.5 pl-3 text-ui-md",
      lg: "min-h-ui-lg gap-6 pr-3 pl-4 text-ui-lg",
    },
  },
  defaultVariants: { size: "md" },
});

export const select = defineComponent({
  name: "select",
  states: ["invalid", "loading", "open", "selected", "active"],
  look: {
    root,
    value,
    names: {
      base: "flex h-full min-w-0 flex-wrap content-start overflow-hidden",
    },
    name: { base: "flex h-full max-w-full min-w-0 items-center" },
    count: { base: "shrink-0 text-ui-foreground-muted tabular-nums" },
    chevron: { base: "inline-flex shrink-0 text-ui-foreground-muted" },
    popup,
    search,
    input: {
      base: "h-full min-w-0 flex-1 bg-transparent text-ui-foreground outline-none select-text placeholder:text-ui-foreground-muted pointer-coarse:text-[max(1rem,1em)]",
    },
    empty,
    failed,
    list,
    highlight,
    option,
    ...optionLook,
  },
  motion: {
    root: { press: { scale: 0.98, spring: "touch" } },
    chevron: { open: { rotate: 180, spring: "snappy" } },
    popup: {
      enter: { opacity: 0, scale: 0.95, spring: "touch" },
      exit: { opacity: 0, scale: 0.97, spring: { duration: 0.15, bounce: 0 } },
    },
    highlight: { move: { spring: { duration: 0.15, bounce: 0 } } },
  },
  draw: { chevron: Chevron, check: Check, loading: Ring, search: Search },
});
