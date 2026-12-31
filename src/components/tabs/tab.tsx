import type { ReactNode } from "react";

import { mergeProps, type RovingProps, usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface TabProps {
  readonly controls: string | undefined;
  readonly disabled: boolean;
  readonly id: string;
  readonly label: ReactNode;
  readonly onChoose: () => void;
  readonly parts: ComponentModel<"label" | "tab" | "thumb", string, "selected">;
  readonly roving: RovingProps;
  readonly selected: boolean;
  /** Draws the marker in place until the page has been measured. */
  readonly marked: boolean;
  readonly value: string;
}

export function Tab({
  controls,
  disabled,
  id,
  label,
  marked,
  onChoose,
  parts,
  roving,
  selected,
  value,
}: TabProps) {
  const press = usePress();
  const { ref, ...keys } = roving;
  return (
    <Part
      {...mergeProps(keys, press.props)}
      aria-controls={controls}
      aria-selected={selected}
      as="button"
      data-value={value}
      disabled={disabled}
      focused={press.focused}
      hovered={press.hovered}
      id={id}
      of={parts}
      onClick={onChoose}
      part="tab"
      ref={ref}
      role="tab"
      states={{ selected }}
      type="button"
    >
      {marked && <Part aria-hidden of={parts} part="thumb" />}
      <Part of={parts} part="label" pressed={press.pressed}>
        {label}
      </Part>
    </Part>
  );
}
