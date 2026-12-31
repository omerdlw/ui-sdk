const inOrder = (indexes: Iterable<number>): readonly number[] =>
  [...new Set(indexes)].sort((a, b) => a - b);

/** Everything open from one item to another, both included. */
export function between(
  from: number,
  to: number,
  enabled: readonly boolean[],
): readonly number[] {
  const [start, end] = from < to ? [from, to] : [to, from];
  return enabled.flatMap((on, at) =>
    on && at >= start && at <= end ? [at] : [],
  );
}

export const toggled = (
  chosen: readonly number[],
  index: number,
): readonly number[] =>
  chosen.includes(index)
    ? chosen.filter((at) => at !== index)
    : inOrder([...chosen, index]);

export const joined = (
  a: readonly number[],
  b: readonly number[],
): readonly number[] => inOrder([...a, ...b]);
