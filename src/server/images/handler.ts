import { createHash } from "node:crypto";

import { IMAGE_DEFAULTS } from "../../core";
import { type Source, sourceOf } from "./source";
import { createStore } from "./store";

export interface ImageHandlerOptions {
  /** Folders with the app's own pictures, such as `build/client`. */
  readonly roots: readonly string[];
  /** Addresses pictures may come from: `https://images.example.com/photos/`. */
  readonly remote?: readonly string[];
  /** Where finished pictures are kept. */
  readonly cache?: string;
  /** Seconds a picture counts as fresh, here and in the browser. */
  readonly maxAge?: number;
  readonly maxBytes?: number;
}

export type ImageHandler = (request: Request) => Promise<Response>;

type Format = "avif" | "gif" | "heif" | "jpeg" | "png" | "webp";

const FORMATS: ReadonlySet<string> = new Set<Format>([
  "avif",
  "gif",
  "heif",
  "jpeg",
  "png",
  "webp",
]);
const WIDTHS: ReadonlySet<number> = new Set([
  ...IMAGE_DEFAULTS.deviceSizes,
  ...IMAGE_DEFAULTS.imageSizes,
]);
const QUALITIES: ReadonlySet<number> = new Set(IMAGE_DEFAULTS.qualities);

const refuse = (status: number, reason: string) =>
  new Response(reason, {
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" },
    status,
  });

async function loadSharp() {
  try {
    return (await import("sharp")).default;
  } catch {
    throw new Error('Pictures are resized with "sharp": npm install sharp');
  }
}

async function resized(
  source: Source,
  width: number,
  quality: number,
  webp: boolean,
): Promise<Uint8Array> {
  const sharp = await loadSharp();
  const original = await source.bytes();
  const { format, pages = 1 } = await sharp(original).metadata();
  if (!FORMATS.has(format)) throw new Error("Not a picture this can resize.");
  if (pages > 1) return original;
  const small = sharp(original)
    .rotate()
    .resize({ width, withoutEnlargement: true });
  if (webp) return small.webp({ quality }).toBuffer();
  return format === "png"
    ? small.png().toBuffer()
    : small.jpeg({ quality }).toBuffer();
}

const SIGNS: readonly (readonly [Format, RegExp])[] = [
  ["png", /^\x89PNG/],
  ["jpeg", /^\xff\xd8/],
  ["gif", /^GIF8/],
  ["webp", /^RIFF....WEBP/s],
  ["avif", /^....ftyp/s],
];

function typeOf(bytes: Uint8Array): string {
  const head = Buffer.from(bytes.subarray(0, 12)).toString("latin1");
  const known = SIGNS.find(([, sign]) => sign.test(head));
  return `image/${known?.[0] ?? "jpeg"}`;
}

/** Answers `/_image?url=&w=&q=`; mount it on any server that speaks `fetch`. */
export function createImageHandler({
  cache = "node_modules/.cache/ui-images",
  maxAge = 14_400,
  maxBytes = 20_000_000,
  remote = [],
  roots,
}: ImageHandlerOptions): ImageHandler {
  const store = createStore(cache, maxAge);

  return async (request) => {
    const query = new URL(request.url).searchParams;
    const url = query.get("url") ?? "";
    const width = Number(query.get("w"));
    const quality = Number(query.get("q"));
    if (!WIDTHS.has(width) || !QUALITIES.has(quality) || url.length > 3072)
      return refuse(400, "Unknown width or quality.");

    const source = await sourceOf(url, { maxBytes, remote, roots }).catch(
      () => null,
    );
    if (!source) return refuse(400, "This picture is not allowed or missing.");

    const webp = request.headers.get("accept")?.includes("image/webp") ?? false;
    const key = createHash("sha256")
      .update(JSON.stringify([url, source.version, width, quality, webp]))
      .digest("hex");
    try {
      const bytes = await store(key, () =>
        resized(source, width, quality, webp),
      );
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Cache-Control": `public, max-age=${maxAge}, must-revalidate`,
          "Content-Security-Policy": "script-src 'none'; sandbox;",
          "Content-Type": typeOf(bytes),
          Vary: "Accept",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (error) {
      console.error(`[ui] ${url}:`, error);
      return refuse(502, "The picture could not be prepared.");
    }
  };
}
