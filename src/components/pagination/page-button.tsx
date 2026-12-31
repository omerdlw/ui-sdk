import { Link } from "@omerdlw/core/router";
import { type ReactNode, useEffect } from "react";

import { usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface PageButtonProps {
  readonly parts: ComponentModel<
    "arrow" | "label" | "page" | "thumb",
    string,
    "current"
  >;
  readonly part: "arrow" | "page";
  readonly label: string;
  readonly children: ReactNode;
  readonly current?: boolean;
  /** Stays in reach of the keyboard, so focus is not lost at an end. */
  readonly closed?: boolean;
  readonly href: string | undefined;
  readonly onPress: () => void;
  /** Counts the buttons held down; one is taken off as it is let go. */
  readonly onHold: (count: (held: number) => number) => void;
}

export function PageButton({
  children,
  closed = false,
  current = false,
  href,
  label,
  onHold,
  onPress,
  part,
  parts,
}: PageButtonProps) {
  const press = usePress({ blocked: closed });
  const { pressed } = press;
  useEffect(() => {
    if (!pressed) return;
    onHold((held) => held + 1);
    return () => onHold((held) => held - 1);
  }, [onHold, pressed]);

  const shared = {
    ...press.props,
    "aria-current": current ? "page" : undefined,
    "aria-disabled": closed || undefined,
    "aria-label": label,
    focused: press.focused,
    hovered: press.hovered && !closed,
    of: parts,
    onClick: onPress,
    part,
    pressed,
    states: { current },
  } as const;
  const content = (
    <Part of={parts} part="label" pressed={pressed} states={{ current }}>
      {children}
    </Part>
  );

  if (href !== undefined && !closed)
    return (
      <Part {...shared} as={Link} href={href}>
        {content}
      </Part>
    );
  return (
    <Part {...shared} as="button" type="button">
      {content}
    </Part>
  );
}
