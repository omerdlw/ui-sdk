import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import { afterAll, beforeAll, expect, test, vi } from "vitest";

import { createImageHandler, type ImageHandler } from "../../src/server/images";

let folder = "";
let origin = "";
let host: Server;
let handle: ImageHandler;
let served = 0;

const ask = (url: string, { accept = "image/webp", q = 75, w = 640 } = {}) =>
  handle(
    new Request(
      `http://app/_image?url=${encodeURIComponent(url)}&w=${w}&q=${q}`,
      {
        headers: { accept },
      },
    ),
  );

beforeAll(async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  folder = await mkdtemp(join(tmpdir(), "ui-images-"));
  const photo = await sharp({
    create: { background: "teal", channels: 3, height: 800, width: 1200 },
  })
    .jpeg()
    .toBuffer();
  await mkdir(join(folder, "public"));
  await writeFile(join(folder, "public/photo one.jpg"), photo);
  await writeFile(join(folder, "public/words.png"), "not a picture");
  await writeFile(join(folder, "secret.jpg"), photo);
  host = createServer(({ url }, response) => {
    served += 1;
    if (url === "/photos/moved.jpg")
      return response.writeHead(302, { Location: "/private.jpg" }).end();
    response.end(photo);
  });
  await new Promise<void>((resolve) => host.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${(host.address() as AddressInfo).port}`;
  handle = createImageHandler({
    cache: join(folder, "cache"),
    remote: [`${origin}/photos/`],
    roots: [join(folder, "public")],
  });
});

afterAll(async () => {
  host.close();
  await rm(folder, { recursive: true });
});

test("makes it as small as asked, in the format the browser takes", async () => {
  const modern = await ask("/photo%20one.jpg");
  expect(modern.headers.get("content-type")).toBe("image/webp");
  const made = await sharp(Buffer.from(await modern.arrayBuffer())).metadata();
  expect([made.format, made.width]).toEqual(["webp", 640]);
  const old = await ask("/photo%20one.jpg", { accept: "image/*" });
  expect(old.headers.get("content-type")).toBe("image/jpeg");
});

test("never makes a picture larger than it is", async () => {
  const large = await ask("/photo%20one.jpg", { w: 3840 });
  const made = await sharp(Buffer.from(await large.arrayBuffer())).metadata();
  expect(made.width).toBe(1200);
});

test("makes it once, even when asked many times at once", async () => {
  served = 0;
  const answers = await Promise.all(
    [1, 2, 3].map(() => ask(`${origin}/photos/a.jpg`)),
  );
  expect(answers.map(({ status }) => status)).toEqual([200, 200, 200]);
  await ask(`${origin}/photos/a.jpg`);
  expect(served).toBe(1);
});

test("stays inside its folders and the allowed addresses", async () => {
  for (const url of [
    "/../secret.jpg",
    "/%2e%2e/secret.jpg",
    "/..%2fsecret.jpg",
    "/%",
    "//127.0.0.1/a.jpg",
    "/\\127.0.0.1/a.jpg",
    "file:///etc/passwd",
    `${origin}/private.jpg`,
    `${origin}/photos/../private.jpg`,
    `${origin}/photos/%2e%2e/private.jpg`,
    `${origin.replace("//", "//user@")}/photos/a.jpg`,
    "https://elsewhere.example/photos/a.jpg",
    "",
  ])
    expect((await ask(url)).status, url).toBe(400);
});

test("does not follow a redirect, nor serve what is no picture", async () => {
  const moved = await ask(`${origin}/photos/moved.jpg`);
  expect(moved.status).toBe(502);
  expect(moved.headers.get("cache-control")).toBe("no-store");
  expect((await ask("/words.png")).status).toBe(502);
});

test("only makes the sizes and qualities it knows", async () => {
  expect((await ask("/photo%20one.jpg", { w: 641 })).status).toBe(400);
  expect((await ask("/photo%20one.jpg", { q: 99 })).status).toBe(400);
});
