import { type KeyboardEvent, useMemo, useState } from "react";

import {
  clamp,
  type NumberFormat,
  numbersOf,
  type Range,
  stepped,
} from "../../core";

interface NumberOptions {
  readonly closed: boolean;
  readonly format: NumberFormat | undefined;
  readonly locale: string;
  readonly onChange: (value: number | null) => void;
  readonly range: Range;
  readonly value: number | null;
}

const KEYS: Readonly<Record<string, number>> = {
  ArrowDown: -1,
  ArrowUp: 1,
  PageDown: -10,
  PageUp: 10,
};

/** Keeps the text being written apart from the number the app is told. */
export function useNumber({
  closed,
  format,
  locale,
  onChange,
  range,
  value,
}: NumberOptions) {
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  /** The options are often written in place, new at every render. */
  const key = JSON.stringify(format);
  const numbers = useMemo(
    () => numbersOf(locale, JSON.parse(key ?? "{}") as NumberFormat),
    [key, locale],
  );

  const { max, min } = range;
  const inside = (one: number) => clamp(one, min, max);
  const written = draft === null ? value : numbers.parse(draft);
  /** What a step starts from: what is on the page, if it is a number. */
  const base = written === undefined ? value : written;

  /** Inside the limits it was told already; else it is told now, corrected. */
  const commit = () => {
    if (draft === null) return;
    if (typeof written === "number" && inside(written) !== written)
      onChange(inside(written));
    setDraft(null);
  };
  const step = (times: number) => {
    if (closed) return;
    const zero = inside(0);
    onChange(
      base === null && zero !== 0 ? zero : stepped(base ?? 0, times, range),
    );
    setDraft(null);
  };

  const shown = () => {
    if (value === null) return "";
    return focused ? numbers.plain(value) : numbers.format(value);
  };

  return {
    atMax: base !== null && base >= max,
    atMin: base !== null && base <= min,
    commit,
    focused,
    /** In words for the reader, when it is more than a number. */
    spoken: value !== null && format ? numbers.format(value) : undefined,
    step,
    text: draft ?? shown(),
    write: (text: string) => {
      setDraft(text);
      const next = numbers.parse(text);
      if (next === undefined) return;
      if (next === null || inside(next) === next) onChange(next);
    },
    props: {
      onBlur: () => {
        setFocused(false);
        commit();
      },
      onFocus: () => setFocused(true),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.nativeEvent.isComposing) return;
        /** A form sent by Enter gets the corrected number. */
        if (event.key === "Enter") commit();
        const times = KEYS[event.key];
        if (times === undefined || event.altKey) return;
        if (event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        step(event.shiftKey && Math.abs(times) === 1 ? times * 10 : times);
      },
    },
  };
}
