/** `decimal` takes one point or comma. A pattern also has to match half-written text. */
export type Allowed = "digits" | "decimal" | RegExp;

const PATTERNS = { digits: /^\d*$/, decimal: /^\d*[.,]?\d*$/ } as const;

export const allows = (allowed: Allowed, text: string): boolean =>
  (typeof allowed === "string" ? PATTERNS[allowed] : allowed).test(text);

/** What is left of pasted text once units, spaces and thousands are gone. */
export function cleaned(allowed: Allowed, text: string): string {
  if (typeof allowed !== "string") return text.trim();
  if (allowed === "digits") return text.replace(/\D/g, "");
  const kept = text.replace(/[^\d.,]/g, "");
  const separators = new Set(kept.match(/[.,]/g));
  if (separators.size < 2) return kept;
  const at = Math.max(kept.lastIndexOf("."), kept.lastIndexOf(","));
  return kept.slice(0, at).replace(/[.,]/g, "") + kept.slice(at);
}
