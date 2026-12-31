import { type ComponentProps, useRef } from "react";

import {
  cleanedNumber,
  mergeProps,
  mergeRefs,
  type NumberFormat,
  NUMERIC,
  type Range,
  useField,
  useFilter,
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
import { numberInput } from "./spec";
import { StepButton } from "./step-button";
import { useNumber } from "./use-number";

type Spec = typeof numberInput;

export interface NumberInputLabels {
  readonly decrease: string;
  readonly increase: string;
}

const LABELS: NumberInputLabels = {
  decrease: "Decrease",
  increase: "Increase",
};

type NumberInputOwnProps = VariantsOf<Spec> &
  Partial<Range> & {
    /** The number; `null` when it is empty. */
    readonly value?: number | null;
    /** The first number when the app does not hold it itself. */
    readonly defaultValue?: number | null;
    /** Never called with a number out of the limits. */
    readonly onChange?: (value: number | null) => void;
    /** The language numbers are written and read in: `tr` for `1.250,5`. */
    readonly locale?: string;
    /** A currency, a unit or the decimals, as `Intl.NumberFormat` takes them. */
    readonly format?: NumberFormat;
    /** Sends the number with a form under this name, written as `1250.5`. */
    readonly name?: string;
    /** The words of its buttons, in the product's language. */
    readonly labels?: Partial<NumberInputLabels>;
    readonly invalid?: boolean;
    readonly className?: string;
    /** Classes per part, on top of the product's theme. */
    readonly look?: LookProp<Spec>;
    /** Motion per part, on top of the product's theme; `false` turns it off. */
    readonly motion?: MotionProp<Spec>;
  };

export type NumberInputProps = NumberInputOwnProps &
  Omit<
    ComponentProps<"input">,
    keyof NumberInputOwnProps | "children" | "role" | "type"
  >;

const finite = (value: number) => (Number.isFinite(value) ? value : undefined);
const clean = (_: unknown, text: string) => cleanedNumber(text);

export function NumberInput({
  className,
  defaultValue = null,
  format,
  invalid,
  labels,
  locale = "en",
  look,
  max = Infinity,
  min = -Infinity,
  motion,
  name,
  onChange,
  ref,
  shape,
  size,
  step = 1,
  value,
  width,
  ...element
}: NumberInputProps) {
  const control = useRef<HTMLInputElement>(null);
  useFilter(control, NUMERIC, clean);
  const hover = useHover();
  const field = useField({ ...element, invalid, size });
  const { disabled } = field;
  const closed = disabled || element.readOnly === true;

  const [current, setCurrent] = useValue<number | null>({
    defaultValue,
    onChange,
    value,
  });
  const number = useNumber({
    closed,
    format,
    locale,
    onChange: setCurrent,
    range: { max, min, step },
    value: current,
  });

  const parts = useComponent(numberInput, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: {
      disabled,
      focused: number.focused && !disabled,
      invalid: field.invalid,
    },
    variants: { shape, size: field.size, width },
  });
  const words = { ...LABELS, ...labels };
  const { minus: Minus, plus: Plus } = parts.draw;

  return (
    <Part
      {...hover.props}
      as="div"
      hovered={hover.hovered && !disabled}
      of={parts}
      part="root"
    >
      <StepButton
        closed={closed || number.atMin}
        label={words.decrease}
        onStep={() => number.step(-1)}
        part="decrease"
        parts={parts}
      >
        <Minus />
      </StepButton>
      <Part
        autoComplete="off"
        /** The number pad of an iPhone has no minus. */
        inputMode={min >= 0 ? "decimal" : "text"}
        {...mergeProps(element, number.props)}
        {...field.props}
        aria-valuemax={finite(max)}
        aria-valuemin={finite(min)}
        aria-valuenow={current ?? undefined}
        aria-valuetext={number.spoken}
        as="input"
        disabled={disabled}
        of={parts}
        onChange={(event) => number.write(event.target.value)}
        part="control"
        ref={mergeRefs(control, ref)}
        required={field.required}
        role="spinbutton"
        type="text"
        value={number.text}
      />
      <StepButton
        closed={closed || number.atMax}
        label={words.increase}
        onStep={() => number.step(1)}
        part="increase"
        parts={parts}
      >
        <Plus />
      </StepButton>
      {name !== undefined && (
        <input
          disabled={disabled}
          name={name}
          type="hidden"
          value={current ?? ""}
        />
      )}
    </Part>
  );
}
