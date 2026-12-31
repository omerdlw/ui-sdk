import {
  cloneElement,
  type HTMLAttributes,
  type ReactElement,
  type Ref,
} from "react";

import { mergeProps, mergeRefs } from "./props";

interface SlotProps extends HTMLAttributes<HTMLElement> {
  readonly children: ReactElement;
  readonly ref?: Ref<HTMLElement>;
}

/** Gives its props and ref to its one child, beside the child's own. */
export function Slot({ children, ref, ...props }: SlotProps) {
  const child = children as ReactElement<Partial<SlotProps>>;
  return cloneElement(child, {
    ...mergeProps(child.props, props),
    ref: mergeRefs(ref, child.props.ref),
  });
}
