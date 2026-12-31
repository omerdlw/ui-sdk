import { type ComponentProps, useRef } from "react";

import {
  mergeProps,
  mergeRefs,
  useBox,
  useField,
  usePress,
  useValue,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useSlide,
  type VariantsOf,
} from "../../system";
import { toggle } from "./spec";

type Spec = typeof toggle;

type SwitchOwnProps = VariantsOf<Spec> & {
  readonly checked?: boolean;
  /** Where it starts when the app does not hold the value itself. */
  readonly defaultChecked?: boolean;
  readonly onChange?: (checked: boolean) => void;
  /** Sends `value` with a form under this name while it is on. */
  readonly name?: string;
  readonly value?: string;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type SwitchProps = SwitchOwnProps &
  Omit<
    ComponentProps<"button">,
    keyof SwitchOwnProps | "children" | "role" | "type"
  >;

const STOPS = ["off", "on"] as const;
const stopOf = (on: boolean) => (on ? "on" : "off");

export function Switch({
  checked,
  className,
  defaultChecked = false,
  look,
  motion,
  name,
  onChange,
  ref,
  size,
  value = "on",
  ...element
}: SwitchProps) {
  const track = useRef<HTMLButtonElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const [on, turn] = useValue({
    defaultValue: defaultChecked,
    onChange,
    value: checked,
  });

  const field = useField({ ...element, size });
  const press = usePress();
  const slide = useSlide({
    anywhere: true,
    onDrop: (stop) => turn(stop === "on"),
    still: motion === false,
    thumb,
    track,
    value: stopOf(on),
  });
  const { box, ready } = useBox(track, stopOf(on), "");
  const shown = slide.place?.at ?? stopOf(on);

  const parts = useComponent(toggle, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { checked: shown === "on", dragging: slide.place !== null },
    variants: { size: field.size },
  });

  const props = mergeProps(
    mergeProps(element, {
      onClick: (event: { defaultPrevented: boolean }) => {
        if (!event.defaultPrevented) turn(!on);
      },
    }),
    mergeProps(slide.props, press.props),
  );

  return (
    <>
      <Part
        {...props}
        {...field.props}
        aria-checked={on}
        as="button"
        disabled={field.disabled}
        focused={press.focused}
        hovered={press.hovered}
        of={parts}
        part="root"
        pressed={press.pressed}
        ref={mergeRefs(track, ref)}
        role="switch"
        type="button"
      >
        {STOPS.map((stop) => (
          <Part data-value={stop} key={stop} of={parts} part="stop">
            {!ready && stop === shown && <Part of={parts} part="thumb" />}
          </Part>
        ))}
        {ready && (
          <Part
            of={parts}
            part="thumb"
            place={slide.place ?? box ?? undefined}
            pressed={slide.held || press.pressed}
            ref={thumb}
          />
        )}
      </Part>
      {name !== undefined && on && (
        <input
          disabled={field.disabled}
          name={name}
          type="hidden"
          value={value}
        />
      )}
    </>
  );
}
