import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Blank } from "./blank";

const root = defineRecipe({
  base: "relative isolate block overflow-hidden",
  variants: {
    fit: { cover: "", contain: "" },
    radius: {
      none: "",
      xs: "rounded-ui-xs",
      sm: "rounded-ui-sm",
      md: "rounded-ui-md",
      lg: "rounded-ui-lg",
    },
  },
  defaultVariants: { fit: "cover", radius: "md" },
});

const picture = defineRecipe({
  base: "relative block size-full",
  variants: { fit: { cover: "object-cover", contain: "object-contain" } },
  defaultVariants: { fit: "cover" },
});

export const image = defineComponent({
  name: "image",
  states: ["loading", "failed"],
  look: {
    root,
    placeholder: {
      base: "pointer-events-none absolute inset-0 before:absolute before:inset-0 before:animate-pulse before:bg-ui-control-active before:[animation-delay:400ms] motion-reduce:before:animate-none",
    },
    picture,
    fallback: {
      base: "absolute inset-0 grid place-items-center bg-ui-control text-ui-foreground-muted",
    },
  },
  motion: {
    picture: { loading: { opacity: 0, scale: 1.04, spring: "smooth" } },
    placeholder: { exit: { opacity: 0, delay: 0.3, spring: "touch" } },
    fallback: { enter: { opacity: 0, spring: "touch" } },
  },
  draw: { fallback: Blank },
});
