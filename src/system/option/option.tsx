import type { ComponentProps, ReactNode } from "react";

import { mergeProps, usePress } from "../../core";
import { Part } from "../part";
import type { ComponentModel } from "../theme";

interface OptionProps extends Omit<ComponentProps<"div">, "children"> {
  readonly parts: ComponentModel<
    "check" | "description" | "label" | "option" | "words",
    "check"
  >;
  readonly active: boolean;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly label: ReactNode;
  readonly description?: ReactNode;
}

/** One row of a list that is chosen from, whichever component holds the list. */
export function Option({
  active,
  description,
  disabled,
  label,
  parts,
  selected,
  ...element
}: OptionProps) {
  const press = usePress({ blocked: disabled });
  const part = {
    of: parts,
    pressed: press.pressed,
    states: { active, selected },
  } as const;
  const Check = parts.draw.check;
  const name = (
    <Part {...part} part="label">
      {label}
    </Part>
  );

  return (
    <Part
      {...mergeProps(element, press.props)}
      {...part}
      aria-disabled={disabled || undefined}
      aria-selected={selected}
      as="div"
      hovered={press.hovered}
      part="option"
      role="option"
    >
      {description == null ? (
        name
      ) : (
        <Part {...part} part="words">
          {name}
          <Part {...part} part="description">
            {description}
          </Part>
        </Part>
      )}
      <Part {...part} aria-hidden part="check">
        {selected && <Check />}
      </Part>
    </Part>
  );
}
