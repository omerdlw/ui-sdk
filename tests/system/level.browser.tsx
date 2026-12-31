import { useEffect } from "react";
import { expect, test, vi } from "vitest";

import { type Level, type Moment, useLevel } from "../../src/system";
import { SPRINGS } from "../../src/system/motion";
import { render } from "../support/render";

let hand: Pick<Level, "lead" | "release">;
function Bar(props: {
  to: number;
  mode?: "full" | "reduced";
  onArrive?: (at: number) => void;
  move?: Moment;
}) {
  const { mode = "full", ...rest } = props;
  const { lead, ref, release, style } = useLevel({
    move: { spring: "touch" },
    ...rest,
    clock: { mode, springs: SPRINGS, tempo: 1 },
    name: "--ui-test",
  });
  useEffect(() => {
    hand = { lead, release };
  });
  return <i ref={ref} style={style} />;
}
const written = () =>
  Number(document.querySelector("i")!.style.getPropertyValue("--ui-test"));

test("it starts in place, travels, and says when it is there", async () => {
  const onArrive = vi.fn();
  const draw = render(<Bar onArrive={onArrive} to={0.2} />);
  expect(written()).toBe(0.2);
  onArrive.mockClear();
  draw(<Bar move={{ spring: "heavy" }} onArrive={onArrive} to={0.8} />);
  await expect.poll(written, { interval: 5 }).toBeGreaterThan(0.25);
  expect(written()).toBeLessThan(0.8);
  expect(onArrive).not.toHaveBeenCalled();
  await expect
    .poll(() => onArrive.mock.calls, { timeout: 4000 })
    .toEqual([[0.8]]);
  expect(written()).toBe(0.8);
});

test("a hand leads it, and once let go it returns", async () => {
  render(<Bar to={0.5} />);
  hand.lead(0.9);
  await expect.poll(written).toBe(0.9);
  hand.release();
  await expect.poll(written, { timeout: 2000 }).toBe(0.5);
});

test("with less motion it is there at once", () => {
  const draw = render(<Bar mode="reduced" to={0} />);
  draw(<Bar mode="reduced" to={1} />);
  expect(written()).toBe(1);
});
