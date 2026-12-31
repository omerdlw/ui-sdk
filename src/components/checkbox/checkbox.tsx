import {
  type ComponentProps,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";

import { mergeRefs, useField, usePress, useValue } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { checkbox } from "./spec";

type Spec = typeof checkbox;

type CheckboxOwnProps = VariantsOf<Spec> & {
  /** Its label. Without one it needs a field around it or an `aria-label`. */
  readonly children?: ReactNode;
  readonly checked?: boolean;
  /** Where it starts when the app does not hold the value itself. */
  readonly defaultChecked?: boolean;
  /** Neither: some of what it stands for is on. It wins over `checked`. */
  readonly mixed?: boolean;
  readonly onChange?: (checked: boolean) => void;
  readonly invalid?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type CheckboxProps = CheckboxOwnProps &
  Omit<ComponentProps<"input">, keyof CheckboxOwnProps | "type">;

export function Checkbox({
  checked,
  children,
  className,
  defaultChecked = false,
  invalid,
  look,
  mixed = false,
  motion,
  onChange,
  ref,
  size,
  ...element
}: CheckboxProps) {
  const control = useRef<HTMLInputElement>(null);
  const [on, turn] = useValue({
    defaultValue: defaultChecked,
    onChange,
    value: checked,
  });
  const field = useField({
    ...element,
    invalid,
    named: children != null,
    size,
  });
  const { disabled } = field;
  const press = usePress({ blocked: disabled, enter: false });

  /** The browser clears it at every click, whatever the app decides. */
  useLayoutEffect(() => {
    if (control.current) control.current.indeterminate = mixed;
  });

  const parts = useComponent(checkbox, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { checked: on && !mixed, disabled, invalid: field.invalid, mixed },
    variants: { size: field.size },
  });
  const { check: Check, dash: Dash } = parts.draw;
  const gestures = {
    focused: press.focused,
    hovered: press.hovered && !disabled,
    pressed: press.pressed,
  };

  return (
    <Part {...press.props} {...gestures} as="label" of={parts} part="root">
      <Part {...gestures} of={parts} part="box">
        <input
          {...element}
          {...field.props}
          checked={on}
          className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
          disabled={disabled}
          onChange={(event) => turn(event.target.checked)}
          ref={mergeRefs(control, ref)}
          required={field.required}
          type="checkbox"
        />
        <Part aria-hidden of={parts} part="mark" present={on && !mixed}>
          <Check />
        </Part>
        <Part aria-hidden of={parts} part="mark" present={mixed}>
          <Dash />
        </Part>
      </Part>
      {children != null && (
        <Part of={parts} part="label">
          {children}
        </Part>
      )}
    </Part>
  );
}
