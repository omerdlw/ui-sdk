import type { RefObject } from "react";

import type { Measured } from "../../core";
import { type ComponentModel, Part } from "../../system";
import type { MenuItem } from "./menu";
import { Row } from "./row";

interface RowsProps {
  readonly items: readonly (MenuItem | "divider")[];
  readonly active: number;
  /** Where the highlight lies; nowhere while no row is chosen. */
  readonly box: Measured["box"];
  readonly list: RefObject<HTMLDivElement | null>;
  readonly parts: ComponentModel<
    "divider" | "highlight" | "icon" | "item" | "label" | "list" | "shortcut",
    string,
    "active" | "danger"
  >;
  readonly onChoose: (item: MenuItem) => void;
  readonly onPoint: (index: number) => void;
}

export function Rows({
  active,
  box,
  items,
  list,
  onChoose,
  onPoint,
  parts,
}: RowsProps) {
  const entries = items.filter((item) => item !== "divider");
  return (
    <Part as="div" of={parts} part="list" ref={list} role="none">
      <Part
        aria-hidden
        of={parts}
        part="highlight"
        place={box ?? undefined}
        present={box !== null}
      />
      {items.map((item, at) => {
        if (item === "divider")
          return (
            <Part
              as="div"
              key={at}
              of={parts}
              part="divider"
              role="separator"
            />
          );
        const index = entries.indexOf(item);
        return (
          <Row
            active={index === active}
            index={index}
            item={item}
            key={at}
            onChoose={() => onChoose(item)}
            onPoint={() => onPoint(index)}
            parts={parts}
          />
        );
      })}
    </Part>
  );
}
