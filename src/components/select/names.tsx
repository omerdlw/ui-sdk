import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

import { type ComponentModel, Part } from "../../system";

interface NamesProps {
  readonly items: readonly {
    readonly label: ReactNode;
    readonly value: string;
  }[];
  readonly parts: ComponentModel<"count" | "name" | "names">;
}

/**
 * Names that do not fit wrap out of sight, and are counted. They stay in the
 * page, so a screen reader is still given them all.
 */
export function Names({ items, parts }: NamesProps) {
  const names = useRef<HTMLSpanElement>(null);
  const [hidden, setHidden] = useState(0);
  const order = items.map(({ value }) => value).join("\n");

  useLayoutEffect(() => {
    const row = names.current;
    if (!row) return;
    const measure = () => {
      const all = Array.from(row.children) as HTMLElement[];
      const top = all[0]?.offsetTop ?? 0;
      setHidden(all.filter(({ offsetTop }) => offsetTop > top + 1).length);
    };
    measure();
    const sizes = new ResizeObserver(measure);
    for (const watched of [row, ...row.children]) sizes.observe(watched);
    return () => sizes.disconnect();
  }, [order]);

  return (
    <>
      <Part of={parts} part="names" ref={names}>
        {items.map(({ label, value }, index) => (
          <Part key={value} of={parts} part="name">
            <span className="truncate">
              {index > 0 && ", "}
              {label}
            </span>
          </Part>
        ))}
      </Part>
      {hidden > 0 && (
        <Part aria-hidden of={parts} part="count">
          +{hidden}
        </Part>
      )}
    </>
  );
}
