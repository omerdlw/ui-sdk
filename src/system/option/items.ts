import type { ReactNode } from "react";

export interface OptionItem<Value extends string = string> {
  readonly value: Value;
  readonly label: ReactNode;
  /** A quiet line under the label. */
  readonly description?: ReactNode;
  /** What typing finds it by, when the label is not plain text. */
  readonly text?: string;
  readonly disabled?: boolean;
}

export interface OptionGroup<Value extends string = string> {
  readonly label: ReactNode;
  readonly items: readonly OptionItem<Value>[];
}

export type OptionItems<Value extends string = string> = readonly (
  OptionGroup<Value> | OptionItem<Value>
)[];

export const isGroup = <Value extends string>(
  item: OptionGroup<Value> | OptionItem<Value>,
): item is OptionGroup<Value> => "items" in item;

/** Every option in the order it is seen, without the groups around them. */
export const flat = <Value extends string>(
  items: OptionItems<Value>,
): readonly OptionItem<Value>[] =>
  items.flatMap((item) => (isGroup(item) ? item.items : [item]));

export const textOf = ({ label, text, value }: OptionItem): string =>
  text ?? (typeof label === "string" ? label : value);
