import { defineRecipe } from "@omerdlw/core/recipes";

/** What every list of options has in common. */
export const optionLook = {
  group: {
    base: "flex shrink-0 flex-col gap-[inherit] not-first:mt-1 not-last:mb-1",
  },
  heading: defineRecipe({
    base: "shrink-0 truncate font-medium text-ui-foreground-muted",
    variants: {
      size: {
        xs: "px-2 pt-1.5 pb-1 text-ui-xs",
        sm: "px-2.5 pt-1.5 pb-1 text-ui-xs",
        md: "px-3 pt-2 pb-1 text-ui-sm",
        lg: "px-4 pt-2.5 pb-1.5 text-ui-sm",
      },
    },
    defaultVariants: { size: "md" },
  }),
  words: { base: "grid min-w-0 py-1.5" },
  label: { base: "inline-flex min-w-0 items-center gap-2 truncate" },
  description: defineRecipe({
    base: "max-w-80 text-pretty whitespace-normal text-ui-foreground-muted",
    variants: {
      size: {
        xs: "text-ui-xs",
        sm: "text-ui-xs",
        md: "text-ui-sm",
        lg: "text-ui-md",
      },
    },
    defaultVariants: { size: "md" },
  }),
  check: { base: "inline-flex w-[1.15em] shrink-0" },
};
