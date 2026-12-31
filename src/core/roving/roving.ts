type Step = "first" | "last" | "next" | "previous";

export function stepOf(key: string, rightToLeft: boolean): Step | null {
  switch (key) {
    case "ArrowDown":
      return "next";
    case "ArrowUp":
      return "previous";
    case "ArrowRight":
      return rightToLeft ? "previous" : "next";
    case "ArrowLeft":
      return rightToLeft ? "next" : "previous";
    case "Home":
      return "first";
    case "End":
      return "last";
    default:
      return null;
  }
}

/** Skips what is disabled; at an end it goes round, or stays. -1 when nothing is open. */
export function stepFrom(
  index: number,
  step: Step,
  enabled: readonly boolean[],
  round = true,
): number {
  const open = enabled.flatMap((on, at) => (on ? [at] : []));
  if (step === "first") return open[0] ?? -1;
  if (step === "last") return open.at(-1) ?? -1;
  const next =
    step === "next"
      ? open.find((at) => at > index)
      : open.findLast((at) => at < index);
  if (next !== undefined) return next;
  if (!round && enabled[index]) return index;
  return (step === "next" ? open[0] : open.at(-1)) ?? -1;
}

/** The one item Tab reaches. */
export const tabStopOf = (
  current: number,
  enabled: readonly boolean[],
): number => (enabled[current] ? current : enabled.indexOf(true));
