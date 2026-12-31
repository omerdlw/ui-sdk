import type { ComponentProps, ReactNode } from "react";

import { mergeProps, usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface SegmentProps extends Omit<ComponentProps<"button">, "children"> {
  readonly parts: ComponentModel<"label" | "segment" | "thumb">;
  /** Whether the thumb is over it; while dragging it need not be the value. */
  readonly selected: boolean;
  readonly label: ReactNode;
  /** Draws the thumb inside, for a page that has not been measured yet. */
  readonly holdsThumb: boolean;
}

export function Segment({
  holdsThumb,
  label,
  parts,
  selected,
  ...element
}: SegmentProps) {
  const press = usePress();
  const part = { of: parts, states: { selected } } as const;
  const gestures = { hovered: press.hovered, pressed: press.pressed };

  return (
    <Part
      {...mergeProps(element, press.props)}
      {...part}
      {...gestures}
      as="button"
      focused={press.focused}
      part="segment"
      role="radio"
      type="button"
    >
      {holdsThumb && <Part aria-hidden part="thumb" of={parts} />}
      <Part {...part} {...gestures} part="label">
        {label}
      </Part>
    </Part>
  );
}
