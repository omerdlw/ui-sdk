import {
  type LookProp,
  Modal,
  type ModalProps,
  type MotionProp,
  useComponent,
  type VariantsOf,
} from "../../system";
import { dialog } from "./spec";

type Spec = typeof dialog;

type DialogOwnProps = VariantsOf<Spec> & {
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type DialogProps = DialogOwnProps &
  Omit<ModalProps, keyof DialogOwnProps>;

/** `className` goes to the panel, which is what one sees of it. */
export function Dialog({
  className,
  look,
  motion,
  size,
  ...modal
}: DialogProps) {
  const parts = useComponent(dialog, {
    look: { ...look, panel: [look?.panel, className] },
    motion,
    variants: { size },
  });
  return <Modal {...modal} parts={parts} />;
}
