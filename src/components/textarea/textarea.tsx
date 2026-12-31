import { type ComponentProps, useId, useRef, useState } from "react";

import { mergeProps, mergeRefs, useField, useHover, useText } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { textarea } from "./spec";
import { useHeight } from "./use-height";

type Spec = typeof textarea;

type TextareaOwnProps = VariantsOf<Spec> & {
  /** The lines it has while there is little text. */
  readonly rows?: number;
  /** The lines it grows to; then the text scrolls. */
  readonly maxRows?: number;
  /** Shows how many characters there are, and `maxLength` beside them. */
  readonly count?: boolean;
  readonly invalid?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type TextareaProps = TextareaOwnProps &
  Omit<ComponentProps<"textarea">, keyof TextareaOwnProps | "children">;

export function Textarea({
  className,
  count = false,
  invalid,
  look,
  maxRows,
  motion,
  ref,
  rows = 3,
  size,
  width,
  ...element
}: TextareaProps) {
  const countId = useId();
  const control = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);
  const hover = useHover();
  const { onInput, text } = useText(control, {
    defaultValue: element.defaultValue,
    value: element.value,
  });
  useHeight(control, text, { maxRows, rows });

  const { "aria-describedby": described, maxLength } = element;
  const field = useField({
    ...element,
    "aria-describedby": count
      ? [described, countId].filter(Boolean).join(" ")
      : described,
    invalid,
    size,
  });
  const { disabled } = field;

  const parts = useComponent(textarea, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: {
      disabled,
      focused: focused && !disabled,
      full: maxLength !== undefined && text.length >= maxLength,
      invalid: field.invalid,
    },
    variants: { size: field.size, width },
  });

  return (
    <Part as="div" of={parts} part="root">
      <Part
        {...hover.props}
        as="div"
        hovered={hover.hovered && !disabled}
        of={parts}
        part="box"
      >
        <Part
          {...mergeProps(element, {
            onBlur: () => setFocused(false),
            onFocus: () => setFocused(true),
            onInput,
          })}
          {...field.props}
          as="textarea"
          disabled={disabled}
          of={parts}
          part="control"
          ref={mergeRefs(control, ref)}
          required={field.required}
          rows={rows}
        />
      </Part>
      {count && (
        <Part id={countId} of={parts} part="count">
          {maxLength === undefined
            ? text.length
            : `${text.length} / ${maxLength}`}
        </Part>
      )}
    </Part>
  );
}
