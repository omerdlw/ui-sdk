import { type FocusEvent, useEffect, useState } from "react";

import { isKeyboardFocus, watchModality } from "./modality";

export interface FocusRingProps {
  onBlur: () => void;
  onFocus: (event: FocusEvent) => void;
}

export interface FocusRing {
  /** Focused by the keyboard, so the place has to be shown. */
  readonly focused: boolean;
  readonly props: FocusRingProps;
}

/**
 * Stands in for `:focus-visible`, which browsers also apply when a script
 * focuses an element on behalf of the pointer.
 */
export function useFocusRing(): FocusRing {
  const [focused, setFocused] = useState(false);
  useEffect(watchModality, []);

  return {
    focused,
    props: {
      onBlur: () => setFocused(false),
      onFocus: ({ currentTarget }) =>
        setFocused(isKeyboardFocus(currentTarget)),
    },
  };
}
