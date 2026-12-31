import { Field, Textarea } from "@omerdlw/ui-sdk";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const area = () => get("textarea-control") as HTMLTextAreaElement;
const height = () => area().offsetHeight;

test("it is a plain textarea: props, ref, form and native events", async () => {
  const ref = createRef<HTMLTextAreaElement>();
  const onChange = vi.fn();
  render(
    <form>
      <Textarea
        aria-label="Note"
        name="note"
        onChange={({ target }) => {
          onChange(target.value);
        }}
        ref={ref}
      />
    </form>,
  );
  await page.getByRole("textbox", { name: "Note" }).fill("Hello");
  expect(ref.current).toBe(area());
  expect(onChange).toHaveBeenLastCalledWith("Hello");
  expect(new FormData(document.querySelector("form")!).get("note")).toBe(
    "Hello",
  );
});

test("it grows with its text, up to its most, and shrinks back", async () => {
  render(<Textarea aria-label="Note" maxRows={4} rows={2} />);
  const two = height();
  area().focus();
  await userEvent.keyboard("a{Enter}b");
  expect(height()).toBe(two);
  await userEvent.keyboard("{Enter}c");
  await expect.poll(height).toBe(two + 20);
  await userEvent.keyboard("{Enter}d{Enter}e{Enter}f");
  await expect.poll(height).toBe(two + 40);
  expect(area().scrollHeight).toBeGreaterThan(height());
  await userEvent.fill(area(), "");
  await expect.poll(height).toBe(two);
});

test("it is measured again when it is shown, and when its width changes", async () => {
  const draw = (style: React.CSSProperties) => (
    <div style={style}>
      <Textarea
        aria-label="Note"
        defaultValue={"many words ".repeat(20)}
        rows={1}
        width="full"
      />
    </div>
  );
  const redraw = render(draw({ display: "none", width: 400 }));
  redraw(draw({ width: 400 }));
  await expect.poll(() => area().scrollHeight - height()).toBe(0);
  const wide = height();
  expect(wide).toBeGreaterThan(40);
  redraw(draw({ width: 200 }));
  await expect.poll(height).toBeGreaterThan(wide);
});

test("it counts, says so to the reader, and follows a value the app sets", async () => {
  const draw = (value: string) => (
    <Field description="Be kind." label="Note">
      <Textarea count maxLength={5} onChange={vi.fn()} value={value} />
    </Field>
  );
  const redraw = render(draw("abc"));
  expect(get("textarea-count").textContent).toBe("3 / 5");
  await expect
    .element(page.getByRole("textbox", { name: "Note" }))
    .toHaveAccessibleDescription("3 / 5 Be kind.");
  redraw(draw("abcde"));
  expect(get("textarea-count").textContent).toBe("5 / 5");
  expect(get("textarea-count").dataset.full).toBe("");
  render(<Textarea aria-label="Note" />);
  expect(find("textarea-count")).toBeNull();
});

test("a limit stops writing, with or without the count", async () => {
  const onChange = vi.fn();
  render(
    <Textarea
      aria-label="Note"
      maxLength={5}
      onChange={({ target }) => {
        onChange(target.value);
      }}
    />,
  );
  area().focus();
  await userEvent.keyboard("abcdefg");
  expect(area().value).toBe("abcde");
  expect(onChange).toHaveBeenLastCalledWith("abcde");
  expect(get("textarea").dataset.full).toBe("");
});
