import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Star } from "./star";

const root = defineRecipe({
  base: [
    "relative isolate inline-flex w-fit touch-pan-y rounded-ui-xs select-none",
    "[&:not([role=img],[data-disabled])]:cursor-pointer",
    "outline-0 outline-ui-ring data-focused:outline-2 data-focused:outline-offset-2",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    size: {
      xs: "text-[0.875rem]",
      sm: "text-[1.125rem]",
      md: "text-[1.5rem]",
      lg: "text-[2rem]",
    },
  },
  defaultVariants: { size: "md" },
});

/** Each star is drawn as far as the level has passed it. */
export const rating = defineComponent({
  name: "rating",
  states: ["filled", "active", "invalid", "disabled"],
  look: {
    root,
    star: {
      base: "relative grid size-[1.2em] shrink-0 place-items-center p-[0.1em]",
    },
    empty: {
      base: "size-full text-ui-foreground opacity-15 transition-[color,opacity] duration-200 [grid-area:1/1] data-invalid:text-ui-danger data-invalid:opacity-35",
    },
    fill: {
      base: [
        "size-full text-ui-rating [grid-area:1/1]",
        "[clip-path:inset(0_calc(100%-clamp(0,var(--ui-rating-level)-var(--ui-rating-star),1)*100%)_0_0)]",
        "rtl:[clip-path:inset(0_0_0_calc(100%-clamp(0,var(--ui-rating-level)-var(--ui-rating-star),1)*100%))]",
      ],
    },
  },
  motion: {
    star: {
      active: { scale: 1.16, spring: "snappy" },
      press: { scale: 0.92, spring: "touch" },
    },
    fill: { move: { spring: "touch" } },
  },
  draw: { star: Star },
});
