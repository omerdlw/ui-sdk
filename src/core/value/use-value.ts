import { useState } from "react";

export interface ValueOptions<T> {
  /** When set, the app owns the value and has to answer `onChange`. */
  readonly value?: T;
  readonly defaultValue: T;
  readonly onChange?: (value: T) => void;
}

export function useValue<T>({
  defaultValue,
  onChange,
  value,
}: ValueOptions<T>): readonly [T, (next: T) => void] {
  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;

  const change = (next: T) => {
    if (Object.is(next, current)) return;
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  return [current, change];
}
