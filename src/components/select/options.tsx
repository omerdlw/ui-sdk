import type { ComponentProps, ReactNode, RefObject } from "react";

import { useBox } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface OptionsProps extends Omit<ComponentProps<"div">, "ref"> {
  readonly active: string | null;
  readonly children: ReactNode;
  readonly list: RefObject<HTMLDivElement | null>;
  readonly order: string;
  readonly parts: ComponentModel<"highlight" | "list">;
}

/** Lives as long as the popup, so the highlight stays while it leaves. */
export function Options({
  active,
  children,
  list,
  order,
  parts,
  ...element
}: OptionsProps) {
  const { box } = useBox(list, active, order);
  return (
    <Part
      {...element}
      as="div"
      part="list"
      of={parts}
      ref={list}
      role="listbox"
    >
      <Part
        aria-hidden
        part="highlight"
        of={parts}
        place={box ?? undefined}
        present={box !== null}
      />
      {children}
    </Part>
  );
}
