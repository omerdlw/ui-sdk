/** Letters without case or accents; the Turkish `ı` and `İ` become `i`. */
const folded = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");

/** Which texts hold every word of the query, wherever it stands in them. */
export function matching(
  texts: readonly string[],
  query: string,
): readonly boolean[] {
  const words = folded(query).split(/\s+/).filter(Boolean);
  return texts.map((text) => {
    const within = folded(text);
    return words.every((word) => within.includes(word));
  });
}
