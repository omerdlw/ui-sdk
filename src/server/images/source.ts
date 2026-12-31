import { readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

export interface Source {
  readonly bytes: () => Promise<Uint8Array>;
  /** Changes when the picture does, as far as that can be known. */
  readonly version: string;
}

export interface SourceOptions {
  /** Folders searched for addresses that start with `/`, first one first. */
  readonly roots: readonly string[];
  /** What an address on another host has to start with. */
  readonly remote: readonly string[];
  readonly maxBytes: number;
}

const TIMEOUT = 7000;

const isInside = (root: string, file: string) => {
  const path = relative(root, file);
  return path !== "" && !path.startsWith("..") && !isAbsolute(path);
};

async function localSource(
  url: string,
  { maxBytes, roots }: SourceOptions,
): Promise<Source | null> {
  const { pathname } = new URL(url, "http://local");
  const path = `.${decodeURIComponent(pathname)}`;
  if (path.includes("\0")) return null;
  for (const folder of roots) {
    try {
      const root = await realpath(folder);
      const file = await realpath(resolve(root, path));
      if (!isInside(root, file)) continue;
      const { isFile, mtimeMs, size } = await stat(file).then((found) => ({
        isFile: found.isFile(),
        mtimeMs: found.mtimeMs,
        size: found.size,
      }));
      if (isFile && size <= maxBytes)
        return { bytes: () => readFile(file), version: String(mtimeMs) };
    } catch {
      continue;
    }
  }
  return null;
}

/** Same host, and a path under the allowed one; `..` is resolved before. */
function isAllowed(url: URL, remote: readonly string[]): boolean {
  if (url.username || url.password) return false;
  return remote.some((prefix) => {
    const allowed = new URL(prefix);
    return (
      url.origin === allowed.origin && url.pathname.startsWith(allowed.pathname)
    );
  });
}

async function download(url: URL, maxBytes: number): Promise<Uint8Array> {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok || !response.body)
    throw new Error(`${url.host} answered ${response.status}.`);
  const parts: Uint8Array[] = [];
  let size = 0;
  for await (const part of response.body) {
    size += part.byteLength;
    if (size > maxBytes) throw new Error(`${url.host} sent too much.`);
    parts.push(part);
  }
  return Buffer.concat(parts);
}

export async function sourceOf(
  url: string,
  options: SourceOptions,
): Promise<Source | null> {
  if (url.startsWith("/") && !/^\/[/\\]/.test(url))
    return localSource(url, options);
  const address = URL.parse(url);
  if (!address || !/^https?:$/.test(address.protocol)) return null;
  if (!isAllowed(address, options.remote)) return null;
  return {
    bytes: () => download(address, options.maxBytes),
    version: "",
  };
}
