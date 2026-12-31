import type { ReactNode } from "react";

import { mergeProps, usePress, useRepeat } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface StepButtonProps {
  readonly children: ReactNode;
  /** At a limit; it stays under the pointer and does nothing. */
  readonly closed: boolean;
  readonly label: string;
  readonly onStep: () => void;
  readonly part: "decrease" | "increase";
  readonly parts: ComponentModel<"decrease" | "icon" | "increase">;
}

/** Out of the Tab order: the arrows do the same from the text. */
export function StepButton({
  children,
  closed,
  label,
  onStep,
  part,
  parts,
}: StepButtonProps) {
  const press = usePress({ blocked: closed });
  const repeat = useRepeat(() => {
    if (!closed) onStep();
  });
  return (
    <Part
      {...mergeProps(repeat, press.props)}
      aria-disabled={closed || undefined}
      aria-label={label}
      as="button"
      hovered={press.hovered && !closed}
      of={parts}
      onMouseDown={(event) => event.preventDefault()}
      part={part}
      pressed={press.pressed}
      tabIndex={-1}
      type="button"
    >
      <Part of={parts} part="icon" pressed={press.pressed}>
        {children}
      </Part>
    </Part>
  );
}
