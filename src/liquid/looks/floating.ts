import {
  carousel,
  dialog,
  drawer,
  menu,
  popover,
  select,
  sidePanel,
  toaster,
  tooltip,
} from "../../components";
import { defineTheme, type Theme } from "../../system";

const SHEET = "ui-glass bg-(--ui-glass-tint) ring-0";
const PANE = `${SHEET} ui-glass-rim shadow-[var(--ui-glass-sheen),var(--ui-glass-shadow-floating)]`;

export const floating: readonly Theme[] = [
  defineTheme(menu, { look: { root: PANE } }),
  defineTheme(select, { look: { popup: PANE } }),
  defineTheme(dialog, { look: { panel: PANE } }),
  defineTheme(drawer, { look: { panel: PANE } }),
  defineTheme(sidePanel, { look: { root: PANE } }),
  defineTheme(toaster, { look: { toast: `relative ${PANE}` } }),
  defineTheme(tooltip, { look: { root: `${PANE} text-ui-foreground` } }),
  /** It scrolls itself, and would take a drawn rim along. */
  defineTheme(popover, {
    look: { root: `${SHEET} shadow-(--ui-glass-shadow-edged)` },
  }),
  defineTheme(carousel, {
    look: {
      arrow: `${PANE} ui-glass-touch data-hovered:bg-(--ui-glass-tint-hover)`,
      dots: "ui-glass-sheer bg-(--ui-glass-tint) ui-glass-rim rounded-full px-2 py-1.5",
      dot: "bg-ui-foreground/35",
    },
    motion: { arrow: { press: false } },
  }),
];
