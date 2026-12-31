import { type RefObject, useEffect, useState } from "react";

export type TextValue = string | number | readonly string[] | undefined;

interface TextOptions {
  readonly defaultValue: TextValue;
  readonly value: TextValue;
}

const textOf = (value: TextValue) => value?.toString() ?? "";

/** The text of a native control, whoever holds it. A form's reset is heard too. */
export function useText(
  control: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  { defaultValue, value }: TextOptions,
) {
  const [own, setOwn] = useState(() => textOf(defaultValue));

  useEffect(() => {
    const form = control.current?.form;
    if (!form) return;
    /** The form empties its controls after everyone has heard of it. */
    const onReset = () =>
      setTimeout(() => setOwn(textOf(control.current?.value)));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [control]);

  return {
    text: value === undefined ? own : textOf(value),
    onInput: () => setOwn(textOf(control.current?.value)),
  };
}
