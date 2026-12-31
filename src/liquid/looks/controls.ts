import {
  button,
  codeInput,
  input,
  numberInput,
  select,
  textarea,
} from "../../components";
import { defineTheme, type Theme } from "../../system";

const GLASS =
  "relative ui-glass-sheer ui-glass-rim shadow-[var(--ui-glass-sheen),var(--ui-glass-shadow)] ring-0";
const CLEAR =
  "bg-(--ui-glass-tint) data-hovered:bg-(--ui-glass-tint-hover) data-invalid:ring-1";
/** Lit in its own colour, at full strength. */
const CHOSEN = "ui-glass-lit";
const FIELD = `${GLASS} ${CLEAR} ui-glass-touch ui-glass-field`;
const TYPED = `${FIELD} data-focused:bg-(--ui-glass-tint-hover) data-focused:ring-1`;

/** What a hand uses. The touch layer moves it, so a pose of ours would be a second hand. */
export const controls: readonly Theme[] = [
  defineTheme(button, {
    look: {
      root: {
        base: "ui-glass-touch",
        variants: {
          intent: {
            neutral: `${GLASS} ${CLEAR}`,
            primary: `${GLASS} ${CHOSEN} bg-(--ui-glass-chosen) data-hovered:bg-(--ui-glass-chosen-hover)`,
            danger: `${GLASS} bg-[color-mix(in_oklab,var(--color-ui-danger)_4%,var(--ui-glass-tint-floating))] data-hovered:bg-[color-mix(in_oklab,var(--color-ui-danger)_8%,var(--ui-glass-tint-hover))]`,
          },
        },
      },
    },
    motion: { root: { press: false } },
  }),
  defineTheme(input, { look: { root: TYPED } }),
  defineTheme(textarea, { look: { box: TYPED } }),
  defineTheme(numberInput, { look: { root: TYPED } }),
  defineTheme(select, {
    look: { root: `${FIELD} data-open:bg-(--ui-glass-tint-hover)` },
    motion: { root: { press: false } },
  }),
  defineTheme(codeInput, {
    look: {
      slot: `${GLASS} ${CLEAR} data-active:bg-(--ui-glass-tint-hover) data-active:ring-2`,
    },
  }),
];
