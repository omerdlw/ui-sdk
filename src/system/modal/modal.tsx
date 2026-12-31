import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useId,
  useState,
} from "react";

import { mergeProps, mergeRefs } from "../../core";
import { Part } from "../part";
import type { ComponentModel } from "../theme";
import { Contents } from "./contents";
import { useModal } from "./use-modal";

export type ModalPart =
  | "backdrop"
  | "body"
  | "close"
  | "description"
  | "footer"
  | "header"
  | "panel"
  | "root"
  | "title";

export interface ModalProps extends Omit<
  ComponentProps<"dialog">,
  "onClose" | "open" | "title"
> {
  readonly open: boolean;
  /** Asked for by Escape, the backdrop and the close button. */
  readonly onClose: () => void;
  /** Whether the user can close it without choosing anything. */
  readonly dismissible?: boolean;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  /** The buttons that end it. */
  readonly footer?: ReactNode;
  /** Names the close button. */
  readonly closeLabel?: string;
  /** What gets focus first; the panel itself when left out. */
  readonly focus?: RefObject<HTMLElement | null>;
}

interface ModalInnerProps extends ModalProps {
  readonly parts: ComponentModel<ModalPart, "close">;
  readonly panel?: Omit<ComponentProps<"div">, "children">;
  /** On the panel, before everything else. */
  readonly handle?: ReactNode;
  /** Something else about it is still on its way out. */
  readonly leaving?: boolean;
}

const NOTHING = { backdrop: false, panel: false };

/** Lives from opening until the last part has left. */
export function Modal({ leaving = false, ...props }: ModalInnerProps) {
  const { open } = props;
  const [mounted, setMounted] = useState(open);
  const [gone, setGone] = useState(NOTHING);

  if (open && !mounted) setMounted(true);
  if (open && gone !== NOTHING) setGone(NOTHING);
  if (!open && mounted && gone.backdrop && gone.panel && !leaving)
    setMounted(false);

  if (!open && !mounted) return null;
  return (
    <Opened
      {...props}
      present={open || leaving}
      onExit={(part) => setGone((last) => ({ ...last, [part]: true }))}
    />
  );
}

interface OpenedProps extends ModalInnerProps {
  readonly present: boolean;
  readonly onExit: (part: "backdrop" | "panel") => void;
}

function Opened({
  children,
  closeLabel = "Close",
  description,
  dismissible = true,
  focus,
  footer,
  handle,
  onClose,
  onExit,
  open,
  panel,
  parts,
  present,
  ref,
  title,
  ...element
}: OpenedProps) {
  const id = useId();
  const modal = useModal({ dismissible, focus, onClose, open });
  const titled = title != null;
  const described = description != null;

  return (
    <Part
      aria-describedby={described ? `${id}description` : undefined}
      aria-labelledby={titled ? `${id}title` : undefined}
      {...mergeProps(element, modal.props)}
      as="dialog"
      inert={!open}
      of={parts}
      part="root"
      popover="manual"
      ref={mergeRefs(modal.dialog, ref)}
      tabIndex={-1}
    >
      <Part
        appear
        aria-hidden
        as="div"
        of={parts}
        onClick={modal.dismiss}
        onExit={() => onExit("backdrop")}
        part="backdrop"
        present={present}
      />
      <Part
        {...panel}
        appear
        as="div"
        of={parts}
        onExit={() => onExit("panel")}
        part="panel"
        present={present}
      >
        {handle}
        <Contents
          closeLabel={closeLabel}
          description={description}
          dismissible={dismissible}
          footer={footer}
          id={id}
          onClose={modal.dismiss}
          parts={parts}
          title={title}
        >
          {children}
        </Contents>
      </Part>
    </Part>
  );
}
