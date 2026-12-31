import {
  type AppRouter,
  type RouterLinkProps,
  RouterProvider,
} from "@omerdlw/core/router";
import {
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";

const MOVED = "ui-site-moved";
/** Where the site is served from: "" at a root, "/ui-sdk" on GitHub Pages. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const addressOf = (href: string) =>
  href.startsWith("/") ? `${BASE}${href}` : href;
const pathOf = (address: string) =>
  address.slice(BASE.length).replace(/(.)\/+$/, "$1") || "/";

const go = (href: string, how: "pushState" | "replaceState") => {
  history[how](null, "", addressOf(href));
  window.dispatchEvent(new Event(MOVED));
};

const router: AppRouter = {
  back: () => history.back(),
  prefetch: () => undefined,
  push: (href) => go(href, "pushState"),
  replace: (href) => go(href, "replaceState"),
};

const isPlain = (event: MouseEvent) =>
  event.button === 0 &&
  !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

/** Follows links of the site without loading the page again. */
function SiteLink({ href, onClick, ...link }: RouterLinkProps) {
  return (
    <a
      {...link}
      href={addressOf(href)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !isPlain(event)) return;
        if (!href.startsWith("/") || link.target) return;
        event.preventDefault();
        router.push(href);
      }}
    />
  );
}

const subscribe = (changed: () => void) => {
  window.addEventListener("popstate", changed);
  window.addEventListener(MOVED, changed);
  return () => {
    window.removeEventListener("popstate", changed);
    window.removeEventListener(MOVED, changed);
  };
};

export function Router({ children }: { children: ReactNode }) {
  const pathname = useSyncExternalStore(subscribe, () =>
    pathOf(location.pathname),
  );

  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <RouterProvider link={SiteLink} pathname={pathname} router={router}>
      {children}
    </RouterProvider>
  );
}
