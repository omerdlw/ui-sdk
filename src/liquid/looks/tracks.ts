import {
  accordion,
  checkbox,
  listbox,
  pagination,
  progress,
  radioGroup,
  rating,
  segmented,
  slider,
  tabs,
  toggle,
} from "../../components";
import { defineTheme, type Theme } from "../../system";

/** Darker than glass, so that a pale thumb stands out in it. */
const GROOVE = "ui-glass-track bg-(--ui-glass-groove)";
/** A lens of its own, under what slides over it, which sees it as part of the page. */
const BED =
  "ui-glass-track ui-glass-bed bg-transparent shadow-(--ui-glass-shadow-edge) not-data-scrolls:overflow-visible";
/** Glass that holds what is chosen from. */
const SURFACE = "ui-glass-sheer bg-(--ui-glass-tint)";
const PLATE = `relative ${SURFACE} ui-glass-rim shadow-[var(--ui-glass-sheen),var(--ui-glass-shadow)]`;
const BOX = `relative ${SURFACE} ui-glass-rim ui-glass-lit data-hovered:bg-(--ui-glass-tint-hover)`;

/**
 * As much lower as its frame has room inside, so the frame stays as high, and
 * as wide as it is high.
 */
const PAGE = {
  variants: {
    size: {
      xs: "h-[calc(var(--spacing-ui-xs)-0.25rem)] min-w-[calc(var(--spacing-ui-xs)-0.25rem)] rounded-[calc(var(--radius-ui-xs)-0.125rem)]",
      sm: "h-[calc(var(--spacing-ui-sm)-0.25rem)] min-w-[calc(var(--spacing-ui-sm)-0.25rem)] rounded-[calc(var(--radius-ui-sm)-0.125rem)]",
      md: "h-[calc(var(--spacing-ui-md)-0.5rem)] min-w-[calc(var(--spacing-ui-md)-0.5rem)] rounded-[calc(var(--radius-ui-md)-0.25rem)]",
      lg: "h-[calc(var(--spacing-ui-lg)-0.5rem)] min-w-[calc(var(--spacing-ui-lg)-0.5rem)] rounded-[calc(var(--radius-ui-lg)-0.25rem)]",
    },
    shape: { rounded: "", pill: "rounded-full" },
  },
  defaultVariants: { size: "md", shape: "rounded" },
} as const;

export const tracks: readonly Theme[] = [
  defineTheme(segmented, { look: { root: BED } }),
  defineTheme(tabs, {
    look: {
      list: {
        base: BED,
        variants: { variant: { line: "rounded-ui-md", pill: "rounded-full" } },
        defaultVariants: { variant: "line" },
      },
    },
  }),
  defineTheme(listbox, {
    look: {
      root: `${SURFACE} shadow-(--ui-glass-shadow-edge) ring-0 data-invalid:ring-1`,
    },
  }),
  defineTheme(accordion, {
    look: { root: `${PLATE} rounded-ui-lg px-5` },
  }),
  defineTheme(pagination, {
    look: {
      list: {
        base: `${BED} gap-1`,
        variants: {
          size: {
            xs: "rounded-ui-xs p-0.5",
            sm: "rounded-ui-sm p-0.5",
            md: "rounded-ui-md p-1",
            lg: "rounded-ui-lg p-1",
          },
          shape: { rounded: "", pill: "rounded-full" },
        },
        defaultVariants: { size: "md", shape: "rounded" },
      },
      page: PAGE,
      arrow: PAGE,
      gap: {
        variants: {
          size: {
            xs: "h-[calc(var(--spacing-ui-xs)-0.25rem)] min-w-[calc(var(--spacing-ui-xs)-0.25rem)]",
            sm: "h-[calc(var(--spacing-ui-sm)-0.25rem)] min-w-[calc(var(--spacing-ui-sm)-0.25rem)]",
            md: "h-[calc(var(--spacing-ui-md)-0.5rem)] min-w-[calc(var(--spacing-ui-md)-0.5rem)]",
            lg: "h-[calc(var(--spacing-ui-lg)-0.5rem)] min-w-[calc(var(--spacing-ui-lg)-0.5rem)]",
          },
        },
        defaultVariants: { size: "md" },
      },
    },
  }),
  defineTheme(rating, { look: { empty: "opacity-35" } }),
  defineTheme(progress, {
    look: {
      track: {
        variants: { shape: { bar: `${GROOVE}`, ring: "" } },
        defaultVariants: { shape: "bar" },
      },
    },
  }),
  defineTheme(toggle, {
    look: {
      root: {
        variants: { size: { xs: "w-9", sm: "w-11.5", md: "w-14", lg: "w-16" } },
        defaultVariants: { size: "md" },
        base: `${GROOVE} ring-0 data-checked:bg-(--ui-glass-chosen) data-checked:data-hovered:bg-(--ui-glass-chosen)`,
      },
    },
  }),
  /** Long, with a long thumb: there is more to see through it. */
  defineTheme(slider, {
    look: {
      root: {
        variants: {
          size: {
            xs: "[--ui-slider-track:0.25rem] [--ui-slider-thumb-height:0.875rem] [--ui-slider-thumb:1.375rem]",
            sm: "[--ui-slider-track:0.375rem] [--ui-slider-thumb-height:1.125rem] [--ui-slider-thumb:1.75rem]",
            md: "[--ui-slider-track:0.5rem] [--ui-slider-thumb-height:1.5rem] [--ui-slider-thumb:2.375rem]",
            lg: "[--ui-slider-track:0.625rem] [--ui-slider-thumb-height:1.75rem] [--ui-slider-thumb:2.75rem]",
          },
          width: { auto: "w-80", full: "" },
        },
        defaultVariants: { size: "md", width: "auto" },
      },
      track: `${GROOVE} data-hovered:bg-(--ui-glass-groove)`,
    },
  }),
  defineTheme(checkbox, {
    look: {
      box: `${BOX} rounded-[36%] data-checked:bg-(--ui-glass-chosen) data-mixed:bg-(--ui-glass-chosen)`,
    },
  }),
  defineTheme(radioGroup, {
    look: {
      ring: `${BOX} data-selected:bg-(--ui-glass-chosen)`,
    },
  }),
];
