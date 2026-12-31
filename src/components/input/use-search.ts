import type { KeyboardEvent, RefObject } from "react";

import { type TextValue, useText, write } from "../../core";

interface SearchOptions {
  readonly clearable: boolean;
  readonly defaultValue: TextValue;
  readonly value: TextValue;
}

/** Knows whether there is text to take away, and takes it. */
export function useSearch(
  control: RefObject<HTMLInputElement | null>,
  { clearable: open, ...held }: SearchOptions,
) {
  const { onInput, text } = useText(control, held);
  const clearable = open && text !== "";

  const clear = () => {
    if (!control.current) return;
    write(control.current, "");
    control.current.focus();
  };

  return {
    clear,
    clearable,
    props: {
      onInput,
      onKeyDown: (event: KeyboardEvent) => {
        if (!clearable || event.key !== "Escape") return;
        if (event.defaultPrevented || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        clear();
      },
    },
  };
}
