/** The first letter of the first and the last word. Capitals are left to CSS, which knows the language. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words.at(-1)] : words;
  return ends.map((word = "") => Array.from(word)[0] ?? "").join("");
}
