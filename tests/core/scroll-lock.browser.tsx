import { expect, test } from "vitest";

import { useScrollLock } from "../../src/core";
import { render } from "../support/render";

function Lock({ on }: { on: boolean }) {
  useScrollLock(on);
  return null;
}
const overflow = () => document.documentElement.style.overflow;

test("the page moves again only when the last lock is gone", () => {
  const draw = render(
    <>
      <Lock on />
      <Lock on />
    </>,
  );
  expect(overflow()).toBe("hidden");
  draw(
    <>
      <Lock on={false} />
      <Lock on />
    </>,
  );
  expect(overflow()).toBe("hidden");
  draw(null);
  expect(overflow()).toBe("");
});
