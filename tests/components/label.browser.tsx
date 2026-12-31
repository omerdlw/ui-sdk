import { Input, Label } from "@omerdlw/ui-sdk";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

import { find, get, render } from "../support/render";

test("it names a control and gives it focus", async () => {
  render(
    <>
      <Label htmlFor="email">Email</Label>
      <Input id="email" />
    </>,
  );
  await page.getByText("Email").click();
  await expect
    .element(page.getByRole("textbox", { name: "Email" }))
    .toHaveFocus();
});

test("the mark is for the eye alone, and leaves when it is not needed", async () => {
  const draw = render(<Label required>Email</Label>);
  expect(get("label-mark").getAttribute("aria-hidden")).toBe("true");
  draw(<Label>Email</Label>);
  await expect.poll(() => find("label-mark")).toBeNull();
});
