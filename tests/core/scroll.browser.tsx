import { useRef } from "react";
import { expect, test } from "vitest";

import { useScrollTo } from "../../src/core";
import { render } from "../support/render";

function List({ index, open = true }: { index: number; open?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  useScrollTo({ index }, open, list);
  return (
    <ul className="relative h-20 overflow-y-auto p-1" ref={list}>
      {Array.from({ length: 10 }, (_, at) => (
        <li className="h-10" data-value={at} key={at} />
      ))}
    </ul>
  );
}
const top = () => document.querySelector("ul")!.scrollTop;

test("it scrolls just far enough, padding included, and only when open", () => {
  const draw = render(<List index={5} open={false} />);
  expect(top()).toBe(0);
  draw(<List index={5} />);
  expect(top()).toBe(168);
  draw(<List index={4} />);
  expect(top()).toBe(160);
  draw(<List index={0} />);
  expect(top()).toBe(0);
});
