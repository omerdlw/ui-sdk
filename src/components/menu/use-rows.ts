import {
  type KeyboardEvent,
  type RefObject,
  useLayoutEffect,
  useState,
} from "react";

import {
  type Sought,
  stepFrom,
  stepOf,
  useScrollTo,
  useTypeahead,
} from "../../core";

interface RowsOptions {
  readonly enabled: readonly boolean[];
  readonly list: RefObject<HTMLElement | null>;
  readonly open: boolean;
  readonly texts: readonly string[];
  /** Tab goes on from the button, as if the menu were not there. */
  readonly onTab: () => void;
}

/** Each row takes focus itself, since it may be a link. */
export function useRows({ enabled, list, onTab, open, texts }: RowsOptions) {
  const [active, setActive] = useState(-1);
  const [sought, setSought] = useState<Sought>({ index: -1 });
  useScrollTo(sought, open, list);

  const rowAt = (index: number) =>
    list.current?.querySelectorAll<HTMLElement>("[data-value]")[index];
  const seek = (index: number) => {
    setActive(index);
    setSought({ index });
  };
  const point = (index: number) => {
    if (index === active) return;
    setActive(index);
  };
  useLayoutEffect(() => {
    if (!open) return;
    const row =
      active < 0
        ? list.current?.parentElement
        : list.current?.querySelectorAll<HTMLElement>("[data-value]")[active];
    row?.focus({ preventScroll: true });
  }, [active, list, open]);

  const type = useTypeahead({
    current: active,
    enabled,
    onMatch: seek,
    texts,
  });

  return {
    active,
    point,
    seek,
    first: () => enabled.indexOf(true),
    last: () => enabled.lastIndexOf(true),
    props: {
      onKeyDown: (event: KeyboardEvent) => {
        if (event.defaultPrevented) return;
        const { altKey, ctrlKey, key, metaKey } = event;
        if (key === "Tab") {
          onTab();
          return;
        }
        if (type(event)) {
          event.preventDefault();
          return;
        }
        if (altKey || ctrlKey || metaKey) return;
        const sideways = key === "ArrowLeft" || key === "ArrowRight";
        const step = sideways ? null : stepOf(key, false);
        if (step) seek(stepFrom(active, step, enabled));
        else if (key === "Enter" || key === " ") rowAt(active)?.click();
        else return;
        event.preventDefault();
      },
      /** Firefox clicks when Space is let go, whatever became of its press. */
      onKeyUp: (event: KeyboardEvent) => {
        if (event.key === " ") event.preventDefault();
      },
      onPointerLeave: () => setActive(-1),
    },
  };
}
