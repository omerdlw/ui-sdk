import { type Offset, useDrag } from "@omerdlw/ui-sdk/core";
import { type ReactNode, useEffect, useRef } from "react";

/** What a press is for already: text is selected, and open layers stay put. */
const KEEPS =
  "input, textarea, [contenteditable='true'], :popover-open, :modal";

const within = (value: number, room: number) =>
  Math.min(Math.max(value, -room), room);

/**
 * Lets a demo be carried around its frame, by itself or by the edge around it.
 * What slides on its own, like the thumb of a slider, still does: the innermost
 * thing that wants a press gets it.
 *
 * Moved by `left` and `top`: a transform would hold on to what is fixed to the
 * window.
 */
export function Movable({
  children,
  frosted = false,
}: {
  children: ReactNode;
  frosted?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const at = useRef<Offset>({ x: 0, y: 0 });
  const from = useRef<Offset>({ x: 0, y: 0 });

  const put = ({ x, y }: Offset) => {
    const item = ref.current;
    const frame = item?.parentElement;
    if (!item || !frame) return;
    /** It rests in the middle, so there is as much room on either side. */
    const room = (outer: number, inner: number) =>
      Math.max((outer - inner) / 2, 0);
    at.current = {
      x: within(x, room(frame.clientWidth, item.offsetWidth)),
      y: within(y, room(frame.clientHeight, item.offsetHeight)),
    };
    item.style.left = `${at.current.x}px`;
    item.style.top = `${at.current.y}px`;
  };

  const drag = useDrag({
    canHold: (target, pointerType) =>
      pointerType !== "touch" &&
      ref.current?.contains(target) === true &&
      !target.closest(KEEPS),
    onStart: () => {
      from.current = at.current;
      ref.current?.setAttribute("data-carried", "");
    },
    onMove: ({ x, y }) => put({ x: from.current.x + x, y: from.current.y + y }),
    onEnd: () => ref.current?.removeAttribute("data-carried"),
  });

  useEffect(() => {
    const frame = ref.current?.parentElement;
    if (!frame) return;
    const sizes = new ResizeObserver(() => put(at.current));
    sizes.observe(frame);
    return () => sizes.disconnect();
  }, []);

  return (
    <div
      {...drag.props}
      className={`relative grid max-w-full cursor-grab items-center justify-items-center rounded-3xl p-6 select-none *:min-w-0 has-[>.w-full]:w-full data-carried:cursor-grabbing ${frosted ? "ui-ambient-frost" : ""}`}
      data-movable
      onDragStart={(event) => event.preventDefault()}
      ref={ref}
    >
      {children}
    </div>
  );
}
