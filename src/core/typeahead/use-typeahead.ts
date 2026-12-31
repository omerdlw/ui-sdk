import { type KeyboardEvent, useRef } from "react";

import { matchOf } from "./typeahead";

export interface TypeaheadOptions {
  readonly texts: readonly string[];
  readonly enabled: readonly boolean[];
  readonly current: number;
  readonly onMatch: (index: number) => void;
}

/** Letters typed closer together than this make one word. */
const PAUSE = 700;

/** Finds an item by its first letters. Returns whether it took the key. */
export function useTypeahead({
  current,
  enabled,
  onMatch,
  texts,
}: TypeaheadOptions): (event: KeyboardEvent) => boolean {
  const typed = useRef({ at: 0, text: "" });

  return ({ altKey, ctrlKey, key, metaKey, timeStamp }) => {
    if (altKey || ctrlKey || metaKey || [...key].length !== 1) return false;
    const { at, text } = typed.current;
    const before = timeStamp - at < PAUSE ? text : "";
    if (key === " " && before === "") return false;
    typed.current = { at: timeStamp, text: before + key };
    const match = matchOf(texts, enabled, typed.current.text, current);
    if (match >= 0) onMatch(match);
    return true;
  };
}
