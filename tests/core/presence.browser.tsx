import { expect, test } from "vitest";

import { type Presence, usePresence } from "../../src/core";
import { render } from "../support/render";

let presence: Presence;

function Probe({ present }: { present: boolean }) {
  // eslint-disable-next-line react-hooks/globals -- the test reads the hook's result
  presence = usePresence(present);
  return null;
}

test("it stays mounted until it has left", async () => {
  const draw = render(<Probe present />);
  expect(presence).toMatchObject({ initial: true, mounted: true });
  draw(<Probe present={false} />);
  expect(presence.mounted).toBe(true);
  presence.leave();
  await expect.poll(() => presence.mounted).toBe(false);
});

test("what appears later has arrived", () => {
  const draw = render(<Probe present={false} />);
  expect(presence.mounted).toBe(false);
  draw(<Probe present />);
  expect(presence).toMatchObject({ initial: false, mounted: true });
});
