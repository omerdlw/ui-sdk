import { CodeInput, type CodeInputProps, Field } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const control = () => get("code-input-control") as HTMLInputElement;
const slots = () => [
  ...document.querySelectorAll<HTMLElement>('[data-part="code-input-slot"]'),
];
const written = () => slots().map(({ textContent }) => textContent || "_");
const active = () =>
  slots().flatMap(({ dataset }, at) => (dataset.active === "" ? [at] : []));
const Code = (props: CodeInputProps) => (
  <CodeInput aria-label="Code" length={4} {...props} />
);
/** As a browser pastes: the text goes in where the selection is. */
const paste = (text: string) => {
  control().focus();
  control().select();
  document.execCommand("insertText", false, text);
};

test("it is written slot by slot and tells when it is whole", async () => {
  const onChange = vi.fn();
  const onComplete = vi.fn();
  render(<Code name="code" onChange={onChange} onComplete={onComplete} />);
  await page.getByRole("textbox", { name: "Code" }).click();
  await expect.poll(active).toEqual([0]);
  expect(find("code-input-caret")).not.toBeNull();
  await userEvent.keyboard("1a2");
  expect(onChange.mock.calls).toEqual([["1"], ["12"]]);
  await expect.poll(active).toEqual([2]);
  expect(onComplete).not.toHaveBeenCalled();
  await userEvent.keyboard("34");
  expect(onComplete).toHaveBeenCalledExactlyOnceWith("1234");
  expect(written()).toEqual(["1", "2", "3", "4"]);
  await userEvent.keyboard("5");
  expect(control().value).toBe("1234");
  expect(onComplete).toHaveBeenCalledTimes(1);
});

test("a pasted code loses its dashes and spaces", async () => {
  const onComplete = vi.fn();
  render(
    <CodeInput aria-label="Code" groups={[3, 3]} onComplete={onComplete} />,
  );
  expect(
    document.querySelectorAll('[data-part="code-input-gap"]'),
  ).toHaveLength(1);
  paste("481 - 920");
  await expect.poll(() => control().value).toBe("481920");
  expect(onComplete).toHaveBeenCalledExactlyOnceWith("481920");
});

test("letters only when they are asked for", async () => {
  render(<Code letters />);
  expect(control().inputMode).toBe("text");
  paste("aB-1!2");
  await expect.poll(() => control().value).toBe("aB12");
  render(<Code />);
  expect(control().inputMode).toBe("numeric");
  expect(control().getAttribute("autocomplete")).toBe("one-time-code");
});

test("a click or an arrow stands on a character, and writing replaces it", async () => {
  render(<Code defaultValue="1234" />);
  await userEvent.click(slots()[1], { force: true });
  await expect.poll(active).toEqual([1]);
  await userEvent.keyboard("9");
  await expect.poll(written).toEqual(["1", "9", "3", "4"]);
  await expect.poll(active).toEqual([2]);
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  await expect.poll(active).toEqual([0]);
  await userEvent.keyboard("{ArrowRight}7");
  await expect.poll(written).toEqual(["1", "7", "3", "4"]);
});

test("Backspace goes backwards, from the end and from the middle", async () => {
  render(<Code defaultValue="1234" />);
  await userEvent.click(slots()[2], { force: true });
  await expect.poll(active).toEqual([2]);
  await userEvent.keyboard("{Backspace}");
  await expect.poll(written).toEqual(["1", "2", "4", "_"]);
  await expect.poll(active).toEqual([1]);
  await userEvent.keyboard("{Backspace}");
  await expect.poll(written).toEqual(["1", "4", "_", "_"]);
  await expect.poll(active).toEqual([0]);
  await userEvent.click(slots()[3], { force: true });
  await expect.poll(active).toEqual([2]);
  await userEvent.keyboard("{Backspace}{Backspace}");
  await expect.poll(written).toEqual(["_", "_", "_", "_"]);
});

test("the app can refuse, a field names it, a form gets it", async () => {
  render(
    <form>
      <Field error="Wrong code." label="Code">
        <CodeInput length={4} name="code" onChange={vi.fn()} value="12" />
      </Field>
    </form>,
  );
  const box = page.getByRole("textbox", { name: "Code" });
  await expect.element(box).toHaveAttribute("aria-invalid", "true");
  control().focus();
  await userEvent.keyboard("3");
  expect(written()).toEqual(["1", "2", "_", "_"]);
  expect(new FormData(document.querySelector("form")!).get("code")).toBe("12");
});
