import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
} from "react";

import { type Placement, useAnchor, useOutside } from "../overlay";
import { useValue } from "../value";

export interface PopupOptions extends Omit<Placement, "least"> {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  /** What gets focus first; the popup itself when left out. */
  readonly focus?: RefObject<HTMLElement | null>;
}

interface PopupElements {
  readonly trigger: RefObject<HTMLElement | null>;
  readonly popup: RefObject<HTMLElement | null>;
}

/**
 * Something that opens beside its trigger and takes focus. The page stays
 * free: a press outside, Escape or focus that goes on closes it.
 */
export function usePopup({
  align,
  defaultOpen = false,
  focus,
  onOpenChange,
  open: held,
  popup,
  side,
  trigger,
}: PopupElements & PopupOptions) {
  const id = useId();
  const [open, change] = useValue({
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    value: held,
  });
  const close = () => change(false);

  useOutside(open, [trigger, popup], close);
  useAnchor(open, trigger, popup, { align, side });

  const first = useRef(focus);
  useLayoutEffect(() => {
    first.current = focus;
  });
  useLayoutEffect(() => {
    const node = popup.current;
    const from = trigger.current;
    if (!open || !node) return;
    (first.current?.current ?? node).focus({ preventScroll: true });
    /** However it closes, focus it held goes back. Hidden, it has lost it. */
    return () => {
      const { activeElement, body } = document;
      if (activeElement === body || node.contains(activeElement))
        from?.focus({ preventScroll: true });
    };
  }, [open, popup, trigger]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open || event.key !== "Escape" || event.defaultPrevented) return;
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  };

  return {
    close,
    open,
    popupId: `${id}popup`,
    popupProps: {
      onBlur: ({ relatedTarget }: FocusEvent) => {
        if (!relatedTarget || !open) return;
        const inside = [trigger, popup].some(({ current }) =>
          current?.contains(relatedTarget),
        );
        if (!inside) close();
      },
      onKeyDown,
      tabIndex: -1,
    },
    triggerId: `${id}trigger`,
    triggerProps: {
      "aria-controls": open ? `${id}popup` : undefined,
      "aria-expanded": open,
      onClick: (event: { defaultPrevented: boolean }) => {
        if (!event.defaultPrevented) change(!open);
      },
      onKeyDown,
    },
  };
}
