import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useId,
  useRef,
  useState,
} from "react";

import { mergeProps, mergeRefs } from "../../core";
import {
  Contents,
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useLevel,
  type VariantsOf,
} from "../../system";
import { usePull } from "../drawer";
import { sidePanel } from "./spec";
import { useBeside } from "./use-beside";
import { useRoom } from "./use-room";

type Spec = typeof sidePanel;

type SidePanelOwnProps = VariantsOf<Spec> & {
  readonly open: boolean;
  /** Asked for by Escape, the close button, a pull and another at its side. */
  readonly onClose: () => void;
  /** Whether the user can close it. */
  readonly dismissible?: boolean;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly footer?: ReactNode;
  /** Names the close button. */
  readonly closeLabel?: string;
  /** What gets focus first; the panel itself when left out. */
  readonly focus?: RefObject<HTMLElement | null>;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type SidePanelProps = SidePanelOwnProps &
  Omit<ComponentProps<"aside">, keyof SidePanelOwnProps>;

/** It stays until its owner goes; how far out it is decides that. */
const stay = () => undefined;

export function SidePanel({
  children,
  className,
  closeLabel = "Close",
  description,
  dismissible = true,
  focus,
  footer,
  look,
  motion,
  onClose,
  open,
  ref,
  side,
  size,
  style,
  title,
  ...element
}: SidePanelProps) {
  const at = side ?? "right";
  const id = useId();
  const [pulling, setPulling] = useState(false);
  const parts = useComponent(sidePanel, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { dragging: pulling },
    variants: { side, size },
  });
  const { enter, exit } = parts.motionOf("root");

  const [away, setAway] = useState(true);
  if (open && away) setAway(false);
  const shown = open || !away;

  const node = useRef<HTMLElement>(null);
  const follow = useRoom(at, node, shown);

  /** 0 when it is fully in, 1 when it is out of sight. */
  const level = useLevel({
    clock: parts.clock,
    from: 1,
    move: open ? enter : exit,
    name: "--ui-side-panel-away",
    onArrive: (arrived) => setAway(arrived === 1),
    onWrite: follow,
    to: open ? 0 : 1,
  });
  const pull = usePull<HTMLElement>({
    disabled: !dismissible,
    header: '[data-part="side-panel-header"]',
    level,
    onAway: onClose,
    onPull: setPulling,
    side: at,
  });
  const beside = useBeside(node, {
    dismissible,
    focus,
    onClose,
    open,
    side: at,
  });

  if (!shown) return null;
  return (
    <Part
      aria-describedby={description != null ? `${id}description` : undefined}
      aria-labelledby={title != null ? `${id}title` : undefined}
      {...mergeProps(element, { ...pull.props, ...beside })}
      appear
      as="aside"
      inert={!open}
      of={parts}
      onExit={stay}
      part="root"
      present={open}
      ref={mergeRefs<HTMLElement>(node, pull.panel, level.ref, ref)}
      style={{ ...level.style, ...style }}
      tabIndex={-1}
    >
      {dismissible && (
        <Part aria-hidden as="div" data-pull="" of={parts} part="grip">
          <Part of={parts} part="bar" />
        </Part>
      )}
      <Contents
        closeLabel={closeLabel}
        description={description}
        dismissible={dismissible}
        footer={footer}
        id={id}
        onClose={onClose}
        parts={parts}
        title={title}
      >
        {children}
      </Contents>
    </Part>
  );
}
