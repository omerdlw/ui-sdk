import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";

import {
  type Allowed,
  mergeProps,
  mergeRefs,
  useField,
  useFilter,
  useHover,
} from "../../core";
import {
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { Action } from "./action";
import { input } from "./spec";
import { useSearch } from "./use-search";
import { useSecret } from "./use-secret";

type Spec = typeof input;

export interface InputLabels {
  readonly capsLock: string;
  readonly clear: string;
  readonly hide: string;
  readonly show: string;
}

const LABELS: InputLabels = {
  capsLock: "Caps Lock is on",
  clear: "Clear",
  hide: "Hide password",
  show: "Show password",
};

type InputOwnProps = VariantsOf<Spec> & {
  /** Before the text: an icon, a unit. `null` for nothing, whatever the type. */
  readonly start?: ReactNode;
  /** After the text: a unit, a button. `null` for nothing, whatever the type. */
  readonly end?: ReactNode;
  /** The words of its own buttons, in the product's language. */
  readonly labels?: Partial<InputLabels>;
  readonly invalid?: boolean;
  /** The only text it takes; anything else is refused as it is typed. */
  readonly only?: Allowed;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type InputProps = InputOwnProps &
  Omit<ComponentProps<"input">, keyof InputOwnProps | "children">;

const TAKES_FOCUS = "a, button, input, select, textarea, [tabindex]";

/** The keyboard a phone brings up. */
const KEYBOARDS: Readonly<Record<string, "decimal" | "numeric">> = {
  decimal: "decimal",
  digits: "numeric",
};

export function Input({
  className,
  end,
  invalid,
  labels,
  look,
  motion,
  only,
  ref,
  shape,
  size,
  start,
  type = "text",
  width,
  ...element
}: InputProps) {
  const control = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  useFilter(control, only);
  const hover = useHover();
  const field = useField({ ...element, invalid, size });
  const { disabled } = field;
  const words = { ...LABELS, ...labels };
  const secret = useSecret(control, type === "password");
  const closed = disabled || element.readOnly === true;
  const search = useSearch(control, {
    clearable: type === "search" && !closed,
    defaultValue: element.defaultValue,
    value: element.value,
  });

  const parts = useComponent(input, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { disabled, focused: focused && !disabled, invalid: field.invalid },
    variants: { shape, size: field.size, width },
  });

  const { draw } = parts;
  const Reveal = secret.shown ? draw.hide : draw.show;
  const icons: Readonly<Record<string, ReactNode>> = {
    email: <draw.mail />,
    search: <draw.search />,
  };
  const actions: Readonly<Record<string, ReactNode>> = {
    password: (
      <Action
        disabled={disabled}
        label={secret.shown ? words.hide : words.show}
        onPress={secret.toggle}
        parts={parts}
      >
        <Reveal />
      </Action>
    ),
    search: (
      <Action
        disabled={closed}
        label={words.clear}
        onPress={search.clear}
        parts={parts}
        present={search.clearable}
      >
        <draw.clear />
      </Action>
    ),
  };
  const before = start === undefined ? icons[type] : start;
  const after = end === undefined ? actions[type] : end;

  return (
    <Part
      {...hover.props}
      as="div"
      hovered={hover.hovered && !disabled}
      of={parts}
      onMouseDown={(event: MouseEvent) => {
        if ((event.target as Element).closest(TAKES_FOCUS)) return;
        event.preventDefault();
        control.current?.focus();
      }}
      part="root"
    >
      {before != null && (
        <Part of={parts} part="start">
          {before}
        </Part>
      )}
      <Part
        inputMode={only === undefined ? undefined : KEYBOARDS[String(only)]}
        {...(type === "password" && {
          autoCapitalize: "none",
          autoCorrect: "off",
          spellCheck: false,
        })}
        {...mergeProps(
          mergeProps(mergeProps(element, secret.props), search.props),
          {
            onBlur: () => setFocused(false),
            onFocus: () => setFocused(true),
          },
        )}
        {...field.props}
        as="input"
        disabled={disabled}
        of={parts}
        part="control"
        ref={mergeRefs(control, ref)}
        required={field.required}
        type={secret.shown ? "text" : type}
      />
      {type === "password" && (
        <span className="contents" role="status">
          <Part
            aria-label={words.capsLock}
            of={parts}
            part="caps"
            present={secret.caps}
            role="img"
            title={words.capsLock}
          >
            <draw.caps />
          </Part>
        </span>
      )}
      {after != null && (
        <Part of={parts} part="end">
          {after}
        </Part>
      )}
    </Part>
  );
}
