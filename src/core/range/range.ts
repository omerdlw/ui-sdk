export interface Range {
  readonly min: number;
  readonly max: number;
  /** Counted from `min`. */
  readonly step: number;
}

export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(value, max));

const decimalsOf = (value: number): number => {
  const [digits = "", power = "0"] = String(value).split("e");
  return Math.max((digits.split(".")[1]?.length ?? 0) - Number(power), 0);
};

/** The nearest step, without the crumbs of binary arithmetic. */
export function snap(value: number, { max, min, step }: Range): number {
  const last = Math.floor((max - min) / step + 1e-9);
  const steps = clamp(Math.round((value - min) / step), 0, last);
  const decimals = Math.max(decimalsOf(step), decimalsOf(min));
  return Number((min + steps * step).toFixed(decimals));
}

export const fractionOf = (
  value: number,
  { max, min }: Pick<Range, "max" | "min">,
): number => (max > min ? clamp((value - min) / (max - min), 0, 1) : 0);

export const valueAt = (fraction: number, range: Range): number =>
  snap(range.min + fraction * (range.max - range.min), range);

/** The step after a value, or `times` steps: up when positive, else down. */
export function stepped(
  value: number,
  times: number,
  { max, min, step }: Range,
): number {
  const from = Number.isFinite(min) ? min : 0;
  const at = (value - from) / step;
  const near = times > 0 ? Math.floor(at + 1e-9) : Math.ceil(at - 1e-9);
  const last = Math.floor((max - from) / step + 1e-9);
  const steps = Math.min(near + times, last);
  const decimals = Math.max(decimalsOf(step), decimalsOf(from));
  const next = Number((from + steps * step).toFixed(decimals));
  /** Past the last whole step, a value higher still does not go back. */
  const kept = times > 0 ? Math.max(next, value) : next;
  return clamp(kept, min, max);
}
