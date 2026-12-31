import { type ComponentProps, type ReactNode, useId } from "react";

import { useValue } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { Section } from "./section";
import { accordion } from "./spec";

type Spec = typeof accordion;

export interface AccordionItem<Value extends string = string> {
  readonly value: Value;
  readonly label: ReactNode;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

type Opened<Value, Multiple> = Multiple extends true
  ? readonly Value[]
  : Value | null;

type AccordionOwnProps<
  Value extends string,
  Multiple extends boolean,
> = VariantsOf<Spec> & {
  readonly items: readonly AccordionItem<Value>[];
  /** Lets more than one be open; the value is then an array. */
  readonly multiple?: Multiple;
  /** What is open; `null` for none. */
  readonly value?: Opened<NoInfer<Value>, Multiple>;
  /** What is open at first when the app does not hold it. */
  readonly defaultValue?: Opened<NoInfer<Value>, Multiple>;
  readonly onChange?: (value: Opened<Value, Multiple>) => void;
  /** The heading each label is, to fit the page around it. */
  readonly level?: 2 | 3 | 4 | 5 | 6;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type AccordionProps<
  Value extends string = string,
  Multiple extends boolean = false,
> = AccordionOwnProps<Value, Multiple> &
  Omit<
    ComponentProps<"div">,
    keyof AccordionOwnProps<Value, Multiple> | "children"
  >;

const listOf = (opened: string | readonly string[] | null) =>
  typeof opened === "string" ? [opened] : (opened ?? []);

export function Accordion<
  const Value extends string,
  const Multiple extends boolean = false,
>({
  className,
  defaultValue,
  items,
  level = 3,
  look,
  motion,
  multiple,
  onChange,
  size,
  value,
  ...element
}: AccordionProps<Value, Multiple>) {
  const id = useId();
  const [opened, change] = useValue<readonly string[]>({
    defaultValue: listOf(defaultValue ?? null),
    onChange: (next) =>
      (onChange as ((value: unknown) => void) | undefined)?.(
        multiple ? next : (next[0] ?? null),
      ),
    value: value === undefined ? undefined : listOf(value),
  });
  const toggle = (one: string) => {
    if (opened.includes(one)) change(opened.filter((other) => other !== one));
    else if (!multiple) change([one]);
    else
      change(
        items
          .map((item): string => item.value)
          .filter((other) => other === one || opened.includes(other)),
      );
  };

  const parts = useComponent(accordion, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { size },
  });

  return (
    <Part {...element} as="div" of={parts} part="root">
      {items.map((item, index) => (
        <Section
          disabled={item.disabled ?? false}
          id={`${id}${index}`}
          key={item.value}
          label={item.label}
          level={level}
          onToggle={() => toggle(item.value)}
          open={opened.includes(item.value)}
          parts={parts}
        >
          {item.content}
        </Section>
      ))}
    </Part>
  );
}
