import { expect, test } from "vitest";

import { useImage } from "../../src/core/image";
import { BROKEN, picture } from "../support/pictures";
import { render } from "../support/render";

const seen: string[] = [];

function Probe({ src }: { src: string | null }) {
  const { props, source, status } = useImage(src);
  seen.push(status);
  return (
    <output data-status={status}>
      {src && <img alt="" key={source} src={src} {...props} />}
    </output>
  );
}

const status = () => document.querySelector("output")!.dataset.status;

test("goes from loading to loaded, and again for another picture", async () => {
  const draw = render(<Probe src={picture()} />);
  await expect.poll(status).toBe("loaded");
  seen.length = 0;
  draw(<Probe src={picture()} />);
  expect(seen).toContain("loading");
  await expect.poll(status).toBe("loaded");
});

test("a broken picture and none at all have failed; a good one mends it", async () => {
  const draw = render(<Probe src={null} />);
  expect(status()).toBe("failed");
  draw(<Probe src={BROKEN} />);
  await expect.poll(status).toBe("failed");
  draw(<Probe src={picture()} />);
  await expect.poll(status).toBe("loaded");
});

test("one loaded before is there at once when shown again", async () => {
  const src = picture();
  const draw = render(<Probe src={src} />);
  await expect.poll(status).toBe("loaded");
  draw(<Probe src={null} />);
  seen.length = 0;
  draw(<Probe src={src} />);
  expect(seen).not.toContain("loading");
  expect(status()).toBe("loaded");
});
