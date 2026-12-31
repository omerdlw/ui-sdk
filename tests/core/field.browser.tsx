import type { ReactNode } from "react";
import { expect, test } from "vitest";

import {
  FieldContext,
  type FieldControl,
  type FieldLink,
  focusLabelled,
  useField,
} from "../../src/core";
import { render } from "../support/render";

const LINK: FieldLink = {
  describedBy: "help",
  disabled: true,
  id: "control",
  invalid: true,
  labelledBy: "name",
  required: true,
};

function Control(props: FieldControl) {
  const field = useField(props);
  return <input {...field.props} disabled={field.disabled} />;
}
const input = () => document.querySelector("input")!;
const inField = (children: ReactNode) => (
  <FieldContext value={LINK}>{children}</FieldContext>
);

test("a control takes from the field what it does not say itself", () => {
  const draw = render(inField(<Control />));
  expect(input().id).toBe("control");
  expect(input().getAttribute("aria-labelledby")).toBe("name");
  expect(input().getAttribute("aria-invalid")).toBe("true");
  expect(input().disabled).toBe(true);

  draw(
    inField(
      <Control
        aria-describedby="more"
        aria-label="Own"
        disabled={false}
        id="own"
        invalid={false}
      />,
    ),
  );
  expect(input().id).toBe("own");
  expect(input().hasAttribute("aria-labelledby")).toBe(false);
  expect(input().getAttribute("aria-describedby")).toBe("more help");
  expect(input().hasAttribute("aria-invalid")).toBe(false);
  expect(input().disabled).toBe(false);
});

test("alone, it is just itself", () => {
  render(<Control />);
  expect(input().getAttributeNames()).toEqual([]);
});

test("a label focuses what is not native, and leaves links in it alone", () => {
  render(
    <>
      <label id="name" onClick={focusLabelled}>
        Name <button>Why</button>
      </label>
      <div aria-labelledby="name" role="listbox" tabIndex={0} />
    </>,
  );
  document.querySelector("button")!.click();
  expect(document.activeElement).toBe(document.body);
  document.querySelector("label")!.click();
  expect(document.activeElement?.role).toBe("listbox");
});
