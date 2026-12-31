import type { MouseEvent } from "react";

const ACTS_ITSELF = "a, button, input, select, textarea";
/** What Tab would reach in a group, the likeliest first. */
const TAB_STOPS = [
  '[tabindex="0"]',
  "input:checked:enabled",
  "input:enabled, button:enabled",
];

const labelledBy = (id: string) =>
  id === ""
    ? null
    : document.querySelector<HTMLElement>(
        `[aria-labelledby~="${CSS.escape(id)}"]`,
      );

/**
 * A click on a label goes to its control, a group or a list included. One that
 * opens is only focused, as a native select is.
 */
export function focusLabelled(event: MouseEvent<HTMLLabelElement>): void {
  const label = event.currentTarget;
  if (event.defaultPrevented) return;
  if ((event.target as Element).closest(ACTS_ITSELF)) return;

  const labelled = labelledBy(label.id) ?? label.control;
  if (!labelled) return;
  if (labelled === label.control && labelled.role !== "combobox") {
    /** Safari presses it but leaves focus where it was. */
    labelled.focus();
    return;
  }
  event.preventDefault();
  const stop =
    labelled.tabIndex >= 0
      ? labelled
      : TAB_STOPS.map((one) => labelled.querySelector<HTMLElement>(one)).find(
          (found) => found !== null,
        );
  stop?.focus();
}
