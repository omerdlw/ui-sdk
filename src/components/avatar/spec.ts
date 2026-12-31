import { defineRecipe } from "@omerdlw/core/recipes";

import { defineComponent } from "../../system";
import { Person } from "./person";

const root = defineRecipe({
  base: "@container relative isolate inline-block shrink-0 overflow-hidden bg-ui-control align-middle select-none",
  variants: {
    size: {
      xs: "size-ui-xs rounded-ui-xs",
      sm: "size-ui-sm rounded-ui-sm",
      md: "size-ui-md rounded-ui-md",
      lg: "size-ui-lg rounded-ui-lg",
    },
    shape: { rounded: "", pill: "rounded-full" },
  },
  defaultVariants: { size: "md", shape: "pill" },
});

export const avatar = defineComponent({
  name: "avatar",
  states: ["loading", "failed"],
  look: {
    root,
    fallback: {
      base: "absolute inset-0 grid place-items-center text-[38cqw] leading-none font-medium text-ui-foreground-muted uppercase",
    },
    picture: { base: "relative block size-full object-cover" },
  },
  motion: {
    fallback: {
      enter: { opacity: 0, scale: 0.9, spring: "touch" },
      exit: { opacity: 0, delay: 0.3, spring: "touch" },
    },
    picture: { loading: { opacity: 0, scale: 1.12, spring: "smooth" } },
  },
  draw: { fallback: Person },
});
