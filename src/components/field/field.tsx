import {
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

import { FieldContext } from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { Label } from "../label";
import { field } from "./spec";

type Spec = typeof field;

type FieldOwnProps = VariantsOf<Spec> & {
  /** The one control it names and explains. */
  readonly children?: ReactNode;
  readonly label?: ReactNode;
  /** A line of help under the control. */
  readonly description?: ReactNode;
  /** Says what is wrong, in the place of the description. */
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type FieldProps = FieldOwnProps &
  Omit<ComponentProps<"div">, keyof FieldOwnProps>;

const isEmpty = (content: ReactNode) =>
  content == null || content === "" || typeof content === "boolean";

/** The last thing it said, so the words stay while they leave. */
function useLast(content: ReactNode): ReactNode {
  const [last, setLast] = useState(content);
  const said = isEmpty(content) ? last : content;
  if (said !== last) setLast(said);
  return said;
}

export function Field({
  children,
  className,
  description,
  disabled = false,
  error,
  label,
  layout,
  look,
  motion,
  required = false,
  size,
  ...element
}: FieldProps) {
  const id = useId();
  const labelId = `${id}label`;
  const descriptionId = `${id}description`;
  const errorId = `${id}error`;

  const labelled = !isEmpty(label);
  const described = !isEmpty(description);
  const invalid = !isEmpty(error);
  const said = useLast(error);

  const link = useMemo(
    () => ({
      describedBy:
        [invalid && errorId, described && descriptionId]
          .filter(Boolean)
          .join(" ") || undefined,
      disabled,
      id,
      invalid,
      labelledBy: labelled ? labelId : undefined,
      required,
      size: size ?? undefined,
    }),
    [
      described,
      descriptionId,
      disabled,
      errorId,
      id,
      invalid,
      labelId,
      labelled,
      required,
      size,
    ],
  );

  const parts = useComponent(field, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled, invalid },
    variants: { layout, size },
  });

  return (
    <Part {...element} as="div" of={parts} part="root">
      {labelled && (
        <Label
          className={parts.className("label")}
          disabled={disabled}
          htmlFor={id}
          id={labelId}
          invalid={invalid}
          motion={motion === false ? false : { root: parts.motionOf("label") }}
          required={required}
          size={size}
        >
          {label}
        </Label>
      )}
      <Part as="div" of={parts} part="control">
        <FieldContext value={link}>{children}</FieldContext>
      </Part>
      <Part
        as="div"
        data-filled={described || invalid ? "" : undefined}
        of={parts}
        part="messages"
        style={
          parts.clock.mode === "full" ? undefined : { transitionDuration: "0s" }
        }
      >
        <div aria-live="polite" className="grid min-h-0 overflow-hidden">
          {described && (
            <Part as="div" id={descriptionId} of={parts} part="description">
              {description}
            </Part>
          )}
          <Part as="div" id={errorId} of={parts} part="error" present={invalid}>
            {said}
          </Part>
        </div>
      </Part>
    </Part>
  );
}
