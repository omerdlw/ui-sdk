import type { ComponentProps, SVGProps } from "react";

import { fractionOf, mergeRefs } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useLevel,
  type VariantsOf,
} from "../../system";
import { progress } from "./spec";

type Spec = typeof progress;

type ProgressOwnProps = VariantsOf<Spec> & {
  /** How far it is; `null` while nobody knows. */
  readonly value: number | null;
  readonly max?: number;
  /** The value in words, for the reader: `3 of 8 files`. */
  readonly format?: (value: number, max: number) => string;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type ProgressProps = ProgressOwnProps &
  Omit<ComponentProps<"div">, keyof ProgressOwnProps | "children" | "role">;

const CIRCLE = {
  cx: 16,
  cy: 16,
  fill: "none",
  pathLength: 1,
  r: 14,
  strokeLinecap: "round",
  strokeWidth: 4,
} as const satisfies SVGProps<SVGCircleElement>;

export function Progress({
  className,
  format,
  look,
  max = 100,
  motion,
  ref,
  shape = "bar",
  size,
  value,
  ...element
}: ProgressProps) {
  const waiting = value === null;
  const fraction = fractionOf(value ?? 0, { max, min: 0 });

  const parts = useComponent(progress, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: {
      complete: fraction === 1,
      empty: !waiting && fraction === 0,
      waiting,
    },
    variants: { shape, size },
  });
  const level = useLevel({
    clock: parts.clock,
    move: parts.motionOf("fill").move,
    name: "--ui-progress-level",
    to: fraction,
  });

  const calm = { "data-calm": parts.clock.mode === "full" ? undefined : "" };
  const root = {
    ...element,
    ...calm,
    "aria-valuemax": max,
    "aria-valuemin": 0,
    "aria-valuenow": waiting ? undefined : fraction * max,
    "aria-valuetext": waiting ? undefined : format?.(value, max),
    of: parts,
    part: "root",
    role: "progressbar",
    style: { ...level.style, ...element.style },
  } as const;

  if (shape === "ring")
    return (
      <Part {...root} as="span" ref={mergeRefs<HTMLElement>(level.ref, ref)}>
        <svg className="block size-full overflow-visible" viewBox="0 0 32 32">
          <Part {...CIRCLE} as="circle" of={parts} part="track" />
          <Part {...CIRCLE} {...calm} as="circle" of={parts} part="fill" />
        </svg>
      </Part>
    );
  return (
    <Part {...root} as="div" ref={mergeRefs(level.ref, ref)}>
      <Part of={parts} part="track" />
      <Part {...calm} of={parts} part="fill" />
    </Part>
  );
}
