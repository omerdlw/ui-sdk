import { FLOATING, isInside, PLAIN, SURFACES } from "./materials";

/** Glass this near the screen gets its lens before it is seen. */
const NEAR = "120px";
/** What has opened over the page. */
const OPENED = ":is(:popover-open, :modal)";

/** Lenses cost frames, so a page has only so many; other glass keeps its tint and rim. */
const limitNow = () =>
  Number.parseInt(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--ui-glass-lenses",
    ),
    10,
  ) || 0;

/** Hands the lenses out, and marks the glass that goes without. */
export function startBudget(): () => void {
  const near = new Map<Element, boolean>();
  const holders = new Set<Element>();

  /** Lower goes first. A lens once given stays until another needs it more. */
  const rankOf = (element: Element): number => {
    const seen = near.get(element) ?? element.matches(FLOATING);
    if (seen && element.matches(FLOATING))
      return element.closest(OPENED) ? 0 : 1;
    if (seen) return holders.has(element) ? 2 : 3;
    return holders.has(element) ? 4 : 5;
  };

  const share = () => {
    const all = Array.from(near.keys());
    const chosen = all
      .map((element) => ({ element, rank: rankOf(element) }))
      .filter(({ rank }) => rank < 5)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, limitNow())
      .map(({ element }) => element);
    holders.clear();
    for (const element of chosen) holders.add(element);
    for (const element of all) {
      const plain = !holders.has(element);
      if (element.hasAttribute(PLAIN) !== plain)
        element.toggleAttribute(PLAIN, plain);
    }
  };

  const sight = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries)
        if (near.has(target)) near.set(target, isIntersecting);
      share();
    },
    { rootMargin: NEAR },
  );

  const drop = (element: Element) => {
    sight.unobserve(element);
    near.delete(element);
    element.removeAttribute(PLAIN);
  };

  const scan = () => {
    const found = new Set(
      Array.from(document.querySelectorAll(SURFACES)).filter(
        (element) => element.matches(FLOATING) || !isInside(element),
      ),
    );
    const gone = Array.from(near.keys()).filter(
      (element) => !found.has(element),
    );
    const added = Array.from(found).filter((element) => !near.has(element));
    if (gone.length + added.length === 0) return;
    for (const element of gone) drop(element);
    const known = new Map(near);
    near.clear();
    /** In the order of the page, whenever they came. */
    for (const element of found)
      near.set(element, known.get(element) ?? element.matches(FLOATING));
    for (const element of added) sight.observe(element);
    share();
  };

  const page = new MutationObserver(scan);
  page.observe(document.body, {
    attributeFilter: ["class"],
    attributes: true,
    childList: true,
    subtree: true,
  });
  scan();

  return () => {
    page.disconnect();
    sight.disconnect();
    for (const element of near.keys()) element.removeAttribute(PLAIN);
  };
}
