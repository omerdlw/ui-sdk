import { useRef } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import { useText } from "../../src/core";
import { render } from "../support/render";

function Echo({ value }: { value?: string }) {
  const control = useRef<HTMLInputElement>(null);
  const { onInput, text } = useText(control, { defaultValue: "a", value });
  return (
    <form>
      <input
        ref={control}
        {...(value === undefined ? { defaultValue: "a" } : { value })}
        onInput={onInput}
      />
      <output>{text}</output>
    </form>
  );
}

const told = () => document.querySelector("output")!.textContent;

test("it follows writing and a reset", async () => {
  render(<Echo />);
  expect(told()).toBe("a");
  document.querySelector("input")!.focus();
  await userEvent.keyboard("{End}bc");
  await expect.poll(told).toBe("abc");
  document.querySelector("form")!.reset();
  await expect.poll(told).toBe("a");
});

test("what the app holds comes first", () => {
  render(<Echo value="held" />);
  expect(told()).toBe("held");
});
