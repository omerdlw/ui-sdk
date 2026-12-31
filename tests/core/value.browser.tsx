import { expect, test, vi } from "vitest";

import { useValue } from "../../src/core";
import { render } from "../support/render";

function Counter(props: { value?: number; onChange: (value: number) => void }) {
  const [value, change] = useValue({ defaultValue: 0, ...props });
  return (
    <>
      <button onClick={() => change(value + 1)}>{value}</button>
      <i onClick={() => change(value)} />
    </>
  );
}

const button = () => document.querySelector("button")!;

test("without a value it keeps its own", async () => {
  const onChange = vi.fn();
  render(<Counter onChange={onChange} />);
  button().click();
  await expect.poll(() => button().textContent).toBe("1");
  expect(onChange).toHaveBeenCalledExactlyOnceWith(1);
});

test("with a value it only asks, and never for the same one", async () => {
  const onChange = vi.fn();
  render(<Counter onChange={onChange} value={5} />);
  button().click();
  await new Promise(requestAnimationFrame);
  expect(button().textContent).toBe("5");
  expect(onChange).toHaveBeenCalledExactlyOnceWith(6);
  document.querySelector("i")!.click();
  expect(onChange).toHaveBeenCalledTimes(1);
});
