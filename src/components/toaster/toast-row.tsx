import { useLayoutEffect, useState } from "react";

import { mergeRefs, usePress } from "../../core";
import { type ComponentModel, Part, useLevel } from "../../system";
import { Button } from "../button";
import { store, type Toast, toast as send } from "./store";
import { useCountdown } from "./use-countdown";
import { useSwipe } from "./use-swipe";

interface ToastRowProps {
  readonly closeLabel: string;
  readonly duration: number;
  readonly held: boolean;
  /** Called before it closes by hand, while it still has focus. */
  readonly onClose: () => void;
  readonly parts: ComponentModel<
    | "action"
    | "close"
    | "description"
    | "icon"
    | "row"
    | "title"
    | "toast"
    | "words",
    "close" | "danger" | "loading" | "success",
    "dragging"
  >;
  readonly toast: Toast;
}

/** Past its own width, so that its shadow leaves too. */
const GONE = 1.2;
/** Seconds its room takes to open and close. */
const PACE = 0.2;

export function ToastRow({
  closeLabel,
  duration,
  held,
  onClose,
  parts,
  toast,
}: ToastRowProps) {
  const { action, description, id, intent, open, title } = toast;
  const press = usePress();
  const [side, setSide] = useState(0);
  const level = useLevel({
    clock: parts.clock,
    move: parts.motionOf("toast").move,
    name: "--ui-toast-away",
    to: open ? 0 : side * GONE,
  });
  const expire = () => send.dismiss(id);
  const close = () => {
    onClose();
    expire();
  };
  const swipe = useSwipe({
    level,
    onAway: (to) => {
      setSide(to);
      close();
    },
  });
  const stays = action !== undefined || intent === "loading";
  useCountdown(
    toast.duration ?? (stays ? Infinity : duration),
    { held: held || swipe.dragging || !open, turn: toast.turn },
    expire,
  );

  /** Closed while it waited its turn: there is nothing to show leaving. */
  useLayoutEffect(() => {
    if (!open) store.forget(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only as it comes.
  }, []);

  const { close: Close, danger, loading, success } = parts.draw;
  const icons = { danger, loading, neutral: null, success };
  const Mark = icons[intent];
  const { mode, tempo } = parts.clock;

  return (
    <Part
      as="div"
      data-leaving={open ? undefined : ""}
      of={parts}
      part="row"
      style={{
        transitionDuration: mode === "full" ? `${PACE * tempo}s` : "0s",
      }}
    >
      <div className="min-h-0">
        <Part
          {...swipe.props}
          appear
          as="div"
          data-intent={intent}
          inert={!open}
          of={parts}
          onExit={() => store.forget(id)}
          part="toast"
          present={open}
          ref={mergeRefs<HTMLDivElement>(level.ref, swipe.panel)}
          role={intent === "danger" ? "alert" : undefined}
          states={{ dragging: swipe.dragging }}
          style={level.style}
        >
          {Mark && (
            <Part aria-hidden data-intent={intent} of={parts} part="icon">
              <Mark />
            </Part>
          )}
          <Part as="div" of={parts} part="words">
            <Part as="div" of={parts} part="title">
              {title}
            </Part>
            {description != null && (
              <Part as="div" of={parts} part="description">
                {description}
              </Part>
            )}
          </Part>
          {action && (
            <Part of={parts} part="action">
              <Button
                onClick={() => {
                  close();
                  action.onClick();
                }}
                size="xs"
              >
                {action.label}
              </Button>
            </Part>
          )}
          <Part
            {...press.props}
            aria-label={closeLabel}
            as="button"
            focused={press.focused}
            hovered={press.hovered}
            of={parts}
            onClick={close}
            part="close"
            pressed={press.pressed}
            type="button"
          >
            <Close />
          </Part>
        </Part>
      </div>
    </Part>
  );
}
