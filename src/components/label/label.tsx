import type { ComponentProps, ReactNode } from "react";

import { focusLabelled, mergeProps } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { label } from "./spec";

type Spec = typeof label;

type LabelOwnProps = VariantsOf<Spec> & {
  readonly children?: ReactNode;
  /** Shows the mark; the control itself has to say it to the reader. */
  readonly required?: boolean;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type LabelProps = LabelOwnProps &
  Omit<ComponentProps<"label">, keyof LabelOwnProps>;

export function Label({
  children,
  className,
  disabled = false,
  invalid = false,
  look,
  motion,
  required = false,
  size,
  ...element
}: LabelProps) {
  const parts = useComponent(label, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled, invalid, required },
    variants: { size },
  });
  const Mark = parts.draw.mark;

  return (
    <Part
      {...mergeProps(element, { onClick: focusLabelled })}
      as="label"
      of={parts}
      part="root"
    >
      {children}
      <Part aria-hidden of={parts} part="mark" present={required}>
        <Mark />
      </Part>
    </Part>
  );
}
