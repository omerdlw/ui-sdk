import { dialog } from "@omerdlw/ui-sdk";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import { Modal, useComponent } from "../../src/system";
import { find, get, render } from "../support/render";

function Panel(props: { open: boolean; leaving?: boolean }) {
  const parts = useComponent(dialog, { variants: {} });
  return (
    <Modal {...props} onClose={() => undefined} parts={parts} title="Title" />
  );
}

test("it goes only when every part has left", async () => {
  const draw = render(<Panel open />);
  draw(<Panel leaving open={false} />);
  await new Promise((resolve) => setTimeout(resolve, 600));
  expect(get("dialog").inert).toBe(true);
  draw(<Panel open={false} />);
  await expect.poll(() => find("dialog")).toBeNull();
});

test("an app that keeps it open keeps it, however often it is asked", async () => {
  render(<Panel open />);
  await userEvent.keyboard("{Escape}{Escape}{Escape}");
  const node = get("dialog") as HTMLDialogElement;
  expect(node.matches(":modal")).toBe(true);
  node.close();
  await expect.poll(() => node.matches(":modal")).toBe(true);
});
