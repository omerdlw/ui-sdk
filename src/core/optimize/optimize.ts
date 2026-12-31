/** Who resizes the pictures: Next's own server, or this package's for Vite. */
export type Framework = "next" | "vite";

export interface ImageServer {
  readonly path: string;
  /** Widths for pictures as wide as the screen, and for smaller ones. */
  readonly deviceSizes: readonly number[];
  readonly imageSizes: readonly number[];
  readonly qualities?: readonly number[];
  readonly unoptimized?: boolean;
}

export interface OptimizeOptions {
  readonly src: string;
  /** Width in the layout, when it never changes. */
  readonly width?: number;
  readonly sizes?: string;
  readonly quality?: number;
}

export interface Optimized {
  readonly src: string;
  readonly srcSet?: string;
  readonly sizes?: string;
}

export const IMAGE_DEFAULTS = {
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [32, 48, 64, 96, 128, 256, 384],
  path: "/_image",
  qualities: [75],
} as const satisfies ImageServer;

const NEXT: ImageServer = { ...IMAGE_DEFAULTS, path: "/_next/image" };

/** Next writes `next.config`'s images over this expression as it builds. */
function nextServer(): ImageServer {
  try {
    const written = process.env.__NEXT_IMAGE_OPTS as unknown;
    return { ...NEXT, ...(written as Partial<ImageServer> | undefined) };
  } catch {
    return NEXT;
  }
}

export const serverOf = (framework: Framework): ImageServer =>
  framework === "next" ? nextServer() : IMAGE_DEFAULTS;

/** Drawings scale by themselves, and a GIF would stop moving. */
const servedAsIs = (src: string) =>
  /^(data|blob):/.test(src) || /\.(svg|gif)$/i.test(src.split(/[?#]/)[0] ?? "");

const ascending = (a: number, b: number) => a - b;

function closest(quality: number, qualities: readonly number[]): number {
  return qualities.reduce((best, next) =>
    Math.abs(next - quality) < Math.abs(best - quality) ? next : best,
  );
}

/** The share of the screen a picture takes at least; none when the browser measures it. */
function smallestShare(sizes: string): number {
  if (/^auto\b/.test(sizes)) return 0;
  const shares = Array.from(sizes.matchAll(/(^|\s)(1?\d?\d)vw/g), (match) =>
    Number(match[2]),
  );
  return shares.length > 0 ? Math.min(...shares) / 100 : 0;
}

/** The addresses of one picture in every width a screen may ask for. */
export function optimize(
  { quality = 75, sizes, src, width }: OptimizeOptions,
  server: ImageServer,
): Optimized {
  if (server.unoptimized || servedAsIs(src)) return { src };
  const { deviceSizes, imageSizes, path, qualities } = server;
  const q = qualities?.length ? closest(quality, qualities) : quality;
  const at = (w: number) =>
    `${path}?url=${encodeURIComponent(src)}&w=${w}&q=${q}`;
  const all = [...deviceSizes, ...imageSizes].sort(ascending);
  const fitting = (wanted: number) =>
    all.find((size) => size >= wanted) ?? all.at(-1) ?? wanted;

  if (width !== undefined && sizes === undefined) {
    const [once, twice] = [fitting(width), fitting(width * 2)];
    return {
      src: at(twice),
      srcSet:
        once === twice ? `${at(once)} 1x` : `${at(once)} 1x, ${at(twice)} 2x`,
    };
  }
  const least = smallestShare(sizes ?? "100vw") * Math.min(...deviceSizes);
  const widths = all.filter((size) => size >= least);
  return {
    sizes: sizes ?? "100vw",
    src: at(widths.at(-1) ?? fitting(least)),
    srcSet: widths.map((size) => `${at(size)} ${size}w`).join(", "),
  };
}
