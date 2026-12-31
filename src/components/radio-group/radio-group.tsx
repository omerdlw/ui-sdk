import { type ComponentProps, type ReactNode, useId } from "react";

import { useField, useValue } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { Radio } from "./radio";
import { radioGroup } from "./spec";

type Spec = typeof radioGroup;

export interface RadioItem<Value extends string = string> {
  readonly value: Value;
  readonly label: ReactNode;
  readonly disabled?: boolean;
}

type RadioGroupOwnProps<Value extends string> = VariantsOf<Spec> & {
  readonly items: readonly RadioItem<Value>[];
  /** The chosen option; `null` for none. */
  readonly value?: Value | null;
  /** The first choice when the app does not hold the value itself. */
  readonly defaultValue?: Value | null;
  readonly onChange?: (value: Value) => void;
  /** Sends the choice with a form under this name. */
  readonly name?: string;
  readonly required?: boolean;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type RadioGroupProps<Value extends string = string> =
  RadioGroupOwnProps<Value> &
    Omit<
      ComponentProps<"div">,
      keyof RadioGroupOwnProps<Value> | "children" | "role"
    >;

export function RadioGroup<const Value extends string>({
  className,
  defaultValue = null,
  disabled,
  invalid,
  items,
  layout,
  look,
  motion,
  name,
  onChange,
  required,
  size,
  value,
  ...element
}: RadioGroupProps<Value>) {
  const group = useId();
  const field = useField({ ...element, disabled, invalid, required, size });
  const [chosen, choose] = useValue<Value | null>({
    defaultValue,
    onChange: (next) => {
      if (next !== null) onChange?.(next);
    },
    value,
  });

  const parts = useComponent(radioGroup, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled: field.disabled, invalid: field.invalid },
    variants: { layout, size: field.size },
  });

  return (
    <Part
      {...element}
      {...field.props}
      aria-disabled={field.disabled || undefined}
      as="div"
      of={parts}
      part="root"
      role="radiogroup"
    >
      {items.map((item) => (
        <Radio
          checked={item.value === chosen}
          disabled={field.disabled || (item.disabled ?? false)}
          key={item.value}
          label={item.label}
          name={name ?? group}
          onChange={() => choose(item.value)}
          parts={parts}
          required={field.required}
          value={item.value}
        />
      ))}
    </Part>
  );
}
