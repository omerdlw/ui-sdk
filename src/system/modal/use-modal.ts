import { useOverlay } from "@omerdlw/core/hooks";
import {
  type KeyboardEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";

import { useScrollLock } from "../../core";

export interface ModalOptions {
  readonly open: boolean;
  readonly dismissible: boolean;
  readonly onClose: () => void;
  /** What gets focus first; the panel itself when left out. */
  readonly focus: RefObject<HTMLElement | null> | undefined;
}

/**
 * The browser's own dialog: it holds focus, closes the page behind it and
 * gives focus back. While it leaves, it is only a popover, so the page is free
 * at once.
 */
export function useModal({ dismissible, focus, onClose, open }: ModalOptions) {
  const dialog = useRef<HTMLDialogElement>(null);
  const target = useRef(focus);
  useLayoutEffect(() => {
    target.current = focus;
  });
  useScrollLock(open);
  /** Tells the framework the page is covered, so its shortcuts stand back. */
  useOverlay(open);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (!open) {
      if (node.open) node.close();
      if (!node.matches(":popover-open")) node.showPopover();
      return;
    }
    if (node.matches(":popover-open")) node.hidePopover();
    if (!node.open) node.showModal();
    (target.current?.current ?? node).focus({ preventScroll: true });
  }, [open]);

  useLayoutEffect(() => {
    const node = dialog.current;
    return () => {
      if (node?.open) node.close();
    };
  }, []);

  const dismiss = () => {
    if (dismissible) onClose();
  };
  return {
    dialog,
    dismiss,
    props: {
      onCancel: (event: { preventDefault: () => void }) => {
        event.preventDefault();
        dismiss();
      },
      /** A browser may close it on its own, whatever the app wants. */
      onClose: () => {
        const node = dialog.current;
        if (!open || !node || node.open) return;
        node.showModal();
        dismiss();
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
        event.stopPropagation();
        if (event.defaultPrevented) return;
        event.preventDefault();
        dismiss();
      },
    },
  };
}
