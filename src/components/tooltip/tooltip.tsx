import {
  type AriaAttributes,
  type ReactElement,
  type ReactNode,
  useId,
  useRef,
} from "react";

import {
  mergeRefs,
  type Placement,
  showOnTop,
  type Side,
  Slot,
  useAnchor,
  useHint,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { tooltip } from "./spec";

type Spec = typeof tooltip;

export type TooltipProps = VariantsOf<Spec> & {
  /** One element that takes a ref and passes its props on. */
  readonly children: ReactElement;
  /** Words only; nothing in a tooltip can be pressed. Empty shows none. */
  readonly content: ReactNode;
  /** Where it goes when there is room; else to the opposite side. */
  readonly side?: Side;
  readonly align?: Placement["align"];
  /** Milliseconds the pointer rests first. The keyboard never waits. */
  readonly delay?: number;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

const isEmpty = (content: ReactNode) =>
  content == null || content === "" || typeof content === "boolean";

export function Tooltip({
  align = "center",
  children,
  className,
  content,
  delay = 500,
  look,
  motion,
  side = "top",
  size,
}: TooltipProps) {
  const id = useId();
  const anchor = useRef<HTMLElement>(null);
  const popup = useRef<HTMLSpanElement>(null);
  const hint = useHint({ delay, disabled: isEmpty(content) });
  useAnchor(hint.open, anchor, popup, { align, side });

  const parts = useComponent(tooltip, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { size },
  });

  const { props } = children as ReactElement<AriaAttributes>;
  const described = [props["aria-describedby"], hint.open && id]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <Slot
        {...hint.trigger}
        aria-describedby={described || undefined}
        ref={anchor}
      >
        {children}
      </Slot>
      <Part
        {...hint.popup}
        id={id}
        of={parts}
        part="root"
        popover="manual"
        present={hint.open}
        ref={mergeRefs<HTMLSpanElement>(popup, showOnTop)}
        role="tooltip"
      >
        {content}
      </Part>
    </>
  );
}
