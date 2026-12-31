import { expect, test } from "vitest";

import { type SourceUse, useSource } from "../../src/system/source";
import { UIProvider } from "../../src/system/theme";
import { render } from "../support/render";

function Probe(props: SourceUse) {
  return <output>{JSON.stringify(useSource(props))}</output>;
}

const read = () =>
  JSON.parse(document.querySelector("output")!.textContent) as {
    sizes?: string;
    src: string;
  } | null;

test("takes the nearest framework, and nothing without a picture", () => {
  const draw = render(<Probe measurable src={null} />);
  expect(read()).toBeNull();
  draw(
    <UIProvider framework="next">
      <Probe framework="vite" measurable src={{ src: "/a.png" }} />
    </UIProvider>,
  );
  expect(read()?.src).toMatch(/^\/_image\?/);
  expect(read()?.sizes).toBe("auto, 100vw");
  draw(<Probe framework="vite" measurable={false} src="/a.png" />);
  expect(read()?.sizes).toBe("100vw");
});
