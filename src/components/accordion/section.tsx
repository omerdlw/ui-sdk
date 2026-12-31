import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

import { usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface SectionProps {
  readonly children: ReactNode;
  readonly disabled: boolean;
  readonly id: string;
  readonly label: ReactNode;
  readonly level: 2 | 3 | 4 | 5 | 6;
  readonly onToggle: () => void;
  readonly open: boolean;
  readonly parts: ComponentModel<
    "chevron" | "content" | "heading" | "item" | "label" | "panel" | "trigger",
    "chevron",
    "open"
  >;
}

/** Seconds a section takes to open. */
const PACE = 0.3;

export function Section({
  children,
  disabled,
  id,
  label,
  level,
  onToggle,
  open,
  parts,
}: SectionProps) {
  const press = usePress();
  const fold = useRef<HTMLDivElement>(null);
  /** Shut, and done with closing. */
  const [rested, setRested] = useState(!open);
  const { mode, tempo } = parts.clock;
  if (open && rested) setRested(false);
  if (!open && !rested && mode !== "full") setRested(true);

  const latest = useRef(onToggle);
  useLayoutEffect(() => {
    latest.current = onToggle;
  });
  useLayoutEffect(() => {
    const node = fold.current;
    if (!node || !rested || !("onbeforematch" in node)) return;
    /** The browser's search looks in here too, and opens what it finds. */
    node.setAttribute("hidden", "until-found");
    const onMatch = () => latest.current();
    node.addEventListener("beforematch", onMatch);
    return () => node.removeEventListener("beforematch", onMatch);
  }, [rested]);

  const shared = { of: parts, states: { open } } as const;
  const Chevron = parts.draw.chevron;
  const Heading = `h${level}` as const;

  return (
    <Part {...shared} as="div" part="item">
      <Part {...shared} as={Heading} part="heading">
        <Part
          {...shared}
          {...press.props}
          aria-controls={`${id}panel`}
          aria-expanded={open}
          as="button"
          disabled={disabled}
          focused={press.focused}
          hovered={press.hovered}
          id={`${id}trigger`}
          onClick={onToggle}
          part="trigger"
          pressed={press.pressed}
          type="button"
        >
          <Part {...shared} part="label">
            {label}
          </Part>
          <Part {...shared} aria-hidden hovered={press.hovered} part="chevron">
            <Chevron />
          </Part>
        </Part>
      </Part>
      <Part
        {...shared}
        aria-labelledby={`${id}trigger`}
        as="div"
        id={`${id}panel`}
        inert={!open && !rested}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && !open) setRested(true);
        }}
        part="panel"
        role="region"
        style={{
          transitionDuration: mode === "full" ? `${PACE * tempo}s` : "0s",
        }}
      >
        <div className="min-h-0 overflow-hidden" hidden={rested} ref={fold}>
          <Part {...shared} as="div" part="content">
            {children}
          </Part>
        </div>
      </Part>
    </Part>
  );
}
