import { expect, test } from "vitest";

import { useHover } from "../../src/core";
import { render } from "../support/render";

function Tile() {
  const { hovered, props } = useHover();
  return <i {...props} data-on={hovered} />;
}

test("a mouse hovers and leaves; a finger never does", async () => {
  render(<Tile />);
  const tile = document.querySelector("i")!;
  const send = (type: string, pointerType: string) =>
    tile.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType }));
  send("pointerover", "touch");
  await new Promise(requestAnimationFrame);
  expect(tile.dataset.on).toBe("false");
  send("pointerover", "mouse");
  await expect.poll(() => tile.dataset.on).toBe("true");
  send("pointerout", "mouse");
  await expect.poll(() => tile.dataset.on).toBe("false");
});
