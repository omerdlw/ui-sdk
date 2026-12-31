type Modality = "keyboard" | "pointer";

let last: Modality | null = null;
let watching = false;

const onKey = (event: KeyboardEvent) => {
  if (!event.altKey && !event.ctrlKey && !event.metaKey) last = "keyboard";
};
const onPointer = () => {
  last = "pointer";
};

/** Listens once for the whole page, before anything can stop the event. */
export function watchModality(): void {
  if (watching) return;
  watching = true;
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("pointerdown", onPointer, true);
  window.addEventListener("mousedown", onPointer, true);
}

/** Whether focus that just arrived came by the keyboard. */
export const isKeyboardFocus = (element: Element): boolean =>
  last === null ? element.matches(":focus-visible") : last === "keyboard";
