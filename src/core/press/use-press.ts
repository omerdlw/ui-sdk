import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useRef,
  useState,
} from "react";

import { type FocusRingProps, useFocusRing } from "../focus";
import { type HoverProps, useHover } from "../hover";
import { type Bounds, contains, pressesByKey } from "./press";

export interface PressOptions {
  /** Keeps focus and hover, but lets no activation through. */
  readonly blocked?: boolean;
  /** Whether Enter presses it as Space does; a checkbox knows only Space. */
  readonly enter?: boolean;
}

export interface PressProps extends FocusRingProps, HoverProps {
  onClickCapture: (event: MouseEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onKeyUp: (event: KeyboardEvent) => void;
  onLostPointerCapture: (event: PointerEvent) => void;
  onMouseDown: (event: MouseEvent) => void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
}

export interface Press {
  /** Focused by the keyboard, never by a click. */
  readonly focused: boolean;
  readonly hovered: boolean;
  readonly pressed: boolean;
  readonly props: PressProps;
}

/** A label hands focus to its control. */
const focusableOf = (element: Element) =>
  (element instanceof HTMLLabelElement
    ? element.control
    : element) as HTMLElement | null;

const isLink = (element: Element) => element instanceof HTMLAnchorElement;

export function usePress({
  blocked = false,
  enter = true,
}: PressOptions = {}): Press {
  const hover = useHover();
  const [pressed, setPressed] = useState(false);
  const ring = useFocusRing();
  const held = useRef<Bounds | null>(null);

  return {
    focused: ring.focused,
    hovered: hover.hovered,
    pressed: pressed && !blocked,
    props: {
      ...hover.props,
      onPointerDown: (event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        const { currentTarget, pointerId } = event;
        held.current = currentTarget.getBoundingClientRect();
        currentTarget.setPointerCapture(pointerId);
        setPressed(true);
      },
      onMouseDown: (event) => {
        const { button, currentTarget, defaultPrevented } = event;
        if (defaultPrevented || button !== 0 || isLink(currentTarget)) return;
        event.preventDefault();
        focusableOf(currentTarget)?.focus({ preventScroll: true });
      },
      onPointerMove: (event) => {
        if (!held.current || !event.isPrimary || event.buttons === 0) return;
        setPressed(
          contains(held.current, { x: event.clientX, y: event.clientY }),
        );
      },
      onLostPointerCapture: () => setPressed(false),
      onKeyDown: (event) => {
        if (event.key === "Enter" && !enter) return;
        if (pressesByKey(event.key, isLink(event.currentTarget)))
          setPressed(true);
      },
      onKeyUp: () => setPressed(false),
      onFocus: ring.props.onFocus,
      onBlur: () => {
        ring.props.onBlur();
        setPressed(false);
      },
      onClickCapture: (event) => {
        const bounds = held.current;
        held.current = null;
        const byPointer = event.detail > 0 && bounds !== null;
        const slippedOff =
          byPointer &&
          !contains(bounds, { x: event.clientX, y: event.clientY });
        if (!blocked && !slippedOff) return;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
