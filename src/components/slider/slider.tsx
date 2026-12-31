import { type ComponentProps, useRef, useState } from "react";

import {
  clamp,
  fractionOf,
  mergeProps,
  mergeRefs,
  type Range,
  useField,
  useHover,
  useScrub,
  useValue,
  valueAt,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useLevel,
  type VariantsOf,
} from "../../system";
import { slider } from "./spec";
import { Thumb } from "./thumb";

type Spec = typeof slider;

type Amount<Ranged> = Ranged extends true ? readonly [number, number] : number;

type SliderOwnProps<Ranged extends boolean> = VariantsOf<Spec> &
  Partial<Range> & {
    /** Two thumbs; the value is then `[from, to]`. */
    readonly range?: Ranged;
    readonly value?: Amount<Ranged>;
    /** Where it starts when the app does not hold the value itself. */
    readonly defaultValue?: Amount<Ranged>;
    /** Called at every step on the way. */
    readonly onChange?: (value: Amount<Ranged>) => void;
    /** Called once, when the thumb is let go or a key has moved it. */
    readonly onCommit?: (value: Amount<Ranged>) => void;
    /** The value in words, for the bubble and the reader: `12 km`. */
    readonly format?: (value: number) => string;
    /** Shows the value above the thumb while it moves. */
    readonly bubble?: boolean;
    /** What each thumb of a range is called. */
    readonly labels?: readonly [string, string];
    /** Sends the value with a form under this name; a range sends two. */
    readonly name?: string;
    readonly invalid?: boolean;
    readonly disabled?: boolean;
    readonly className?: string;
    /** Classes per part, on top of the product's theme. */
    readonly look?: LookProp<Spec>;
    /** Motion per part, on top of the product's theme; `false` turns it off. */
    readonly motion?: MotionProp<Spec>;
  };

export type SliderProps<Ranged extends boolean = false> =
  SliderOwnProps<Ranged> &
    Omit<
      ComponentProps<"div">,
      keyof SliderOwnProps<Ranged> | "children" | "role"
    >;

interface Trip {
  readonly index: number;
  readonly before: readonly number[];
  /** From the pointer to the thumb's middle. */
  readonly grip: number;
  values: readonly number[];
}

const NAMES = ["Minimum", "Maximum"] as const;

const listOf = (value: number | readonly number[]) =>
  typeof value === "number" ? [value] : value;

export function Slider<const Ranged extends boolean = false>({
  bubble = false,
  className,
  defaultValue,
  disabled: closed,
  format,
  invalid,
  labels = NAMES,
  look,
  max = 100,
  min = 0,
  motion,
  name,
  onChange,
  onCommit,
  range,
  ref,
  size,
  step = 1,
  value,
  width,
  ...element
}: SliderProps<Ranged>) {
  const root = useRef<HTMLDivElement>(null);
  const controls = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const trip = useRef<Trip | null>(null);
  const [grabbed, setGrabbed] = useState(0);
  const scale = { max, min, step };
  const ranged = range === true;

  const field = useField({ ...element, disabled: closed, invalid, size });
  const { disabled } = field;
  const hover = useHover();

  const tell = (
    listener: ((value: Amount<Ranged>) => void) | undefined,
    values: readonly number[],
  ) => listener?.((ranged ? values : values[0]) as Amount<Ranged>);
  const [values, setValues] = useValue<readonly number[]>({
    defaultValue: listOf(defaultValue ?? (ranged ? [min, max] : min)),
    onChange: (next) => tell(onChange, next),
    value: value === undefined ? undefined : listOf(value),
  });
  const change = (next: readonly number[], from = values) => {
    if (next.some((one, at) => one !== from[at])) setValues(next);
  };

  const parts = useComponent(slider, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled, invalid: field.invalid },
    variants: { size: field.size, width },
  });
  const { move } = parts.motionOf("fill");
  const { clock } = parts;
  const start = useLevel({
    clock,
    move,
    name: "--ui-slider-start",
    to: ranged ? fractionOf(values[0] ?? min, scale) : 0,
  });
  const end = useLevel({
    clock,
    move,
    name: "--ui-slider-end",
    to: fractionOf(values.at(-1) ?? min, scale),
  });
  const levels = ranged ? [start, end] : [end];

  /** One thumb never passes the other. */
  const within = (all: readonly number[], index: number, next: number) =>
    all.map((one, at) =>
      at === index ? clamp(next, all[at - 1] ?? min, all[at + 1] ?? max) : one,
    );

  const fractionAt = (x: number) => {
    const node = root.current;
    if (!node) return 0;
    const { left, width } = node.getBoundingClientRect();
    const thumb = controls.find(({ current }) => current)?.current;
    const inset = thumb?.parentElement?.offsetWidth ?? 0;
    const at = (x - left - inset / 2) / Math.max(width - inset, 1);
    return getComputedStyle(node).direction === "rtl" ? 1 - at : at;
  };

  const follow = (x: number, softly: boolean) => {
    const now = trip.current;
    if (!now) return;
    const raw = fractionAt(x) + now.grip;
    const at = clamp(
      raw,
      now.index > 0 ? fractionOf(now.values[0] ?? min, scale) : 0,
      ranged && now.index === 0 ? fractionOf(now.values[1] ?? max, scale) : 1,
    );
    levels[now.index]?.lead(at, softly);
    const next = within(now.values, now.index, valueAt(at, scale));
    change(next, now.values);
    now.values = next;
  };

  const scrub = useScrub({
    disabled,
    onStart: (x) => {
      const at = fractionAt(x);
      const [first = 0, second] = levels.map((level) => level.now());
      const middle = second === undefined ? 0 : (first + second) / 2;
      const index =
        second !== undefined && (at > middle || (at === middle && first < 1))
          ? 1
          : 0;
      const thumb = controls[index]?.current?.parentElement;
      const box = thumb?.getBoundingClientRect();
      const onThumb = box !== undefined && x >= box.left && x <= box.right;
      trip.current = {
        before: values,
        grip: onThumb ? (levels[index]?.now() ?? at) - at : 0,
        index,
        values,
      };
      setGrabbed(index);
      controls[index]?.current?.focus({ preventScroll: true });
      if (onThumb) levels[index]?.lead(levels[index].now());
      else follow(x, true);
    },
    onMove: (x) => follow(x, false),
    /** However the hold ends, what was chosen stays, as with the browser's own. */
    onEnd: () => {
      const now = trip.current;
      trip.current = null;
      for (const level of levels) level.release();
      if (now?.values.some((one, at) => one !== now.before[at]))
        tell(onCommit, now.values);
    },
  });

  const {
    "aria-invalid": ariaInvalid,
    "aria-required": ariaRequired,
    ...named
  } = field.props;
  const said = { "aria-invalid": ariaInvalid, "aria-required": ariaRequired };

  return (
    <Part
      {...mergeProps(mergeProps(element, scrub.props), hover.props)}
      {...(ranged
        ? { ...named, role: "group" }
        : {
            "aria-label": undefined,
            "aria-labelledby": undefined,
            id: undefined,
          })}
      as="div"
      of={parts}
      part="root"
      ref={mergeRefs(root, start.ref, end.ref, ref)}
      style={{ ...start.style, ...end.style, ...element.style }}
    >
      <Part hovered={hover.hovered && !disabled} of={parts} part="track">
        <Part data-range={ranged ? "" : undefined} of={parts} part="fill" />
      </Part>
      {values.map((one, index) => (
        <Thumb
          {...said}
          {...(ranged ? { "aria-label": labels[index] } : named)}
          aria-valuetext={format?.(one)}
          bubble={bubble ? (format?.(one) ?? one) : null}
          control={controls[index] ?? null}
          disabled={disabled}
          held={scrub.held && grabbed === index}
          hovered={hover.hovered && !disabled}
          key={index}
          max={max}
          min={min}
          name={name}
          onChange={({ target }) => {
            const next = within(values, index, Number(target.value));
            change(next);
            if (next[index] !== one) tell(onCommit, next);
          }}
          parts={parts}
          place={ranged && index === 0 ? "start" : "end"}
          step={step}
          value={one}
        />
      ))}
    </Part>
  );
}
