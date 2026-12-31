import { type ReactElement, type ReactNode, useRef } from "react";

import {
  mergeRefs,
  type PopupOptions,
  showOnTop,
  sizeTrigger,
  Slot,
  usePopup,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { popover } from "./spec";

type Spec = typeof popover;

export type PopoverProps = VariantsOf<Spec> &
  PopupOptions & {
    /** The button that opens it: one element that takes a ref and its props. */
    readonly children: ReactElement;
    /** Anything; a function is given what closes it. */
    readonly content: ReactNode | ((close: () => void) => ReactNode);
    /** Its name; the button's words when left out. */
    readonly "aria-label"?: string;
    readonly className?: string;
    /** Classes per part, on top of the product's theme. */
    readonly look?: LookProp<Spec>;
    /** Motion per part, on top of the product's theme; `false` turns it off. */
    readonly motion?: MotionProp<Spec>;
  };

export function Popover({
  "aria-label": name,
  align = "start",
  children,
  className,
  content,
  look,
  motion,
  size,
  ...options
}: PopoverProps) {
  const anchor = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const { close, open, ...popup } = usePopup({
    ...options,
    align,
    popup: surface,
    trigger: anchor,
  });
  const parts = useComponent(popover, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { size },
  });
  const { props } = children as ReactElement<{ id?: string }>;
  const triggerId = props.id ?? popup.triggerId;

  return (
    <>
      <Slot
        {...sizeTrigger(children, size)}
        {...popup.triggerProps}
        aria-haspopup="dialog"
        id={triggerId}
        ref={anchor}
      >
        {children}
      </Slot>
      <Part
        {...popup.popupProps}
        aria-label={name}
        aria-labelledby={name === undefined ? triggerId : undefined}
        as="div"
        id={popup.popupId}
        inert={!open}
        of={parts}
        part="root"
        popover="manual"
        present={open}
        ref={mergeRefs<HTMLDivElement>(surface, showOnTop)}
        role="dialog"
      >
        {typeof content === "function" ? content(close) : content}
      </Part>
    </>
  );
}
