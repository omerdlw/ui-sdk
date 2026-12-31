import { type ComponentProps, Fragment, useRef, useState } from "react";

import {
  mergeProps,
  mergeRefs,
  useField,
  useHover,
  useValue,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { codeInput } from "./spec";
import { useCursor } from "./use-cursor";

type Spec = typeof codeInput;

type CodeInputOwnProps = VariantsOf<Spec> & {
  /** How many characters the code has. */
  readonly length?: number;
  /** Where dashes stand: `[3, 3]`. Without `length` it is as long as these. */
  readonly groups?: readonly number[];
  /** Takes letters too, and not only digits. */
  readonly letters?: boolean;
  readonly value?: string;
  /** The first code when the app does not hold it itself. */
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
  /** Called when the last character is there, with the whole code. */
  readonly onComplete?: (value: string) => void;
  readonly invalid?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type CodeInputProps = CodeInputOwnProps &
  Omit<
    ComponentProps<"input">,
    keyof CodeInputOwnProps | "children" | "maxLength" | "type"
  >;

const OTHERS = { digits: /\D/g, letters: /[^a-z0-9]/gi } as const;

export function CodeInput({
  className,
  defaultValue = "",
  groups = [],
  invalid,
  length = groups.length > 0 ? groups.reduce((sum, one) => sum + one, 0) : 6,
  letters = false,
  look,
  motion,
  onChange,
  onComplete,
  ref,
  size,
  value,
  ...element
}: CodeInputProps) {
  const control = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const hover = useHover();
  const field = useField({ ...element, invalid, size });
  const { disabled } = field;

  const [text, setText] = useValue({ defaultValue, onChange, value });
  const { onWrite, props, span } = useCursor(control, text);
  const [from, to] = span;

  const write = (written: string) => {
    const others = letters ? OTHERS.letters : OTHERS.digits;
    const next = written.replace(others, "").slice(0, length);
    if (next === text) return;
    setText(next);
    if (next.length === length) onComplete?.(next);
  };
  const isActive = (index: number) => {
    if (!focused || disabled) return false;
    if (from === to) return index === Math.min(from, length - 1);
    return index >= from && index < to;
  };

  const parts = useComponent(codeInput, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled, invalid: field.invalid },
    variants: { size: field.size },
  });
  const Gap = parts.draw.gap;
  const ends = groups.map((_, at) =>
    groups.slice(0, at + 1).reduce((sum, one) => sum + one, 0),
  );

  return (
    <Part {...hover.props} as="div" dir="ltr" of={parts} part="root">
      {Array.from({ length }, (_, index) => {
        const states = { active: isActive(index) };
        const character = text[index];
        return (
          <Fragment key={index}>
            {index > 0 && ends.includes(index) && (
              <Part aria-hidden of={parts} part="gap">
                <Gap />
              </Part>
            )}
            <Part
              aria-hidden
              data-slot={index}
              hovered={hover.hovered && !disabled}
              of={parts}
              part="slot"
              states={states}
            >
              {character !== undefined && (
                <Part
                  appear={focused}
                  key={character}
                  of={parts}
                  part="character"
                  states={states}
                >
                  {character}
                </Part>
              )}
              {character === undefined && states.active && (
                <Part of={parts} part="caret" states={states} />
              )}
            </Part>
          </Fragment>
        );
      })}
      <Part
        autoCapitalize="none"
        autoComplete="one-time-code"
        autoCorrect="off"
        inputMode={letters ? "text" : "numeric"}
        spellCheck={false}
        {...mergeProps(mergeProps(element, props), {
          onBlur: () => setFocused(false),
          onFocus: () => setFocused(true),
        })}
        {...field.props}
        as="input"
        disabled={disabled}
        of={parts}
        onChange={(event) => {
          onWrite(event);
          write(event.target.value);
        }}
        part="control"
        ref={mergeRefs(control, ref)}
        required={field.required}
        type="text"
        value={text}
      />
    </Part>
  );
}
