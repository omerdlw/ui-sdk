import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import { useFocusRing } from "../../src/core";
import { pointer, render } from "../support/render";

function Field() {
  const { focused, props } = useFocusRing();
  return (
    <button {...props} data-ring={focused}>
      Field
    </button>
  );
}

test("focus a script gives shows a ring only after the keyboard", async () => {
  render(<Field />);
  const field = document.querySelector("button")!;
  await userEvent.keyboard("{Shift}");
  field.focus();
  await expect.poll(() => field.dataset.ring).toBe("true");
  field.blur();
  await expect.poll(() => field.dataset.ring).toBe("false");
  document.body.dispatchEvent(pointer("pointerdown", 0, 0));
  field.focus();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(field.dataset.ring).toBe("false");
});
