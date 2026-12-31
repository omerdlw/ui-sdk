import { createCn, joinClasses } from "@omerdlw/core/recipes";

/** One scale for height, radius and text. */
export const SIZES = ["xs", "sm", "md", "lg"] as const;
export type Size = (typeof SIZES)[number];

const steps = SIZES.map((size) => `ui-${size}`);

const merge = createCn({
  theme: { radius: steps, spacing: steps },
  classGroups: { "font-size": steps.map((step) => `text-${step}`) },
});

/** What marks a class as a default of the SDK (`styles.css`). */
const DEFAULT = "ui:";

/**
 * A default and a product's class conflict as two plain classes would, so the
 * mark is put aside while they are merged. Where the merger knows neither name,
 * both stay and the default, weighing nothing, loses.
 */
export function cn(...inputs: Parameters<typeof merge>): string {
  const marked = new Map<string, boolean>();
  const names = joinClasses(...inputs)
    .split(/\s+/)
    .map((word) => {
      const mine = word.startsWith(DEFAULT);
      const name = mine ? word.slice(DEFAULT.length) : word;
      marked.set(name, mine);
      return name;
    });
  return merge(names)
    .split(" ")
    .map((name) => (marked.get(name) ? DEFAULT + name : name))
    .join(" ");
}
