import type { ComponentProps, ReactNode } from "react";

import { type Framework, mergeProps, mergeRefs, useImage } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  type PictureFile,
  still,
  useComponent,
  useSource,
  type VariantsOf,
} from "../../system";
import { image } from "./spec";

type Spec = typeof image;

type ImageOwnProps = VariantsOf<Spec> & {
  /** Without one the fallback shows. */
  readonly src?: PictureFile | null;
  /** Whose server resizes it; over the one of `UIProvider`. */
  readonly framework?: Framework;
  /** From 1 to 100, brought to the closest one the server allows. */
  readonly quality?: number;
  /** What it shows, in words; empty when it only decorates. */
  readonly alt: string;
  /** Width over height. Holds the place, and follows `width` and `height`. */
  readonly ratio?: number;
  /** In sight as the page opens: loaded at once, before other pictures. */
  readonly priority?: boolean;
  /** Drawn while it loads: a blurred preview, a colour. */
  readonly placeholder?: ReactNode;
  /** Drawn when there is no picture, or it does not load. */
  readonly fallback?: ReactNode;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type ImageProps = ImageOwnProps &
  Omit<ComponentProps<"img">, keyof ImageOwnProps | "children">;

interface Measures {
  readonly width?: number | string;
  readonly height?: number | string;
}

const ratioOf = ({ height, width }: Measures) =>
  Number(width) / Number(height) || undefined;

const Preview = ({ src }: { src: string }) => (
  <img alt="" className="size-full scale-110 object-cover blur-xl" src={src} />
);

export function Image({
  priority = false,
  placeholder,
  className,
  framework,
  fallback,
  quality,
  radius,
  motion,
  ratio,
  look,
  alt,
  fit,
  ref,
  src,
  ...element
}: ImageProps) {
  const file: Partial<Exclude<PictureFile, string>> =
    typeof src === "object" && src !== null ? src : {};
  const shape = ratio ?? ratioOf(element) ?? ratioOf(file);
  const source = useSource({
    measurable: !priority && shape !== undefined,
    srcSet: element.srcSet,
    width: element.width,
    sizes: element.sizes,
    framework,
    quality,
    src,
  });
  const load = useImage(
    source &&
      [source.src, source.srcSet, element.crossOrigin]
        .filter(Boolean)
        .join(" "),
  );
  const failed = load.status === "failed";

  const parts = useComponent(image, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { failed, loading: load.status === "loading" },
    variants: { fit, radius },
  });
  const loaded = load.instant ? still(parts) : parts;
  const Blank = parts.draw.fallback;

  return (
    <Part
      {...(failed && alt !== "" && { "aria-label": alt, role: "img" })}
      style={{ aspectRatio: shape }}
      part="root"
      of={parts}
    >
      <Part
        present={load.status === "loading" || load.status === "served"}
        part="placeholder"
        aria-hidden
        of={loaded}
      >
        {placeholder ??
          (file.blurDataURL && <Preview src={file.blurDataURL} />)}
      </Part>
      {!failed && (
        <Part
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          loading={priority || load.instant ? "eager" : "lazy"}
          ref={mergeRefs(load.props.ref, ref)}
          {...mergeProps(element, {
            onError: load.props.onError,
            onLoad: load.props.onLoad,
          })}
          srcSet={source?.srcSet}
          sizes={source?.sizes}
          src={source?.src}
          key={load.source}
          part="picture"
          of={loaded}
          alt={alt}
          as="img"
        />
      )}
      <Part aria-hidden of={loaded} part="fallback" present={failed}>
        {fallback ?? <Blank />}
      </Part>
    </Part>
  );
}
