import { type FocusEvent, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { toaster } from "./spec";
import { store, type Toast } from "./store";
import { ToastRow } from "./toast-row";
import { useTopHost } from "./use-top-host";

type Spec = typeof toaster;

export interface ToasterLabels {
  readonly close: string;
  /** Names the place where toasts appear. */
  readonly region: string;
}

const LABELS: ToasterLabels = { close: "Close", region: "Notifications" };

export type ToasterProps = VariantsOf<Spec> & {
  /** Milliseconds a toast is shown, unless it says so itself. */
  readonly duration?: number;
  /** How many are shown at once; the rest wait their turn. */
  readonly max?: number;
  readonly labels?: Partial<ToasterLabels>;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

const NONE: readonly Toast[] = [];

const watchPage = (listener: () => void) => {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
};

export function Toaster({
  align,
  className,
  duration = 5000,
  labels,
  look,
  max = 3,
  motion,
  side,
}: ToasterProps) {
  const region = useRef<HTMLElement>(null);
  const toasts = useSyncExternalStore(store.subscribe, store.get, () => NONE);
  const away = useSyncExternalStore(
    watchPage,
    () => document.hidden,
    () => false,
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const words = { ...LABELS, ...labels };

  const seen = toasts.filter(({ open }) => open).slice(0, max);
  const shown = toasts.filter((one) => !one.open || seen.includes(one));
  const newest = seen.at(-1)?.id;
  const count = shown.length;

  const host = useTopHost(region, { newest, some: count > 0 });

  /** A toast that leaves under the pointer sends no leave of its own. */
  if (count === 0 && hovered) setHovered(false);

  /** Focus in a toast that closes goes back to where it came from. */
  const before = useRef<HTMLElement | null>(null);
  const giveBack = () => {
    const { activeElement } = document;
    if (!region.current?.contains(activeElement)) return;
    if (before.current?.isConnected)
      before.current.focus({ preventScroll: true });
    else (activeElement as HTMLElement).blur();
  };

  const parts = useComponent(toaster, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { align, side },
  });

  if (!host) return null;
  return createPortal(
    <Part
      aria-label={words.region}
      aria-live="polite"
      aria-relevant="additions text"
      as="section"
      of={parts}
      onBlur={({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
        /** Away in another window, the toast someone was at still waits. */
        if (!currentTarget.contains(relatedTarget) && document.hasFocus())
          setFocused(false);
      }}
      onFocus={({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
        if (!currentTarget.contains(relatedTarget))
          before.current = relatedTarget as HTMLElement | null;
        setFocused(true);
      }}
      onPointerEnter={({ pointerType }) => {
        if (pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      part="root"
      popover="manual"
      ref={region}
    >
      {shown.map((one) => (
        <ToastRow
          closeLabel={words.close}
          duration={duration}
          held={hovered || focused || away}
          key={one.id}
          onClose={giveBack}
          parts={parts}
          toast={one}
        />
      ))}
    </Part>,
    host,
  );
}
