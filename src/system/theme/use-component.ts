import type { ComponentType } from "react";

import type { Clock, PartMotion } from "../motion";
import {
  type Component,
  type DrawnOf,
  type LookProp,
  mergeMotionProp,
  type MotionProp,
  type PartOf,
  type StateOf,
  type VariantsOf,
} from "./component";
import { useClock, useResolved } from "./provider";

export interface ComponentUse<S> {
  readonly look?: LookProp<S>;
  readonly motion?: MotionProp<S>;
  /** What holds for the whole component; a part can add its own. */
  readonly states?: Readonly<Partial<Record<StateOf<S>, boolean>>>;
  readonly variants: VariantsOf<S>;
}

/** One rendered component: everything its parts need to draw themselves. */
export interface ComponentModel<
  Part extends string = string,
  Drawn extends string = string,
  State extends string = string,
> {
  readonly name: string;
  /** The states that hold for a part, weakest first. */
  readonly activeOf: (
    own?: Readonly<Partial<Record<State, boolean>>>,
  ) => readonly string[];
  readonly clock: Clock;
  readonly draw: Readonly<Record<Drawn, ComponentType>>;
  readonly className: (part: Part) => string;
  readonly motionOf: (part: Part) => PartMotion<string>;
}

/** The same component for a change nobody waited for: it happens at once. */
export const still = <M extends ComponentModel<never, never, never>>(
  model: M,
): M => ({ ...model, clock: { ...model.clock, mode: "still" } });

export function useComponent<C extends Component>(
  component: C,
  { look, motion, states, variants }: ComponentUse<C>,
): ComponentModel<PartOf<C>, DrawnOf<C>, StateOf<C>> {
  const resolved = useResolved(component);
  const clock = useClock(motion === false);
  const motions = motion
    ? mergeMotionProp(resolved.motion, motion)
    : resolved.motion;

  return {
    name: component.name,
    activeOf: (own) => {
      const on: Readonly<Partial<Record<string, boolean>>> = {
        ...states,
        ...own,
      };
      return component.states.filter((state) => on[state]);
    },
    clock,
    draw: resolved.draw,
    className: (part) => resolved.look[part](variants, look?.[part]),
    motionOf: (part) => motions[part] ?? {},
  };
}
