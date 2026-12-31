import { type KeyboardEvent, type RefObject, useEffect, useState } from "react";

/** A password that can be looked at, and the key that spoils it. */
export function useSecret(
  control: RefObject<HTMLInputElement | null>,
  secret: boolean,
) {
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const visible = secret && shown;

  /** Sent as plain text, a browser would offer it again to anyone. */
  useEffect(() => {
    const input = control.current;
    const form = input?.form;
    if (!visible || !form) return;
    const onSubmit = () => {
      input.type = "password";
      setShown(false);
    };
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, [control, visible]);

  const onKey = (event: KeyboardEvent) =>
    setCaps(event.getModifierState("CapsLock"));

  return {
    caps: secret && caps,
    shown: visible,
    toggle: () => setShown(!shown),
    props: secret
      ? { onBlur: () => setCaps(false), onKeyDown: onKey, onKeyUp: onKey }
      : {},
  };
}
