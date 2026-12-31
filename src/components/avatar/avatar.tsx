import type { ComponentProps, ReactNode } from "react";

import { type Framework, useImage } from "../../core";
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
import { initialsOf } from "./initials";
import { avatar } from "./spec";

type Spec = typeof avatar;

type AvatarOwnProps = VariantsOf<Spec> & {
  /** Who it is: read aloud, and the source of the initials. */
  readonly name?: string;
  readonly src?: PictureFile | null;
  /** Whose server resizes it; over the one of `UIProvider`. */
  readonly framework?: Framework;
  /** Drawn in place of the initials, until and unless the picture loads. */
  readonly fallback?: ReactNode;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type AvatarProps = AvatarOwnProps &
  Omit<ComponentProps<"span">, keyof AvatarOwnProps | "children">;

export function Avatar({
  className,
  fallback,
  framework,
  look,
  motion,
  name = "",
  shape,
  size,
  src,
  ...element
}: AvatarProps) {
  const source = useSource({ framework, measurable: true, src });
  const load = useImage(source?.src ?? null);
  const failed = load.status === "failed";

  const parts = useComponent(avatar, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { failed, loading: load.status === "loading" },
    variants: { shape, size },
  });
  const loaded = load.instant ? still(parts) : parts;
  const Nobody = parts.draw.fallback;
  const initials = initialsOf(name);

  return (
    <Part
      {...(name
        ? { "aria-label": name, role: "img" }
        : { "aria-hidden": true })}
      {...element}
      of={parts}
      part="root"
    >
      <Part
        aria-hidden
        of={loaded}
        part="fallback"
        present={load.status !== "loaded"}
      >
        {fallback ?? (initials || <Nobody />)}
      </Part>
      {!failed && (
        <Part
          {...load.props}
          alt=""
          as="img"
          decoding="async"
          draggable={false}
          key={load.source}
          loading="lazy"
          of={loaded}
          part="picture"
          sizes={source?.sizes}
          srcSet={source?.srcSet}
          src={source?.src}
        />
      )}
    </Part>
  );
}
