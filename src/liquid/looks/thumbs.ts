import { pagination, segmented, slider, tabs, toggle } from "../../components";
import { defineTheme, type Theme } from "../../system";

/** Under 16px the engine has no lens, so the smallest size stays solid. */
const sized = (glass: string) => ({
  variants: { size: { sm: glass, md: glass, lg: glass } },
  defaultVariants: { size: "md" },
});

/** Long enough to look through, as a round one is nearly all edge. */
const STOPS = {
  base: "aspect-auto shrink-0",
  variants: {
    size: {
      xs: "w-5 not-first:-ms-2",
      sm: "w-6.5 not-first:-ms-2.5",
      md: "w-8 not-first:-ms-3",
      lg: "w-9.5 not-first:-ms-4",
    },
  },
  defaultVariants: { size: "md" },
} as const;

const SWITCH =
  "ui-glass-clear ui-glass-loupe bg-(--ui-glass-thumb) shadow-(--ui-glass-shadow-knob) [--ui-glass-solid:var(--ui-glass-knob)] data-checked:bg-(--ui-glass-thumb) data-checked:[--ui-glass-solid:var(--ui-glass-knob-chosen,var(--color-ui-primary-foreground))]";

/** Until it is taller than its track by a third, as Apple's is. */
const SWELLS = {
  variants: {
    size: {
      sm: "[--ui-glass-swell:0.7]",
      md: "[--ui-glass-swell:0.63]",
      lg: "[--ui-glass-swell:0.59]",
    },
  },
  defaultVariants: { size: "md" },
} as const;

const SLIDER =
  "ui-glass-clear bg-(--ui-glass-thumb) [--ui-glass-solid:var(--ui-glass-knob)] [--ui-glass-swell:0.5]";

const REST =
  "ui-glass-solid bg-(--ui-glass-thumb) [--ui-glass-solid:var(--ui-glass-rest)]";

const DROP =
  "pointer-events-none absolute inset-0 z-3 ui-glass-clear ui-glass-drop bg-(--ui-glass-thumb) [--ui-glass-solid:transparent] [--ui-glass-shade:calc(var(--ui-glass-room)*0.45)]";
/** Words a drop lies over: they keep their size, as the lens has them keep it. */
const WORDS = "ui-glass-words";
const INK = "pointer-events-none absolute inset-0 ui-glass-ink";
/** How far a drop and its thumb spread past their place, on every side. */
const ROOM = {
  xs: "[--ui-glass-room:calc(var(--spacing-ui-xs)*0.2)]",
  sm: "[--ui-glass-room:calc(var(--spacing-ui-sm)*0.2)]",
  md: "[--ui-glass-room:calc(var(--spacing-ui-md)*0.2)]",
  lg: "[--ui-glass-room:calc(var(--spacing-ui-lg)*0.2)]",
} as const;

/** The chosen label has the accent, and what the drop passes takes it on. */
const INKED = "data-selected:text-(--ui-glass-accent)";

const inner = {
  variants: {
    size: {
      xs: `rounded-[calc(var(--radius-ui-xs)-2px+var(--ui-glass-grow))] ${ROOM.xs}`,
      sm: `rounded-[calc(var(--radius-ui-sm)-2px+var(--ui-glass-grow))] ${ROOM.sm}`,
      md: `rounded-[calc(var(--radius-ui-md)-2px+var(--ui-glass-grow))] ${ROOM.md}`,
      lg: `rounded-[calc(var(--radius-ui-lg)-2px+var(--ui-glass-grow))] ${ROOM.lg}`,
    },
    shape: { rounded: "", pill: "rounded-full" },
  },
  defaultVariants: { size: "md", shape: "rounded" },
} as const;

/** The same, in the wider room of a list of pages. */
const paged = {
  variants: {
    size: {
      xs: `rounded-[calc(var(--radius-ui-xs)-0.125rem+var(--ui-glass-grow))] ${ROOM.xs}`,
      sm: `rounded-[calc(var(--radius-ui-sm)-0.125rem+var(--ui-glass-grow))] ${ROOM.sm}`,
      md: `rounded-[calc(var(--radius-ui-md)-0.25rem+var(--ui-glass-grow))] ${ROOM.md}`,
      lg: `rounded-[calc(var(--radius-ui-lg)-0.25rem+var(--ui-glass-grow))] ${ROOM.lg}`,
    },
    shape: { rounded: "", pill: "rounded-full" },
  },
  defaultVariants: { size: "md", shape: "rounded" },
} as const;

const pill = {
  variants: {
    size: ROOM,
    variant: { line: "hidden", pill: "rounded-full" },
  },
  defaultVariants: { size: "md", variant: "line" },
} as const;

/** Solid at rest, a clear lens while they move. They swell by themselves. */
export const thumbs: readonly Theme[] = [
  defineTheme(toggle, {
    look: { stop: STOPS, thumb: { ...SWELLS, base: SWITCH } },
    motion: { thumb: { press: false } },
  }),
  defineTheme(slider, {
    look: {
      thumb: {
        base: "h-(--ui-slider-thumb-height) bg-(--ui-glass-knob) shadow-(--ui-glass-shadow-knob) ring-0",
        ...sized(SLIDER),
      },
    },
    motion: { thumb: { hover: false, press: false } },
  }),
  /** Its drop lies over the labels and bends them; the solid one under them clears. */
  defineTheme(segmented, {
    look: {
      thumb: { ...inner, base: `${REST} shadow-(--ui-glass-shadow-rest)` },
      ink: { ...inner, base: INK },
      lens: { ...inner, base: DROP },
      segment: INKED,
      label: WORDS,
    },
    motion: { thumb: { press: false } },
  }),
  /** In the colour of the main action until it is lifted. */
  defineTheme(pagination, {
    look: {
      thumb: {
        ...paged,
        base: "ui-glass-solid bg-(--ui-glass-thumb) [--ui-glass-solid:var(--ui-glass-chosen)]",
      },
      label: WORDS,
      ink: { ...paged, base: INK },
      lens: { ...paged, base: DROP },
    },
  }),
  defineTheme(tabs, {
    look: {
      thumb: {
        variants: {
          size: ROOM,
          variant: {
            pill: `${REST} rounded-full shadow-(--ui-glass-shadow-rest)`,
          },
        },
      },
      ink: { ...pill, base: INK },
      lens: { ...pill, base: DROP },
      tab: INKED,
      label: WORDS,
    },
  }),
];
