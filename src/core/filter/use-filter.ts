import { type RefObject, useEffect } from "react";

import { type Allowed, allows, cleaned } from "./filter";

function insertInto(field: HTMLInputElement, text: string): string {
  const { selectionEnd, selectionStart, value } = field;
  const from = selectionStart ?? value.length;
  return value.slice(0, from) + text + value.slice(selectionEnd ?? from);
}

/** Past the app's framework, which then hears of it as if it had been typed. */
export function write(field: HTMLInputElement, value: string): void {
  const own = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  );
  own?.set?.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Refuses text before it is written, so nothing flashes and undo still works. */
export function useFilter(
  field: RefObject<HTMLInputElement | null>,
  allowed: Allowed | undefined,
  /** Saves what it can of pasted text. */
  clean: (allowed: Allowed, text: string) => string = cleaned,
): void {
  useEffect(() => {
    const input = field.current;
    if (!input || allowed === undefined) return;
    let before = input.value;

    const onBeforeInput = (event: InputEvent) => {
      if (event.isComposing || event.data === null) return;
      if (allows(allowed, insertInto(input, event.data))) return;
      event.preventDefault();
      if (event.inputType === "insertText") return;
      const text = clean(allowed, event.data);
      if (text !== "" && allows(allowed, insertInto(input, text)))
        document.execCommand("insertText", false, text);
    };
    const onCompositionStart = () => {
      before = input.value;
    };
    const onCompositionEnd = () => {
      if (!allows(allowed, input.value)) write(input, before);
    };

    input.addEventListener("beforeinput", onBeforeInput);
    input.addEventListener("compositionstart", onCompositionStart);
    input.addEventListener("compositionend", onCompositionEnd);
    return () => {
      input.removeEventListener("beforeinput", onBeforeInput);
      input.removeEventListener("compositionstart", onCompositionStart);
      input.removeEventListener("compositionend", onCompositionEnd);
    };
  }, [allowed, clean, field]);
}
