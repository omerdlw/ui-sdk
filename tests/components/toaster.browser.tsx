import { Dialog, toast, Toaster } from "@omerdlw/ui-sdk";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, pointer, render } from "../support/render";

const shown = () =>
  [...document.querySelectorAll('[data-part="toaster-title"]')].map(
    ({ textContent }) => textContent,
  );
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

afterEach(() => toast.dismiss());

test("a toast sent before there is a place for it waits, then goes by itself", async () => {
  toast("Saved", { duration: 300 });
  await wait(350);
  render(<Toaster />);
  expect(shown()).toEqual(["Saved"]);
  await expect
    .element(page.getByRole("region", { name: "Notifications" }))
    .toBeInTheDocument();
  await expect.poll(shown).toEqual([]);
});

test("three at most; the rest wait their turn", async () => {
  render(<Toaster />);
  for (const name of ["a", "b", "c", "d"]) toast(name, { id: name });
  await expect.poll(shown).toEqual(["a", "b", "c"]);
  toast.dismiss("b");
  await expect.poll(shown).toEqual(["a", "c", "d"]);
  toast.dismiss();
  await expect.poll(shown).toEqual([]);
});

test("its time stands still under the pointer", async () => {
  render(
    <>
      <p>Elsewhere</p>
      <Toaster duration={1200} />
    </>,
  );
  toast("Saved");
  await page.getByText("Saved").hover();
  await wait(1400);
  expect(shown()).toEqual(["Saved"]);
  await page.getByText("Elsewhere").hover();
  await expect.poll(shown, { timeout: 3000 }).toEqual([]);
});

test("with an action it stays, and the action closes it", async () => {
  const onClick = vi.fn();
  render(<Toaster duration={100} />);
  toast.danger("Offline", { action: { label: "Try again", onClick } });
  await wait(300);
  await expect
    .element(page.getByRole("alert").getByText("Offline"))
    .toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  expect(onClick).toHaveBeenCalledTimes(1);
  await expect.poll(shown).toEqual([]);
});

test("a promise is told from start to end, in one toast", async () => {
  render(
    <>
      <p>Elsewhere</p>
      <Toaster duration={400} />
    </>,
  );
  /** The pointer may stand where the last test pressed. */
  await page.getByText("Elsewhere").hover();
  let done!: (name: string) => void;
  const work = new Promise<string>((resolve) => {
    done = resolve;
  });
  const words = {
    danger: "Failed",
    loading: "Saving",
    success: (name: string) => `Saved ${name}`,
  };
  const given = toast.promise(work, words);
  await expect.poll(shown).toEqual(["Saving"]);
  done("report");
  expect(await given).toBe("report");
  await expect.poll(shown).toEqual(["Saved report"]);
  await expect.poll(shown).toEqual([]);

  void toast.promise(Promise.reject(new Error("no")), words).catch(vi.fn());
  await expect.poll(shown).toEqual(["Failed"]);
});

test("sent again while it leaves, it is shown again", async () => {
  render(<Toaster />);
  toast("One", { id: "x" });
  await expect.poll(shown).toEqual(["One"]);
  toast.dismiss("x");
  toast("Two", { id: "x" });
  await wait(400);
  expect(shown()).toEqual(["Two"]);
});

test("a swipe throws it out, a short one lets it come back", async () => {
  render(<Toaster />);
  toast("Saved");
  await expect.poll(shown).toEqual(["Saved"]);
  await wait(400);
  const node = get("toaster-toast");
  node.setPointerCapture = vi.fn();
  const { left, top, width } = node.getBoundingClientRect();
  const drag = async (distance: number) => {
    node.dispatchEvent(pointer("pointerdown", left + 20, top + 10));
    node.dispatchEvent(pointer("pointermove", left + 30, top + 10));
    node.dispatchEvent(pointer("pointermove", left + 20 + distance, top + 10));
    await wait(120);
    node.dispatchEvent(pointer("pointerup", left + 20 + distance, top + 10, 0));
  };
  await drag(30);
  await wait(400);
  expect(shown()).toEqual(["Saved"]);
  expect(node.getBoundingClientRect().left).toBeCloseTo(left, 0);
  await drag(width * 0.6);
  await expect.poll(shown).toEqual([]);
});

test("focus in a toast that closes goes back to where it was", async () => {
  render(
    <>
      <input aria-label="Name" />
      <Toaster />
    </>,
  );
  toast("Saved", { duration: Infinity });
  await expect.poll(shown).toEqual(["Saved"]);
  document.querySelector("input")!.focus();
  get("toaster-close").focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(page.getByRole("textbox")).toHaveFocus();
});

test("over an open dialog it can be pressed, and it outlives the dialog", async () => {
  const onClick = vi.fn();
  const App = ({ open }: { open: boolean }) => (
    <>
      <Dialog onClose={vi.fn()} open={open} title="Settings" />
      <Toaster />
    </>
  );
  const draw = render(<App open={false} />);
  toast("First", { duration: Infinity, id: "first" });
  await expect.poll(shown).toEqual(["First"]);
  draw(<App open />);
  toast("Offline", { action: { label: "Try again", onClick } });
  await page.getByRole("button", { name: "Try again" }).click();
  expect(onClick).toHaveBeenCalledTimes(1);
  draw(<App open={false} />);
  await expect.poll(() => document.querySelector("dialog")).toBeNull();
  expect(shown()).toContain("First");
  expect(get("toaster").matches(":popover-open")).toBe(true);
  await page.getByRole("button", { name: "Close" }).click();
  await expect.poll(shown).toEqual([]);
});

test("those closed while they waited are never shown", async () => {
  render(<Toaster max={1} />);
  toast("a");
  toast("b");
  toast.dismiss();
  await expect.poll(shown).toEqual([]);
  await expect
    .poll(() => document.querySelector('[data-part="toaster-row"]'))
    .toBeNull();
});

test("a server page hydrates it without a mismatch, then shows what waits", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(<Toaster />);
  const onRecoverableError = vi.fn();
  const root = hydrateRoot(host, <Toaster />, { onRecoverableError });
  toast("Saved");
  await expect.poll(shown).toEqual(["Saved"]);
  expect(onRecoverableError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});
