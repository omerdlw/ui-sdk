import { useState } from "react";

import { mergeRefs } from "../../core";
import {
  type LookProp,
  Modal,
  type ModalProps,
  type MotionProp,
  Part,
  useComponent,
  useLevel,
  type VariantsOf,
} from "../../system";
import { drawer } from "./spec";
import { usePull } from "./use-pull";

type Spec = typeof drawer;

type DrawerOwnProps = VariantsOf<Spec> & {
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type DrawerProps = DrawerOwnProps &
  Omit<ModalProps, keyof DrawerOwnProps>;

/** `className` goes to the panel, which is what one sees of it. */
export function Drawer({
  className,
  look,
  motion,
  ref,
  side,
  size,
  style,
  ...modal
}: DrawerProps) {
  const { dismissible = true, onClose, open } = modal;
  const [pulling, setPulling] = useState(false);
  const parts = useComponent(drawer, {
    look: { ...look, panel: [look?.panel, className] },
    motion,
    states: { dragging: pulling },
    variants: { side, size },
  });
  const { enter, exit } = parts.motionOf("panel");

  const [away, setAway] = useState(true);
  if (open && away) setAway(false);
  /** 0 when it is fully in, 1 when it is out of sight. */
  const level = useLevel({
    clock: parts.clock,
    from: 1,
    move: open ? enter : exit,
    name: "--ui-drawer-away",
    onArrive: (at) => setAway(at === 1),
    to: open ? 0 : 1,
  });
  const pull = usePull({
    disabled: !dismissible,
    header: '[data-part="drawer-header"]',
    level,
    onAway: onClose,
    onPull: setPulling,
    side: side ?? "right",
  });

  return (
    <Modal
      {...modal}
      handle={
        dismissible && (
          <Part aria-hidden as="div" data-pull="" of={parts} part="grip">
            <Part of={parts} part="bar" />
          </Part>
        )
      }
      leaving={!away}
      panel={{ ...pull.props, ref: pull.panel }}
      parts={parts}
      ref={mergeRefs<HTMLDialogElement>(level.ref, ref)}
      style={{ ...level.style, ...style }}
    />
  );
}
