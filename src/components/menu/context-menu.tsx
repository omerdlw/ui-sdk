import { useOverlay } from "@omerdlw/core/hooks";
import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  mergeProps,
  mergeRefs,
  type Point,
  showOnTop,
  Slot,
  useAnchor,
  useBox,
  useOutside,
  useScrollLock,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import type { MenuItem } from "./menu";
import { Rows } from "./rows";
import { menu } from "./spec";
import { textOf } from "./text";
import { useRows } from "./use-rows";

type Spec = typeof menu;

type Items = readonly (MenuItem | "divider")[];

export type ContextMenuProps = VariantsOf<Spec> & {
  /** What it opens over: one element that takes a ref and its props. */
  readonly children: ReactElement;
  /**
   * The rows, or what to show for the thing that was pressed. With none, the
   * browser's own menu opens.
   */
  readonly items: Items | ((target: Element) => Items | null | undefined);
  /** Stands above the rows: what they act on. */
  readonly header?: ReactNode | ((target: Element) => ReactNode);
  readonly onOpenChange?: (open: boolean) => void;
  /** Its name. */
  readonly "aria-label"?: string;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

interface Shown {
  readonly open: boolean;
  readonly at: Point;
  readonly items: Items;
  readonly header: ReactNode;
}

const CLOSED: Shown = {
  at: { x: 0, y: 0 },
  header: null,
  items: [],
  open: false,
};

/** Typing needs the browser's own menu, to paste from. */
const FIELDS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

const entriesOf = (items: Items) => items.filter((item) => item !== "divider");

export function ContextMenu({
  "aria-label": name = "Actions",
  children,
  className,
  header,
  items,
  look,
  motion,
  onOpenChange,
  size,
}: ContextMenuProps) {
  const [shown, setShown] = useState(CLOSED);
  const { at, open } = shown;
  const list = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLElement | null>(null);
  const entries = entriesOf(shown.items);

  const close = () => {
    if (!open) return;
    setShown((current) => ({ ...current, open: false }));
    onOpenChange?.(false);
  };
  const rows = useRows({
    enabled: entries.map((item) => !item.disabled),
    list,
    onTab: () => {
      before.current?.focus({ preventScroll: true });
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

  useScrollLock(open);
  useOverlay(open);
  useOutside(open, [surface], close);
  useAnchor(open, anchor, surface, { at });

  /** However it closes, focus it held goes back. */
  useLayoutEffect(() => {
    const node = surface.current;
    if (!open || !node) return;
    return () => {
      const { activeElement, body } = document;
      if (activeElement === body || node.contains(activeElement))
        before.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  /** Where it stands means nothing once the window has changed. */
  useEffect(() => {
    if (!open) return;
    const leave = () => latest.current();
    window.addEventListener("blur", leave);
    window.addEventListener("resize", leave);
    return () => {
      window.removeEventListener("blur", leave);
      window.removeEventListener("resize", leave);
    };
  }, [open]);

  const onContextMenu = (event: MouseEvent<HTMLElement>) => {
    /** A menu further in has already taken it. */
    if (event.defaultPrevented) return;
    const target = event.target as Element;
    if (target.closest(FIELDS)) return;
    const next = typeof items === "function" ? items(target) : items;
    if (!next?.length) return;
    event.preventDefault();

    const { pointerType } = event.nativeEvent as { pointerType?: string };
    const byKey =
      event.button !== 2 && pointerType !== "touch" && pointerType !== "pen";
    const edges = target.getBoundingClientRect();
    if (!open) before.current = document.activeElement as HTMLElement | null;
    setShown({
      at:
        event.clientX || event.clientY
          ? { x: event.clientX, y: event.clientY }
          : { x: edges.left, y: edges.bottom },
      header: typeof header === "function" ? header(target) : header,
      items: next,
      open: true,
    });
    rows.seek(byKey ? entriesOf(next).findIndex((item) => !item.disabled) : -1);
    if (!open) onOpenChange?.(true);
  };

  const parts = useComponent(menu, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { size },
  });

  const surfaceProps = {
    onBlur: ({ currentTarget, relatedTarget }: FocusEvent) => {
      if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
    },
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    },
    tabIndex: -1,
  };

  return (
    <>
      <Slot onContextMenu={onContextMenu} ref={anchor}>
        {children}
      </Slot>
      <Part
        {...mergeProps(rows.props, surfaceProps)}
        aria-label={name}
        aria-orientation="vertical"
        as="div"
        inert={!open}
        of={parts}
        part="root"
        popover="manual"
        present={open}
        ref={mergeRefs<HTMLDivElement>(surface, showOnTop)}
        role="menu"
      >
        {shown.header != null && shown.header !== false && (
          <Part as="div" of={parts} part="header" role="none">
            {shown.header}
          </Part>
        )}
        <Rows
          active={active}
          box={box}
          items={shown.items}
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
