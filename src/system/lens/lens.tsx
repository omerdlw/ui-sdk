import type { Place } from "../motion";
import { Part } from "../part";
import { type ComponentModel, useLiquid } from "../theme";

interface LensProps {
  /** What it is among: a list holds only items. */
  readonly as?: "li" | "span";
  readonly of: ComponentModel<"ink" | "lens" | "thumb">;
  /** Where the thumb is. */
  readonly place: Place | undefined;
  readonly present: boolean;
  readonly pressed?: boolean;
}

/** A thumb's glass, over the labels it slides across. Only liquid draws it. */
export function Lens({
  as = "span",
  of: parts,
  place,
  present,
  pressed = false,
}: LensProps) {
  const liquid = useLiquid();
  if (!liquid) return null;
  /** It goes as the thumb goes, so one theme paces both. */
  const shared = {
    "aria-hidden": true,
    as,
    of: { ...parts, motionOf: () => parts.motionOf("thumb") },
    place,
    present,
    pressed,
  };
  return (
    <>
      <Part {...shared} part="ink" />
      <Part {...shared} part="lens" />
    </>
  );
}
