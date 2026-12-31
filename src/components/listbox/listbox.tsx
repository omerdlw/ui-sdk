import { type ComponentProps, useId, useRef } from "react";

import {
  mergeProps,
  mergeRefs,
  useBox,
  useField,
  useScrollTo,
  useValue,
} from "../../core";
import {
  flat,
  type LookProp,
  type MotionProp,
  Option,
  type OptionGroup,
  type OptionItem,
  type OptionItems,
  Part,
  Rows,
  textOf,
  useComponent,
  type VariantsOf,
} from "../../system";
import { listbox } from "./spec";
import { useListing } from "./use-listing";

type Spec = typeof listbox;

export type ListboxItem<Value extends string = string> = OptionItem<Value>;
export type ListboxGroup<Value extends string = string> = OptionGroup<Value>;

type Choice<Value, Multiple> = Multiple extends true
  ? readonly Value[]
  : Value | null;

type ListboxOwnProps<
  Value extends string,
  Multiple extends boolean,
> = VariantsOf<Spec> & {
  /** Options, and groups of them under a heading. */
  readonly items: OptionItems<Value>;
  /** Lets more than one be chosen; the value is then an array. */
  readonly multiple?: Multiple;
  readonly value?: Choice<NoInfer<Value>, Multiple>;
  /** The first choice when the app does not hold the value itself. */
  readonly defaultValue?: Choice<NoInfer<Value>, Multiple>;
  readonly onChange?: (
    value: Multiple extends true ? readonly Value[] : Value,
  ) => void;
  /** Sends every chosen value with a form under this name. */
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

export type ListboxProps<
  Value extends string = string,
  Multiple extends boolean = false,
> = ListboxOwnProps<Value, Multiple> &
  Omit<
    ComponentProps<"div">,
    keyof ListboxOwnProps<Value, Multiple> | "children" | "role"
  >;

const listOf = (choice: string | readonly string[] | null) =>
  typeof choice === "string" ? [choice] : (choice ?? []);

export function Listbox<
  const Value extends string,
  const Multiple extends boolean = false,
>({
  className,
  defaultValue,
  disabled,
  invalid,
  items: rows,
  look,
  motion,
  multiple: many,
  name,
  onChange,
  ref,
  required,
  size,
  value,
  width,
  ...element
}: ListboxProps<Value, Multiple>) {
  const id = useId();
  const items = flat(rows);
  const multiple = many === true;
  const root = useRef<HTMLDivElement>(null);
  const field = useField({ ...element, disabled, invalid, required, size });

  const [chosen, choose] = useValue<readonly string[]>({
    defaultValue: listOf(defaultValue ?? null),
    onChange: (next) =>
      (onChange as ((value: unknown) => void) | undefined)?.(
        multiple ? next : next[0],
      ),
    value: value === undefined ? undefined : listOf(value),
  });

  const listing = useListing({
    chosen: items.flatMap((item, at) =>
      chosen.includes(item.value) ? [at] : [],
    ),
    enabled: items.map((item) => !field.disabled && !item.disabled),
    multiple,
    onChange: (next) =>
      choose(
        next.flatMap((at) => {
          const item = items[at];
          return item ? [item.value] : [];
        }),
      ),
    texts: items.map(textOf),
  });
  const { active, marked } = listing;
  const { box } = useBox(
    root,
    marked === null ? null : (items[marked]?.value ?? null),
    items.map((item) => item.value).join("\n"),
  );
  useScrollTo(listing.sought, true, root);

  const parts = useComponent(listbox, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled: field.disabled, invalid: field.invalid },
    variants: { size: field.size, width },
  });
  const optionId = (index: number) => `${id}-${index}`;

  return (
    <>
      <Part
        {...mergeProps(element, listing.list)}
        {...field.props}
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        aria-disabled={field.disabled || undefined}
        aria-multiselectable={multiple || undefined}
        as="div"
        focused={listing.focused}
        of={parts}
        part="root"
        ref={mergeRefs(root, ref)}
        role="listbox"
        tabIndex={field.disabled ? undefined : 0}
      >
        <Part
          aria-hidden
          of={parts}
          part="highlight"
          place={box ?? undefined}
          present={box !== null}
        />
        <Rows items={rows} parts={parts}>
          {(item, index) => (
            <Option
              {...listing.optionAt(index)}
              active={index === marked}
              data-value={item.value}
              disabled={field.disabled || (item.disabled ?? false)}
              id={optionId(index)}
              description={item.description}
              label={item.label}
              parts={parts}
              selected={chosen.includes(item.value)}
            />
          )}
        </Rows>
      </Part>
      {name !== undefined &&
        chosen.map((one) => (
          <input
            disabled={field.disabled}
            key={one}
            name={name}
            type="hidden"
            value={one}
          />
        ))}
    </>
  );
}
