import { type AriaAttributes, createContext, use } from "react";

type Size = "xs" | "sm" | "md" | "lg";

/** What a field tells the one control inside it. */
export interface FieldLink {
  readonly id: string;
  /** Ids of what names it and of what explains it. */
  readonly labelledBy: string | undefined;
  readonly describedBy: string | undefined;
  readonly disabled: boolean;
  readonly invalid: boolean;
  readonly required: boolean;
  readonly size?: Size | undefined;
}

export const FieldContext = createContext<FieldLink | null>(null);

export interface FieldControl extends Pick<
  AriaAttributes,
  "aria-describedby" | "aria-label" | "aria-labelledby"
> {
  readonly id?: string;
  readonly disabled?: boolean;
  readonly invalid?: boolean;
  readonly required?: boolean;
  readonly size?: Size | null | undefined;
  /** It holds its own label, so the field's label is not its name. */
  readonly named?: boolean;
}

export interface LinkedField {
  readonly disabled: boolean;
  readonly invalid: boolean;
  readonly required: boolean;
  /** Its own, or else the field's. */
  readonly size: Size | undefined;
  readonly props: Pick<
    AriaAttributes,
    | "aria-describedby"
    | "aria-invalid"
    | "aria-label"
    | "aria-labelledby"
    | "aria-required"
  > & { readonly id?: string };
}

/** Spread over an element, what is undefined would erase its own. */
const defined = <T extends object>(props: T) =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  );

const joined = (...ids: readonly (string | undefined)[]) =>
  ids.filter(Boolean).join(" ") || undefined;

/** A control's own props, completed by the field around it, if there is one. */
export function useField(own: FieldControl): LinkedField {
  const field = use(FieldContext);
  const label = own["aria-label"];
  const named = own.named === true || label !== undefined;
  const disabled = own.disabled ?? field?.disabled ?? false;
  const invalid = own.invalid ?? field?.invalid ?? false;
  const required = own.required ?? field?.required ?? false;

  return {
    disabled,
    invalid,
    required,
    size: own.size ?? field?.size,
    props: defined({
      "aria-describedby": joined(own["aria-describedby"], field?.describedBy),
      "aria-invalid": invalid || undefined,
      "aria-label": label,
      "aria-labelledby":
        own["aria-labelledby"] ?? (named ? undefined : field?.labelledBy),
      "aria-required": required || undefined,
      id: own.id ?? (own.named ? undefined : field?.id),
    }),
  };
}
