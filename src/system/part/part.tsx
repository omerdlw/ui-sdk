import type {
  ComponentPropsWithRef,
  CSSProperties,
  ElementType,
  Ref,
} from "react";

import { mergeRefs, usePresence } from "../../core";
import { type Place, useMotion, usePlace } from "../motion";
import { type ComponentModel, useLiquid } from "../theme";

interface PartOwnProps<
  Name extends string,
  As extends ElementType,
  State extends string = string,
> {
  readonly as?: As;
  readonly of: ComponentModel<Name, string, State>;
  readonly part: Name;
  readonly focused?: boolean;
  readonly hovered?: boolean;
  readonly pressed?: boolean;
  /** States of this part alone, over those of the component. */
  readonly states?: Readonly<Partial<Record<State, boolean>>>;
  /** Lays the part over a box; a box at another place is travelled to. */
  readonly place?: Place;
  /** When it turns false the part plays `exit`, then leaves the page. */
  readonly present?: boolean;
  /** Plays `enter` even when it is there from its owner's first render. */
  readonly appear?: boolean;
  /** Runs once `exit` has played; the part then stays until its owner goes. */
  readonly onExit?: () => void;
}

export type PartProps<
  Name extends string,
  As extends ElementType,
  State extends string = string,
> = PartOwnProps<Name, As, State> &
  Omit<ComponentPropsWithRef<As>, keyof PartOwnProps<Name, As> | "className">;

interface BodyProps extends PartOwnProps<string, ElementType> {
  readonly arrives: boolean;
  readonly onLeft: () => void;
  readonly ref?: Ref<HTMLElement>;
  readonly style?: CSSProperties;
}

const flag = (on: boolean) => (on ? "" : undefined);

function Body({
  arrives,
  as: Element = "span",
  focused = false,
  hovered = false,
  of: component,
  onLeft,
  part,
  place,
  present = true,
  pressed = false,
  ref,
  states,
  style,
  ...props
}: BodyProps) {
  const { clock } = component;
  const moments = component.motionOf(part);
  const active = component.activeOf(states);
  const liquid = useLiquid();
  /** Glass that moves under a press by itself leaves such a part alone. */
  const ownMotion =
    liquid &&
    (clock.mode !== "full" ||
      moments.hover !== undefined ||
      moments.press !== undefined);
  const travel = usePlace({ clock, move: moments.move, place });
  const motion = useMotion({
    active: [
      ...active,
      ...(travel.moving ? ["move"] : []),
      ...(hovered ? ["hover"] : []),
      ...(pressed ? ["press"] : []),
    ],
    arrives,
    clock,
    motion: moments,
    onLeft,
    present,
  });
  const flags = Object.fromEntries(
    active.map((state) => [`data-${state}`, ""]),
  );

  return (
    <Element
      data-focused={flag(focused)}
      data-hovered={flag(hovered)}
      data-moving={flag(travel.moving)}
      data-own-motion={flag(ownMotion)}
      data-part={part === "root" ? component.name : `${component.name}-${part}`}
      data-pressed={flag(pressed)}
      {...flags}
      {...props}
      className={component.className(part)}
      ref={mergeRefs(motion.ref, travel.ref, ref)}
      style={{ ...motion.style, ...travel.style, ...style }}
    />
  );
}

/** One named piece of a component: its classes, its motion and its presence. */
export function Part<
  Name extends string,
  State extends string,
  As extends ElementType = "span",
>({
  appear = false,
  onExit,
  present = true,
  ...props
}: PartProps<Name, As, State>) {
  const presence = usePresence(present);
  if (!presence.mounted) return null;
  return (
    <Body
      {...(props as unknown as PartOwnProps<string, ElementType>)}
      arrives={appear || !presence.initial}
      onLeft={onExit ?? presence.leave}
      present={present}
    />
  );
}
