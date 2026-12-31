import { type RefObject, useLayoutEffect } from "react";

/** An option the keys went to. A new object asks again for the same one. */
export interface Sought {
  readonly index: number;
}

/** Brings a list's option into sight, once the list is open and has its height. */
export function useScrollTo(
  sought: Sought,
  open: boolean,
  list: RefObject<HTMLElement | null>,
): void {
  useLayoutEffect(() => {
    const parent = list.current;
    const option =
      parent?.querySelectorAll<HTMLElement>("[data-value]")[sought.index];
    if (!open || !parent || !option) return;
    const pad = Number.parseFloat(getComputedStyle(parent).paddingTop);
    const top = option.offsetTop - pad;
    const bottom = option.offsetTop + option.offsetHeight + pad;
    if (top < parent.scrollTop) parent.scrollTo({ top });
    else if (bottom > parent.scrollTop + parent.clientHeight)
      parent.scrollTo({ top: bottom - parent.clientHeight });
  }, [list, open, sought]);
}
