import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";

const root = defineRecipe({
  base: "relative block shrink-0",
  variants: {
    size: { xs: "", sm: "", md: "", lg: "" },
    shape: { bar: "w-full overflow-hidden rounded-full", ring: "-rotate-90" },
  },
  compoundVariants: [
    { size: "xs", shape: "bar", class: "h-0.5" },
    { size: "sm", shape: "bar", class: "h-1" },
    { size: "md", shape: "bar", class: "h-1.5" },
    { size: "lg", shape: "bar", class: "h-2.5" },
    { size: "xs", shape: "ring", class: "size-4" },
    { size: "sm", shape: "ring", class: "size-5" },
    { size: "md", shape: "ring", class: "size-8" },
    { size: "lg", shape: "ring", class: "size-12" },
    {
      shape: "ring",
      class: "data-waiting:animate-spin data-calm:animate-none",
    },
  ],
  defaultVariants: { size: "md", shape: "bar" },
});

const track = defineRecipe({
  base: "",
  variants: {
    shape: {
      bar: "absolute inset-0 bg-ui-control-active",
      ring: "stroke-ui-control-active",
    },
  },
  defaultVariants: { shape: "bar" },
});

const fill = defineRecipe({
  base: "data-waiting:data-calm:animate-pulse",
  variants: {
    shape: {
      bar: [
        "absolute inset-y-0 start-0 w-[calc(var(--ui-progress-level)*100%)] rounded-full bg-ui-primary rtl:[--ui-way:-1]",
        "data-waiting:w-2/5 data-waiting:animate-ui-sweep data-waiting:data-calm:w-full",
      ],
      ring: [
        "stroke-ui-primary transition-opacity duration-200 data-empty:opacity-0 [stroke-dasharray:calc(var(--ui-progress-level)*1px)_2px]",
        "data-waiting:[stroke-dasharray:0.25px_2px]",
      ],
    },
  },
  defaultVariants: { shape: "bar" },
});

export const progress = defineComponent({
  name: "progress",
  states: ["empty", "waiting", "complete"],
  look: { root, track, fill },
  motion: { fill: { move: { spring: "smooth" } } },
  draw: {},
});
