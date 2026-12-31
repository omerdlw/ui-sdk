import { type Framework, optimize, type Optimized, serverOf } from "../../core";
import { useFramework } from "../theme";

/** What importing a picture gives: an address, or in Next also its size. */
export type PictureFile =
  | string
  | {
      readonly src: string;
      readonly width?: number;
      readonly height?: number;
      readonly blurDataURL?: string;
    };

export interface SourceUse {
  readonly src: PictureFile | null | undefined;
  /** Over the one of the provider. */
  readonly framework?: Framework;
  readonly srcSet?: string;
  readonly sizes?: string;
  readonly width?: number | string;
  readonly quality?: number;
  /** Its size is settled by the layout, so the browser can measure it itself. */
  readonly measurable: boolean;
}

/** The addresses to load a picture from; `null` without a picture. */
export function useSource({
  framework: own,
  measurable,
  quality,
  sizes,
  src,
  srcSet,
  width,
}: SourceUse): Optimized | null {
  const provided = useFramework();
  const framework = own ?? provided;
  const address = typeof src === "object" ? src?.src : src;
  if (!address) return null;
  if (!framework || srcSet !== undefined)
    return { sizes, src: address, srcSet };

  const wide = Number(width);
  return optimize(
    {
      quality,
      sizes: sizes ?? (measurable && !(wide > 0) ? "auto, 100vw" : undefined),
      src: address,
      width: wide > 0 ? wide : undefined,
    },
    serverOf(framework),
  );
}
