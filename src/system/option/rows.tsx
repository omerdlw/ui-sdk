import { Fragment, type ReactNode, useId } from "react";

import { Part } from "../part";
import type { ComponentModel } from "../theme";
import { isGroup, type OptionItem, type OptionItems } from "./items";

interface RowsProps {
  readonly items: OptionItems;
  readonly parts: ComponentModel<"group" | "heading">;
  /** Draws an option, given its place among them all; `null` leaves it out. */
  readonly children: (item: OptionItem, index: number) => ReactNode;
}

/** Lays options out under their headings; a group left empty goes with them. */
export function Rows({ children, items, parts }: RowsProps) {
  const id = useId();
  const starts = items.reduce<readonly number[]>(
    (all, item) => [
      ...all,
      (all.at(-1) ?? 0) + (isGroup(item) ? item.items.length : 1),
    ],
    [0],
  );

  return items.map((item, at) => {
    const start = starts[at] ?? 0;
    if (!isGroup(item))
      return <Fragment key={item.value}>{children(item, start)}</Fragment>;
    const rows = item.items.flatMap((one, index) => {
      const row = children(one, start + index);
      return row === null ? [] : [<Fragment key={one.value}>{row}</Fragment>];
    });
    if (rows.length === 0) return null;
    const heading = `${id}${at}`;
    return (
      <Part
        aria-labelledby={heading}
        as="div"
        key={`group ${at}`}
        of={parts}
        part="group"
        role="group"
      >
        <Part
          as="div"
          id={heading}
          of={parts}
          part="heading"
          role="presentation"
        >
          {item.label}
        </Part>
        {rows}
      </Part>
    );
  });
}
