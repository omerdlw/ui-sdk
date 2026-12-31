import { Link } from "@omerdlw/core/router";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

import { mergeProps, usePress } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { button } from "./spec";

type Spec = typeof button;

type ButtonOwnProps = VariantsOf<Spec> & {
  readonly children?: ReactNode;
  readonly className?: string;
  /** Shows the spinner and lets no press through; focus stays. */
  readonly loading?: boolean;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

type ButtonElementProps = ButtonOwnProps &
  Omit<ComponentProps<"button">, keyof ButtonOwnProps> & { href?: undefined };

type ButtonLinkProps = ButtonOwnProps &
  Omit<ComponentProps<typeof Link>, keyof ButtonOwnProps>;

export type ButtonProps = ButtonElementProps | ButtonLinkProps;

export function Button({
  children,
  className,
  icon,
  intent,
  loading = false,
  look,
  motion,
  shape,
  size,
  width,
  ...element
}: ButtonProps) {
  const press = usePress({ blocked: loading });
  const parts = useComponent(button, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { loading },
    variants: { icon, intent, shape, size, width },
  });
  const Spinner = parts.draw.spinner;

  const root = {
    ...mergeProps(element as ButtonHTMLAttributes<HTMLElement>, press.props),
    ...(loading && { "aria-busy": true, "aria-disabled": true }),
    focused: press.focused,
    hovered: press.hovered,
    part: "root",
    of: parts,
    pressed: press.pressed,
  } as const;

  const content = (
    <>
      <Part part="label" of={parts}>
        {children}
      </Part>
      <Part aria-hidden part="spinner" of={parts} present={loading}>
        <Spinner />
      </Part>
    </>
  );

  if (element.href != null)
    return (
      <Part {...root} as={Link} href={element.href}>
        {content}
      </Part>
    );
  return (
    <Part type="button" {...root} as="button">
      {content}
    </Part>
  );
}
