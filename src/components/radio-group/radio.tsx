import type { ComponentProps, ReactNode } from "react";

import { usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface RadioProps extends Omit<ComponentProps<"input">, "type"> {
  readonly parts: ComponentModel<
    "dot" | "label" | "option" | "ring",
    string,
    "disabled" | "selected"
  >;
  readonly label: ReactNode;
  readonly disabled: boolean;
  readonly checked: boolean;
}

export function Radio({ label, parts, ...element }: RadioProps) {
  const { checked, disabled } = element;
  const press = usePress({ blocked: disabled, enter: false });
  const part = {
    focused: press.focused,
    hovered: press.hovered && !disabled,
    of: parts,
    pressed: press.pressed,
    states: { disabled, selected: checked },
  } as const;

  return (
    <Part {...press.props} {...part} as="label" part="option">
      <Part {...part} part="ring">
        <input
          {...element}
          className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
          type="radio"
        />
        <Part aria-hidden of={parts} part="dot" present={checked} />
      </Part>
      <Part {...part} part="label">
        {label}
      </Part>
    </Part>
  );
}
