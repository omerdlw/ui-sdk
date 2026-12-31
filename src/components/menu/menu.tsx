import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useRef,
} from "react";

import {
  mergeProps,
  mergeRefs,
  type PopupOptions,
  showOnTop,
  sizeTrigger,
  Slot,
  useBox,
  usePopup,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { Rows } from "./rows";
import { menu } from "./spec";
import { textOf } from "./text";
import { useRows } from "./use-rows";

type Spec = typeof menu;

export interface MenuItem {
  readonly label: ReactNode;
  /** What typing finds it by, when the label is not plain text. */
  readonly text?: string;
  readonly icon?: ReactNode;
  /** Words only: the app listens for the keys. */
  readonly shortcut?: string;
  /** Makes it a link. */
  readonly href?: string;
  /** Marks what cannot be undone. */
  readonly danger?: boolean;
  readonly disabled?: boolean;
  /** Called once the menu has let go of focus. */
  readonly onSelect?: () => void;
}

export type MenuProps = VariantsOf<Spec> &
  Omit<PopupOptions, "focus"> & {
    /** The button that opens it: one element that takes a ref and its props. */
    readonly children: ReactElement;
    /** With none, the button is only a button, and it stays the same element. */
    readonly items: readonly (MenuItem | "divider")[];
    /** Its name; the button's words when left out. */
    readonly "aria-label"?: string;
    readonly className?: string;
    /** Classes per part, on top of the product's theme. */
    readonly look?: LookProp<Spec>;
    /** Motion per part, on top of the product's theme; `false` turns it off. */
    readonly motion?: MotionProp<Spec>;
  };

export function Menu({
  "aria-label": name,
  align = "start",
  children,
  className,
  items,
  look,
  motion,
  size,
  ...options
}: MenuProps) {
  const list = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const { close, open, ...popup } = usePopup({
    ...options,
    align,
    popup: surface,
    trigger: anchor,
  });
  const entries = items.filter((item) => item !== "divider");
  const rows = useRows({
    enabled: entries.map((item) => !item.disabled),
    list,
    onTab: () => {
      anchor.current?.focus({ preventScroll: true });
      close();
    },
    open,
    texts: entries.map(textOf),
  });
  const { active } = rows;
  const { box } = useBox(
    list,
    active < 0 ? null : String(active),
    `${open} ${entries.length}`,
  );

  const parts = useComponent(menu, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { size },
  });
  const { props } = children as ReactElement<{ id?: string }>;
  const triggerId = props.id ?? popup.triggerId;

  const trigger = {
    onClick: ({ detail }: MouseEvent) => {
      /** The keyboard goes to the first row, a pointer to none. */
      if (!open) rows.seek(detail === 0 ? rows.first() : -1);
    },
    onKeyDown: (event: KeyboardEvent) => {
      const { key } = event;
      if (open || event.defaultPrevented) return;
      if (key !== "ArrowDown" && key !== "ArrowUp") return;
      event.preventDefault();
      event.currentTarget.dispatchEvent(
        new window.MouseEvent("click", { bubbles: true, cancelable: true }),
      );
      rows.seek(key === "ArrowDown" ? rows.first() : rows.last());
    },
  };

  return (
    <>
      <Slot
        {...sizeTrigger(children, size)}
        {...(entries.length
          ? {
              ...mergeProps(trigger, popup.triggerProps),
              "aria-haspopup": "menu" as const,
              id: triggerId,
            }
          : null)}
        ref={anchor}
      >
        {children}
      </Slot>
      <Part
        {...mergeProps(rows.props, popup.popupProps)}
        aria-label={name}
        aria-labelledby={name === undefined ? triggerId : undefined}
        aria-orientation="vertical"
        as="div"
        id={popup.popupId}
        inert={!open}
        of={parts}
        part="root"
        popover="manual"
        present={open}
        ref={mergeRefs<HTMLDivElement>(surface, showOnTop)}
        role="menu"
      >
        <Rows
          active={active}
          box={box}
          items={items}
          list={list}
          onChoose={(item) => {
            close();
            item.onSelect?.();
          }}
          onPoint={rows.point}
          parts={parts}
        />
      </Part>
    </>
  );
}
