import { useRef } from "react";

import { between, joined, toggled } from "./selection";

/** Alone, beside the rest, or everything from the last one to here. */
export type SelectionMode = "add" | "extend" | "only";

export interface SelectionOptions {
  /** In the order of the list. */
  readonly chosen: readonly number[];
  readonly enabled: readonly boolean[];
  readonly multiple: boolean;
  readonly onChange: (chosen: readonly number[]) => void;
}

export function useSelection({
  chosen,
  enabled,
  multiple,
  onChange,
}: SelectionOptions) {
  /** Where a range begins. */
  const anchor = useRef(-1);

  /** A choice that is closed can neither be made nor taken back. */
  const change = (next: readonly number[]) => {
    const locked = multiple ? chosen.filter((at) => !enabled[at]) : [];
    const all = joined(locked, next);
    const same =
      all.length === chosen.length && all.every((at, i) => at === chosen[i]);
    if (!same) onChange(all);
  };

  return {
    choose: (index: number, mode: SelectionMode) => {
      if (!enabled[index]) return;
      const ranging = multiple && mode === "extend" && anchor.current >= 0;
      if (!ranging) anchor.current = index;
      if (ranging) change(between(anchor.current, index, enabled));
      else if (multiple && mode === "add") change(toggled(chosen, index));
      else change([index]);
    },
    chooseAll: () => {
      if (multiple) change(between(0, enabled.length - 1, enabled));
    },
    startAt: (index: number) => {
      anchor.current = index;
    },
  };
}
