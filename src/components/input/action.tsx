import type { ReactNode } from "react";

import { usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface ActionProps {
  readonly children: ReactNode;
  readonly disabled: boolean;
  readonly label: string;
  readonly onPress: () => void;
  readonly parts: ComponentModel<"action", string, "focused">;
  readonly present?: boolean;
}

/** A button in the box. A pointer leaves focus in the text. */
export function Action({
  children,
  disabled,
  label,
  onPress,
  parts,
  present,
}: ActionProps) {
  const press = usePress();
  return (
    <Part
      {...press.props}
      aria-label={label}
      as="button"
      disabled={disabled}
      focused={press.focused}
      hovered={press.hovered}
      of={parts}
      onClick={onPress}
      onMouseDown={(event) => event.preventDefault()}
      part="action"
      present={present}
      pressed={press.pressed}
      states={{ focused: press.focused }}
      type="button"
    >
      {children}
    </Part>
  );
}
