import { add, addFilter, mountArt } from "./svg";

/**
 * How much of a pixel is a word, from its red, green and blue together. The
 * tone keeps glass well away from the words, so light and dark tell them apart.
 */
const INKS = {
  "ui-glass-ink": "-2 -2 -2 0 2.2",
  "ui-glass-ink-dark": "2.5 2.5 2.5 0 -5.4",
};
const NOTHING = "0 0 0 0 0";

/** The filters that colour the words a drop passes over, and not its glass. */
export function mountInk(): () => void {
  const art = mountArt();
  for (const [id, words] of Object.entries(INKS)) {
    const filter = addFilter(art, id);
    add(filter, "feColorMatrix", {
      result: "words",
      values: `${NOTHING} ${NOTHING} ${NOTHING} ${words}`,
    });
    /** Nothing at all counts as black, so inside a panel it would be a word. */
    add(filter, "feComposite", {
      in: "words",
      in2: "SourceGraphic",
      operator: "in",
      result: "written",
    });
    add(filter, "feFlood", {
      result: "accent",
      style: "flood-color: var(--ui-glass-accent)",
    });
    add(filter, "feComposite", {
      in: "accent",
      in2: "written",
      operator: "in",
      result: "ink",
    });
    add(filter, "feComposite", {
      in: "ink",
      in2: "SourceGraphic",
      operator: "over",
    });
  }
  return () => art.remove();
}
