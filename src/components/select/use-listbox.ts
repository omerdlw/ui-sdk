import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useState,
} from "react";

import {
  matching,
  type Sought,
  stepFrom,
  stepOf,
  useTypeahead,
} from "../../core";
import type { Answer, Results } from "./use-results";

interface ListboxOptions {
  /** The first choice, where the list opens; -1 for none. */
  readonly chosen: number;
  readonly enabled: readonly boolean[];
  readonly texts: readonly string[];
  /** The words the search looks in. */
  readonly searched: readonly string[];
  readonly values: readonly string[];
  /** Set when the options are found somewhere else. */
  readonly results: Results | null;
  /** Whether an element is the trigger, or in the popup. */
  readonly isInside: (node: Element | null) => boolean;
  /** Choosing one leaves the list open for the next. */
  readonly multiple: boolean;
  /** Letters narrow the list instead of going to an option. */
  readonly searchable: boolean;
  readonly onChoose: (index: number) => void;
  /** The keys are about to close the list, so focus has to be back. */
  readonly onLeave: () => void;
}

/** Focus stays on the trigger or in the search; the keys move `active`. */
export function useListbox({
  chosen,
  enabled,
  isInside,
  multiple,
  onChoose,
  onLeave,
  results,
  searchable,
  searched,
  texts,
  values,
}: ListboxOptions) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  /** Where among the options in sight the keys went, to scroll there. */
  const [sought, setSought] = useState<Sought>({ index: -1 });

  const all = texts.map(() => true);
  const shown = results ? all : matching(searched, query);
  /** What is out of sight, or answers an earlier text, is passed over too. */
  const reachable = enabled.map(
    (on, index) => on && shown[index] === true && !results?.stale,
  );

  const seek = (index: number, among = shown) => {
    setActive(index);
    setSought({ index: among.slice(0, index).filter(Boolean).length });
  };
  /** Where a list opens or a search begins: at the choice, else at the top. */
  const begin = (text: string) =>
    seek(text === "" && enabled[chosen] ? chosen : enabled.indexOf(true), all);

  /** A new answer: the option at hand stays at hand when it is still there. */
  const [seen, setSeen] = useState<{
    answer: Answer | null;
    values: readonly string[];
  }>({ answer: null, values });
  const answer = results?.answer ?? null;
  if (answer !== seen.answer) {
    setSeen({ answer, values });
    const again = seen.answer?.query === answer?.query;
    const at = again ? values.indexOf(seen.values[active] ?? "") : -1;
    if (at >= 0) setActive(at);
    else begin(answer?.query ?? "");
  }

  const search = (text: string) => {
    setQuery(text);
    if (results) {
      results.ask(text);
      return;
    }
    const found = matching(searched, text);
    seek(
      enabled.findIndex((on, index) => on && found[index]),
      found,
    );
  };
  const show = (text = "") => {
    setOpen(true);
    if (results) {
      setQuery(text);
      results.ask(text, true);
      if (results.answer?.query === text) begin(text);
      return;
    }
    search(text);
    if (text === "" && enabled[chosen]) begin(text);
  };
  const close = () => {
    setOpen(false);
    results?.stop();
  };
  /** Focus that goes between the trigger and the search has not left. */
  const onBlur = ({ relatedTarget }: FocusEvent) => {
    if (!isInside(relatedTarget)) close();
  };
  const leave = () => {
    onLeave();
    close();
  };
  const choose = (index: number) => {
    if (!reachable[index]) return;
    onChoose(index);
    if (multiple) setActive(index);
    else leave();
  };

  const type = useTypeahead({
    current: open ? active : chosen,
    enabled,
    onMatch: (index) => {
      setOpen(true);
      seek(index);
    },
    texts,
  });

  /** The keys that work the same on the trigger and in the search. */
  const onOpenKey = (event: KeyboardEvent): boolean => {
    const { key } = event;
    const step = key === "ArrowDown" || key === "ArrowUp";
    if (key === "Tab") {
      if (!multiple) choose(active);
      leave();
      return true;
    }
    if (key === "Escape") {
      event.stopPropagation();
      leave();
    } else if (key === "Enter") {
      if (results?.failed) results.retry();
      else choose(active);
    } else if (step)
      seek(stepFrom(active, stepOf(key, false)!, reachable, false));
    else return false;
    event.preventDefault();
    return true;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    const { altKey, ctrlKey, key, metaKey } = event;
    const held = ctrlKey || metaKey;
    if (open && key === "Tab") {
      onOpenKey(event);
      return;
    }
    if (searchable) {
      if (!open && !held && !altKey && key !== " " && [...key].length === 1) {
        event.preventDefault();
        show(key);
        return;
      }
    } else if (type(event)) {
      event.preventDefault();
      return;
    }
    if (held) return;
    if (open && onOpenKey(event)) return;
    const sideways = key === "ArrowLeft" || key === "ArrowRight";
    const step = sideways ? null : stepOf(key, false);

    if (key === "Enter" || key === " ") {
      if (open) choose(active);
      else show();
    } else if (step && open) seek(stepFrom(active, step, reachable, false));
    else if (step) show();
    else return;
    event.preventDefault();
  };

  return {
    active,
    choose,
    close,
    hover: (index: number) => {
      if (reachable[index]) setActive(index);
    },
    onBlur,
    open,
    query,
    search,
    /** For the search box, where the other keys belong to the text. */
    onSearchKey: (event: KeyboardEvent) => {
      if (!open || event.nativeEvent.isComposing) return;
      onOpenKey(event);
    },
    shown,
    sought,
    trigger: {
      onBlur,
      onClick: (event: MouseEvent) => {
        if (event.defaultPrevented) return;
        if (open) leave();
        else show();
      },
      onKeyDown,
      /** Firefox clicks when Space is let go, whatever became of its press. */
      onKeyUp: (event: KeyboardEvent) => {
        if (event.key === " ") event.preventDefault();
      },
      onMouseDown: (event: MouseEvent) => {
        /** The search keeps focus, or its loss would close what a click closes. */
        if (open && searchable) event.preventDefault();
      },
    },
  };
}
