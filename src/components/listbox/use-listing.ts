import { type KeyboardEvent, type MouseEvent, useRef, useState } from "react";

import {
  type SelectionMode,
  type SelectionOptions,
  type Sought,
  stepFrom,
  stepOf,
  useFocusRing,
  useSelection,
  useTypeahead,
} from "../../core";

interface ListingOptions extends SelectionOptions {
  readonly texts: readonly string[];
}

/** The list holds focus; the keys and the pointer move through its options. */
export function useListing({ texts, ...options }: ListingOptions) {
  const { chosen, enabled, multiple } = options;
  const selection = useSelection(options);
  const ring = useFocusRing();
  const pointer = useRef("mouse");

  /** The option the keys go on from. */
  const [last, setLast] = useState(-1);
  const [over, setOver] = useState<number | null>(null);
  const [sought, setSought] = useState<Sought>({ index: chosen[0] ?? -1 });
  const active =
    [last, chosen[0] ?? -1].find((at) => enabled[at]) ?? enabled.indexOf(true);

  const goTo = (index: number, extend: boolean) => {
    if (index < 0) return;
    setLast(index);
    setOver(null);
    setSought({ index });
    if (!multiple) selection.choose(index, "only");
    else if (extend) selection.choose(index, "extend");
    else selection.startAt(index);
  };
  const type = useTypeahead({
    current: active,
    enabled,
    onMatch: (index) => goTo(index, false),
    texts,
  });

  /** Without a mouse there is no key to hold, so a tap adds. */
  const modeOf = (event: MouseEvent): SelectionMode => {
    if (event.shiftKey) return "extend";
    const held = event.metaKey || event.ctrlKey;
    const bare = event.detail === 0 || pointer.current !== "mouse";
    return held || bare ? "add" : "only";
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey) return;
    const { key, shiftKey } = event;
    const sideways = key === "ArrowLeft" || key === "ArrowRight";
    const step = sideways ? null : stepOf(key, false);

    if (event.ctrlKey || event.metaKey) {
      if (!multiple || key.toLowerCase() !== "a") return;
      selection.chooseAll();
    } else if (step) goTo(stepFrom(active, step, enabled, false), shiftKey);
    else if (!type(event)) {
      if (key !== " ") return;
      setLast(active);
      setOver(null);
      selection.choose(active, shiftKey ? "extend" : "add");
    }
    event.preventDefault();
  };

  return {
    active,
    focused: ring.focused,
    /** The option the highlight is on. */
    marked: over ?? (ring.focused ? active : null),
    sought,
    list: {
      onBlur: ring.props.onBlur,
      onFocus: (event: Parameters<typeof ring.props.onFocus>[0]) => {
        ring.props.onFocus(event);
        if (last < 0) selection.startAt(active);
      },
      onKeyDown,
      onMouseDown: (event: MouseEvent<HTMLElement>) =>
        event.currentTarget.focus({ preventScroll: true }),
      onPointerDown: (event: { pointerType: string }) => {
        pointer.current = event.pointerType;
      },
      onPointerLeave: () => setOver(null),
    },
    optionAt: (index: number) => ({
      onClick: (event: MouseEvent) => {
        setLast(index);
        selection.choose(index, modeOf(event));
      },
      onPointerMove: (event: { pointerType: string }) => {
        if (enabled[index] && event.pointerType === "mouse") setOver(index);
      },
    }),
  };
}
