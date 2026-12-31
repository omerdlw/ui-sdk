/** How a number is shown. Short forms such as `1.2K` could not be read back. */
export type NumberFormat = Omit<Intl.NumberFormatOptions, "notation">;

const MINUS = /[-−]/;
const OTHERS = /[^\p{Nd}.,٫٬\-−]/gu;

/** Digits, separators and a minus at the start: a number, or half of one. */
export const NUMERIC = /^[-−]?[\p{Nd}.,٫٬]*$/u;

/** Pasted text without its unit and spaces. */
export const cleanedNumber = (text: string): string =>
  text.replace(OTHERS, "").replace(/(?!^)[-−]/g, "");

/** Writes numbers as a language does, and reads them back. */
export function numbersOf(locale: string, options: NumberFormat = {}) {
  const shown = new Intl.NumberFormat(locale, {
    ...(Object.keys(options).length === 0 && { maximumFractionDigits: 20 }),
    ...options,
  });
  const percent = options.style === "percent";
  const digits = new Intl.NumberFormat(locale, { useGrouping: false });
  const known = new Map(
    Array.from({ length: 10 }, (_, digit) => [
      digits.format(digit),
      `${digit}`,
    ]),
  );
  const decimal =
    digits.formatToParts(1.5).find(({ type }) => type === "decimal")?.value ??
    ".";
  const bare = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 20,
    useGrouping: false,
  });
  /** Moves the point in the text, where no binary crumbs can appear. */
  const shifted = (value: number, places: number) => {
    const [base, power = "0"] = String(value).split("e");
    return Number(`${base}e${Number(power) + places}`);
  };

  /** `null` when empty; `undefined` when it is not a number yet. */
  const read = (text: string): number | null | undefined => {
    const kept = cleanedNumber(text);
    if (kept === "") return null;
    const plain = [...kept.replace(MINUS, "")]
      .map((letter) => known.get(letter) ?? letter)
      .join("");
    const marks = plain.match(/[^\d]/g) ?? [];
    const last = marks.at(-1);
    const at = last === undefined ? -1 : plain.lastIndexOf(last);
    const alone = marks.filter((mark) => mark === last).length === 1;
    /** `1.250` holds thousands where the point is no decimal sign. */
    const thousands =
      marks.length === 1 && last !== decimal && plain.length - at === 4;
    const whole = at >= 0 && alone && !thousands ? plain.slice(0, at) : plain;
    const fraction = plain.slice(whole.length);
    const joined = `${whole.replace(/\D/g, "")}.${fraction.replace(/\D/g, "")}`;
    if (joined === ".") return undefined;
    const value = Number(joined);
    const signed = MINUS.test(kept) && value !== 0 ? -value : value;
    return percent ? shifted(signed, -2) : signed;
  };

  return {
    /** With its groups, currency or unit. */
    format: (value: number): string => shown.format(value),
    /** For writing in: no groups, which would be in the way. */
    plain: (value: number): string =>
      bare.format(percent ? shifted(value, 2) : value),
    /** Reads what was written, to the precision it will be shown with. */
    parse: (text: string): number | null | undefined => {
      const value = read(text);
      if (value == null) return value;
      const { maximumFractionDigits: places = 20 } = shown.resolvedOptions();
      const digitsKept = percent ? places + 2 : places;
      return digitsKept > 15
        ? value
        : shifted(Math.round(shifted(value, digitsKept)), -digitsKept);
    },
  };
}
