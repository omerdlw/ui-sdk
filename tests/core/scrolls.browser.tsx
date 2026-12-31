import { useRef } from "react";
import { expect, test } from "vitest";

import { useScrolls } from "../../src/core";
import { get, render } from "../support/render";

function Track({ width }: { width: number }) {
  const track = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(track, "a b");
  return (
    <div
      data-part="track"
      data-scrolls={String(scrolls)}
      ref={track}
      style={{ display: "flex", overflow: "visible", width }}
    >
      {["a", "b"].map((value) => (
        <span
          data-value={value}
          key={value}
          style={{ flexShrink: 0, width: 100 }}
        />
      ))}
      <i style={{ flexShrink: 0, position: "absolute", width: 900 }} />
    </div>
  );
}

test("a track scrolls when its stops are wider than it, whatever else is", async () => {
  const draw = render(<Track width={300} />);
  const said = () => {
    /** Idle and headless, WebKit draws no frame, and so tells of no size, unasked. */
    requestAnimationFrame(() => undefined);
    return get("track").dataset.scrolls;
  };
  expect(said()).toBe("false");
  draw(<Track width={150} />);
  await expect.poll(said).toBe("true");
  draw(<Track width={200} />);
  await expect.poll(said).toBe("false");
});
