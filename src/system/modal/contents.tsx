import type { ReactNode } from "react";

import { usePress } from "../../core";
import { Part } from "../part";
import type { ComponentModel } from "../theme";

export type ContentsPart =
  "body" | "close" | "description" | "footer" | "header" | "title";

export interface ContentsProps {
  readonly parts: ComponentModel<ContentsPart, "close">;
  /** What the title and the description are named after. */
  readonly id: string;
  readonly title: ReactNode;
  readonly description: ReactNode;
  readonly footer: ReactNode;
  readonly children: ReactNode;
  readonly dismissible: boolean;
  readonly closeLabel: string;
  readonly onClose: () => void;
}

/**
 * What stands in any panel over or beside the page, from title to footer. With
 * none of those asked for it is a blank surface: the children, and nothing else.
 */
export function Contents({
  children,
  closeLabel,
  description,
  dismissible,
  footer,
  id,
  onClose,
  parts,
  title,
}: ContentsProps) {
  const close = usePress();
  const Close = parts.draw.close;
  const titled = title != null;

  if (!titled && description == null && footer == null)
    return (
      <Part as="div" data-bare="" of={parts} part="body">
        {children}
      </Part>
    );

  return (
    <>
      {(titled || dismissible) && (
        <Part as="div" of={parts} part="header">
          {titled && (
            <Part as="h2" id={`${id}title`} of={parts} part="title">
              {title}
            </Part>
          )}
          {dismissible && (
            <Part
              {...close.props}
              aria-label={closeLabel}
              as="button"
              focused={close.focused}
              hovered={close.hovered}
              of={parts}
              onClick={onClose}
              part="close"
              pressed={close.pressed}
              type="button"
            >
              <Close />
            </Part>
          )}
        </Part>
      )}
      {description != null && (
        <Part as="p" id={`${id}description`} of={parts} part="description">
          {description}
        </Part>
      )}
      {children != null && (
        <Part as="div" of={parts} part="body">
          {children}
        </Part>
      )}
      {footer != null && (
        <Part as="div" of={parts} part="footer">
          {footer}
        </Part>
      )}
    </>
  );
}
