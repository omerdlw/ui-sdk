import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** Pictures already made, kept on disk for as long as they count as fresh. */
export function createStore(folder: string, maxAge: number) {
  const making = new Map<string, Promise<Uint8Array>>();

  const kept = async (key: string): Promise<Uint8Array | null> => {
    try {
      const file = join(folder, key);
      const { mtimeMs } = await stat(file);
      return Date.now() - mtimeMs < maxAge * 1000 ? await readFile(file) : null;
    } catch {
      return null;
    }
  };

  /** Written aside first, so nobody reads half a picture. */
  const keep = async (key: string, bytes: Uint8Array) => {
    const aside = join(folder, `${key}.${randomUUID()}`);
    await mkdir(folder, { recursive: true });
    await writeFile(aside, bytes);
    await rename(aside, join(folder, key));
  };

  return (key: string, make: () => Promise<Uint8Array>) => {
    const running = making.get(key);
    if (running) return running;
    const work = (async () => {
      const known = await kept(key);
      if (known) return known;
      const made = await make();
      await keep(key, made).catch(() => undefined);
      return made;
    })().finally(() => making.delete(key));
    making.set(key, work);
    return work;
  };
}
