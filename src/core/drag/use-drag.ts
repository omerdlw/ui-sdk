import {
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { claim } from "./claim";
import { isDrag, type Offset } from "./drag";
import { extend, speedOf, type Step } from "./trail";

export type { Offset };

export type Outcome = "cancelled" | "dropped";

export interface DragOptions {
  /** Whether what lies under the pointer can be picked up. */
  readonly canHold: (target: Element, pointerType: string) => boolean;
  /** Whether a press that went this far is a drag; any way counts when left out. */
  readonly begins?: (offset: Offset, from: Offset) => boolean;
  /** Given where the pointer went down, in the window. */
  readonly onStart: (from: Offset) => void;
  /** The distance from where the pointer went down. */
  readonly onMove: (offset: Offset) => void;
  /** The speed it was let go at, in pixels per second. */
  readonly onEnd: (outcome: Outcome, speed: Offset) => void;
}

export interface DragProps {
  onClickCapture: (event: MouseEvent) => void;
  onPointerDown: (event: ReactPointerEvent) => void;
}

export interface Drag {
  /** True from the moment the pointer goes down, before it has moved. */
  readonly held: boolean;
  readonly props: DragProps;
}

interface Hold {
  readonly pointer: number;
  readonly from: Offset;
  readonly listening: AbortController;
  trail: readonly Step[];
  dragging: boolean;
}

/**
 * Follows a press from the window: a quick pointer can be far outside the
 * element by its first move, before anything has captured it.
 */
export function useDrag(options: DragOptions): Drag {
  const [held, setHeld] = useState(false);
  const hold = useRef<Hold | null>(null);
  const dragged = useRef(false);
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  useEffect(() => () => hold.current?.listening.abort(), []);

  const move = (event: PointerEvent, element: Element) => {
    const { clientX, clientY, pointerId, timeStamp } = event;
    const now = hold.current;
    if (now?.pointer !== pointerId) return;
    const offset = { x: clientX - now.from.x, y: clientY - now.from.y };
    now.trail = extend(now.trail, { ...offset, time: timeStamp });
    if (!now.dragging) {
      const { begins = isDrag, onStart } = latest.current;
      if (!begins(offset, now.from)) return;
      now.dragging = true;
      dragged.current = true;
      const target = event.target as Element;
      if (!target.hasPointerCapture(pointerId))
        element.setPointerCapture(pointerId);
      onStart(now.from);
    }
    latest.current.onMove(offset);
  };

  const release = (event: PointerEvent, outcome: Outcome) => {
    const last = hold.current;
    if (last?.pointer !== event.pointerId) return;
    last.listening.abort();
    hold.current = null;
    setHeld(false);
    if (last.dragging)
      latest.current.onEnd(outcome, speedOf(last.trail, event.timeStamp));
  };

  return {
    held,
    props: {
      onPointerDown: (event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        dragged.current = false;
        const { canHold } = latest.current;
        if (!canHold(event.target as Element, event.pointerType)) return;
        if (!claim(event)) return;
        hold.current?.listening.abort();
        const listening = new AbortController();
        const { currentTarget: element, timeStamp: time } = event;
        hold.current = {
          dragging: false,
          from: { x: event.clientX, y: event.clientY },
          listening,
          pointer: event.pointerId,
          trail: [{ time, x: 0, y: 0 }],
        };
        const { signal } = listening;
        const cancel = (last: PointerEvent) => release(last, "cancelled");
        window.addEventListener("pointermove", (next) => move(next, element), {
          signal,
        });
        window.addEventListener(
          "pointerup",
          (last) => release(last, "dropped"),
          { signal },
        );
        window.addEventListener("pointercancel", cancel, { signal });
        window.addEventListener("lostpointercapture", cancel, { signal });
        setHeld(true);
      },
      onClickCapture: (event) => {
        if (!dragged.current || event.detail === 0) return;
        dragged.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
