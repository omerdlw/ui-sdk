import { type ComponentProps, type CSSProperties, useRef } from "react";

import {
  mergeProps,
  mergeRefs,
  useField,
  useFocusRing,
  useValue,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useLevel,
  type VariantsOf,
} from "../../system";
import { rating } from "./spec";
import { useStars } from "./use-stars";

type Spec = typeof rating;

type RatingOwnProps = VariantsOf<Spec> & {
  /** The stars given; `null` for none. */
  readonly value?: number | null;
  /** Where it starts when the app does not hold the value itself. */
  readonly defaultValue?: number | null;
  /** Called with `null` when the same rating is given again, which clears it. */
  readonly onChange?: (value: number | null) => void;
  /** How many stars there are. */
  readonly max?: number;
  /** The smallest part of a star that can be given. */
  readonly step?: 0.5 | 1;
  /** Shows a value, an average such as 4.3 included, and takes none. */
  readonly readOnly?: boolean;
  /** Says a value in words. */
  readonly format?: (value: number | null, max: number) => string;
  /** Sends the rating with a form under this name. */
  readonly name?: string;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type RatingProps = RatingOwnProps &
  Omit<ComponentProps<"div">, keyof RatingOwnProps | "children" | "role">;

const inWords = (value: number | null, max: number) =>
  value === null ? "Not rated" : `${value} of ${max} stars`;

export function Rating({
  className,
  defaultValue = null,
  disabled: closed,
  format = inWords,
  invalid,
  look,
  max = 5,
  motion,
  name,
  onChange,
  readOnly = false,
  ref,
  size,
  step = 1,
  value,
  ...element
}: RatingProps) {
  const root = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLInputElement>(null);
  const field = useField({ ...element, disabled: closed, invalid, size });
  const { disabled } = field;
  const fixed = disabled || readOnly;
  const ring = useFocusRing();

  const [given, give] = useValue({ defaultValue, onChange, value });
  const stars = useStars({
    control,
    disabled: fixed,
    give,
    given,
    max,
    root,
    step,
  });
  const shown = stars.over ?? given ?? 0;

  const parts = useComponent(rating, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled, invalid: field.invalid },
    variants: { size: field.size },
  });
  const level = useLevel({
    clock: parts.clock,
    move: parts.motionOf("fill").move,
    name: "--ui-rating-level",
    to: shown,
  });
  const Star = parts.draw.star;

  const drawn = Array.from({ length: max }, (_, index) => {
    const part = {
      of: parts,
      states: {
        active: stars.over !== null && Math.ceil(stars.over) === index + 1,
        filled: shown > index,
      },
    } as const;
    return (
      <Part
        {...part}
        aria-hidden
        key={index}
        part="star"
        pressed={stars.held && part.states.active}
        style={{ "--ui-rating-star": index } as CSSProperties}
      >
        <Part {...part} part="empty">
          <Star />
        </Part>
        <Part {...part} part="fill">
          <Star />
        </Part>
      </Part>
    );
  });

  const shared = {
    as: "div",
    of: parts,
    part: "root",
    style: { ...level.style, ...element.style },
  } as const;

  if (readOnly)
    return (
      <Part
        {...element}
        {...shared}
        aria-label={[element["aria-label"], format(given, max)]
          .filter(Boolean)
          .join(": ")}
        ref={mergeRefs(level.ref, ref)}
        role="img"
      >
        {drawn}
      </Part>
    );

  return (
    <Part
      {...mergeProps(element, stars.props)}
      {...shared}
      aria-label={undefined}
      aria-labelledby={undefined}
      focused={ring.focused}
      id={undefined}
      ref={mergeRefs(root, level.ref, ref)}
    >
      {drawn}
      <input
        {...field.props}
        {...ring.props}
        aria-valuetext={format(given, max)}
        className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
        disabled={disabled}
        max={max}
        min={0}
        onChange={({ target }) => give(Number(target.value) || null)}
        ref={control}
        step={step}
        type="range"
        value={given ?? 0}
      />
      {name !== undefined && given !== null && (
        <input disabled={disabled} name={name} type="hidden" value={given} />
      )}
    </Part>
  );
}
