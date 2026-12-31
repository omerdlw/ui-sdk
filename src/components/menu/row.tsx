import { Link } from "@omerdlw/core/router";
import type { PointerEvent } from "react";

import { usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";
import type { MenuItem } from "./menu";

interface RowProps {
  readonly active: boolean;
  readonly index: number;
  readonly item: MenuItem;
  readonly onChoose: () => void;
  readonly onPoint: () => void;
  readonly parts: ComponentModel<
    "icon" | "item" | "label" | "shortcut",
    string,
    "active" | "danger"
  >;
}

export function Row({
  active,
  index,
  item,
  onChoose,
  onPoint,
  parts,
}: RowProps) {
  const { danger = false, disabled = false, href, icon, label } = item;
  const press = usePress({ blocked: disabled });
  const shared = {
    of: parts,
    pressed: press.pressed,
    states: { active, danger },
  } as const;
  const row = {
    ...press.props,
    ...shared,
    "aria-disabled": disabled || undefined,
    "data-value": index,
    onClick: onChoose,
    onPointerMove: (event: PointerEvent) => {
      press.props.onPointerMove(event);
      if (event.pointerType === "mouse" && !disabled) onPoint();
    },
    part: "item",
    role: "menuitem",
    tabIndex: -1,
  } as const;
  const content = (
    <>
      {icon != null && (
        <Part {...shared} aria-hidden part="icon">
          {icon}
        </Part>
      )}
      <Part {...shared} part="label">
        {label}
      </Part>
      {item.shortcut !== undefined && (
        <Part {...shared} part="shortcut">
          {item.shortcut}
        </Part>
      )}
    </>
  );

  if (href !== undefined && !disabled)
    return (
      <Part {...row} as={Link} href={href}>
        {content}
      </Part>
    );
  return (
    <Part {...row} as="button" type="button">
      {content}
    </Part>
  );
}
