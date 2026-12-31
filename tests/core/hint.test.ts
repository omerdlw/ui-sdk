import { expect, test, vi } from "vitest";

import { endTurn, isWarm, takeTurn } from "../../src/core/hint/turns";

test("one hint is open at a time, and the next needs no wait for a while", () => {
  const first = vi.fn();
  const second = vi.fn();
  expect(isWarm(0)).toBe(false);
  takeTurn(first);
  expect(isWarm(0)).toBe(true);
  takeTurn(second);
  expect(first).toHaveBeenCalledTimes(1);
  endTurn(first, 1000);
  expect(isWarm(5000)).toBe(true);
  endTurn(second, 1000);
  expect(isWarm(1200)).toBe(true);
  expect(isWarm(1400)).toBe(false);
});
