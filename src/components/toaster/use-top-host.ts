import {
  type RefObject,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";

import { showOnTop } from "../../core";

/** An open dialog shuts off all that stands outside it, toasts included. */
const topmost = () =>
  [...document.querySelectorAll("dialog:modal:not([inert])")].at(-1) ??
  document.body;

function lift(host: HTMLElement, region: HTMLElement, again: boolean) {
  const home = topmost();
  const moved = host.parentElement !== home;
  if (moved) home.append(host);
  else if (!again || region.contains(document.activeElement)) return;
  if (region.matches(":popover-open")) region.hidePopover();
  showOnTop(region);
}

const never = () => () => {
  /* It does not change again. */
};

/**
 * A place of its own for the toasts, kept over and inside whatever is open. A
 * server has none, so the first draw in the browser has none either.
 */
export function useTopHost(
  region: RefObject<HTMLElement | null>,
  { newest, some }: { newest: string | undefined; some: boolean },
): HTMLElement | null {
  const drawn = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [host] = useState(() =>
    typeof document === "undefined" ? null : document.createElement("div"),
  );

  useLayoutEffect(() => {
    document.body.append(host!);
    return () => host!.remove();
  }, [host]);

  useLayoutEffect(() => {
    if (region.current) lift(host!, region.current, true);
  }, [drawn, host, newest, region]);

  useLayoutEffect(() => {
    if (!some) return;
    const watcher = new MutationObserver(() => {
      if (region.current) lift(host!, region.current, false);
    });
    watcher.observe(document, {
      attributeFilter: ["inert", "open"],
      childList: true,
      subtree: true,
    });
    return () => watcher.disconnect();
  }, [host, region, some]);

  return drawn ? host : null;
}
