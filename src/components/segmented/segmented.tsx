import { type ComponentProps, type ReactNode, useRef } from "react";

import {
  mergeProps,
  mergeRefs,
  useBox,
  useField,
  useReveal,
  useRoving,
  useScrolls,
  useValue,
} from "../../core";
import {
  Lens,
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useLiquid,
  useSlide,
  type VariantsOf,
} from "../../system";
import { Segment } from "./segment";
import { segmented } from "./spec";

type Spec = typeof segmented;

export interface SegmentedItem<Value extends string = string> {
  readonly value: Value;
  /** Text, or text with an icon or a count beside it. */
  readonly label: ReactNode;
  /** Names the segment when its label has no text. */
  readonly "aria-label"?: string;
  readonly disabled?: boolean;
}

type SegmentedOwnProps<Value extends string> = VariantsOf<Spec> & {
  readonly items: readonly SegmentedItem<Value>[];
  /** The chosen segment; `null` for none. */
  readonly value?: Value | null;
  /** The first choice when the app does not hold the value itself. */
  readonly defaultValue?: Value | null;
  readonly onChange?: (value: Value) => void;
  readonly disabled?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type SegmentedProps<Value extends string = string> =
  SegmentedOwnProps<Value> &
    Omit<
      ComponentProps<"div">,
      keyof SegmentedOwnProps<Value> | "children" | "role"
    >;

export function Segmented<const Value extends string>({
  className,
  defaultValue = null,
  disabled: closed,
  items,
  look,
  motion,
  onChange,
  ref,
  shape,
  size,
  value,
  width,
  ...element
}: SegmentedProps<Value>) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);

  const field = useField({ ...element, disabled: closed, size });
  const { disabled } = field;

  const [chosen, choose] = useValue<Value | null>({
    defaultValue,
    onChange: (next) => {
      if (next !== null) onChange?.(next);
    },
    value,
  });
  const chooseAt = (index: number) => {
    const item = items[index];
    if (item) choose(item.value);
  };

  const current = items.findIndex((item) => item.value === chosen);
  const roving = useRoving({
    current,
    enabled: items.map((item) => !disabled && !item.disabled),
    onMove: chooseAt,
  });
  const slide = useSlide({
    onDrop: (dropped) =>
      chooseAt(items.findIndex((item) => item.value === dropped)),
    still: motion === false,
    thumb,
    track,
    value: chosen,
  });
  const order = items.map((item) => item.value).join("\n");
  const { box, ready } = useBox(track, current < 0 ? null : chosen, order);
  const shown = slide.place?.at ?? chosen;

  const parts = useComponent(segmented, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { dragging: slide.place !== null },
    variants: { shape, size: field.size, width },
  });

  const liquid = useLiquid();
  const scrolls = useScrolls(track, order, liquid);
  useReveal(track, box, parts.clock.mode === "full");

  return (
    <Part
      {...mergeProps(element, slide.props)}
      {...field.props}
      aria-disabled={disabled || undefined}
      data-scrolls={liquid && scrolls ? "" : undefined}
      as="div"
      part="root"
      of={parts}
      ref={mergeRefs(track, ref)}
      role="radiogroup"
    >
      {ready && (
        <Part
          aria-hidden
          part="thumb"
          of={parts}
          place={slide.place ?? box ?? undefined}
          present={box !== null}
          pressed={slide.held}
          ref={thumb}
        />
      )}
      {items.map((item, index) => (
        <Segment
          {...roving(index)}
          aria-checked={index === current}
          aria-label={item["aria-label"]}
          data-value={item.value}
          disabled={disabled || item.disabled}
          holdsThumb={!ready && index === current}
          key={item.value}
          label={item.label}
          onClick={() => choose(item.value)}
          parts={parts}
          selected={item.value === shown}
        />
      ))}
      {ready && (
        <Lens
          of={parts}
          place={slide.place ?? box ?? undefined}
          present={box !== null}
          pressed={slide.held}
        />
      )}
    </Part>
  );
}
