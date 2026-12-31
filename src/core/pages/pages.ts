/** A page, or what stands for the pages left out on one side. */
export type PageSlot = number | "after" | "before";

const run = (from: number, to: number): readonly number[] =>
  Array.from({ length: Math.max(to - from + 1, 0) }, (_, at) => from + at);

/**
 * The first page, the last, and `siblings` on each side of the current one.
 * Always as many slots, so nothing moves from under the pointer; a gap never
 * hides a single page.
 */
export function pagesOf(
  page: number,
  count: number,
  siblings: number,
): readonly PageSlot[] {
  const slots = siblings * 2 + 5;
  if (count <= slots) return run(1, count);
  const edge = slots - 2;
  if (page <= edge - siblings) return [...run(1, edge), "after", count];
  if (page > count - edge + siblings)
    return [1, "before", ...run(count - edge + 1, count)];
  return [
    1,
    "before",
    ...run(page - siblings, page + siblings),
    "after",
    count,
  ];
}
