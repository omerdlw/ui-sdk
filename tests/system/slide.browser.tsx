import { useRef } from "react";
import { expect, test, vi } from "vitest";

import { useSlide } from "../../src/system";
import { render } from "../support/render";

function Track({
  anywhere,
  onDrop,
}: {
  anywhere: boolean;
  onDrop: (value: string) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLElement>(null);
  const slide = useSlide({ anywhere, onDrop, thumb, track, value: "a" });
  const stop = { display: "inline-block", height: 20, width: 100 };
  return (
    <div
      {...slide.props}
      ref={track}
      style={{ position: "relative", width: 200 }}
    >
      <i ref={thumb} style={{ ...stop, left: 0, position: "absolute" }} />
      <b data-value="a" style={stop} />
      <b data-value="b" style={stop} />
      <output>{slide.place?.at}</output>
    </div>
  );
}

function drag(anywhere: boolean, pointerType = "mouse") {
  const onDrop = vi.fn();
  render(<Track anywhere={anywhere} onDrop={onDrop} />);
  const from = document.querySelector<HTMLElement>('[data-value="b"]')!;
  from.hasPointerCapture = () => true;
  const { left, top } = from.getBoundingClientRect();
  const send = (type: string, x: number) =>
    from.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        clientX: left + x,
        clientY: top + 5,
        isPrimary: true,
        pointerId: 1,
        pointerType,
      }),
    );
  send("pointerdown", 10);
  send("pointermove", 90);
  send("pointerup", 90);
  return onDrop;
}

test("a mouse picks the thumb up anywhere, a finger at its own stop unless allowed", () => {
  expect(drag(false)).toHaveBeenCalledExactlyOnceWith("b");
  expect(drag(false, "touch")).not.toHaveBeenCalled();
  expect(drag(true, "touch")).toHaveBeenCalledExactlyOnceWith("b");
});
