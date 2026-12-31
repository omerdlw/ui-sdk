const letters = new Intl.Collator(undefined, { sensitivity: "base" });

const startsWith = (text: string, query: string): boolean =>
  letters.compare(text.slice(0, query.length), query) === 0;

/** The next text that begins with what was typed; -1 when none does. */
export function matchOf(
  texts: readonly string[],
  enabled: readonly boolean[],
  typed: string,
  current: number,
): number {
  const [first = ""] = typed;
  const repeats = [...typed].every((letter) => letter === first);
  const query = repeats ? first : typed;
  const from = Math.max(current, 0) + (repeats && current >= 0 ? 1 : 0);
  for (let step = 0; step < texts.length; step += 1) {
    const at = (from + step) % texts.length;
    if (enabled[at] && startsWith(texts[at] ?? "", query)) return at;
  }
  return -1;
}
