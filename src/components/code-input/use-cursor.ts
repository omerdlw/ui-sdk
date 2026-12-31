import {
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type Span = readonly [from: number, to: number];

/**
 * The browser's own selection, kept on whole characters: standing on one
 * selects it, so that writing replaces it instead of pushing the rest along.
 */
export function useCursor(
  control: RefObject<HTMLInputElement | null>,
  text: string,
) {
  const [span, setSpan] = useState<Span>([0, 0]);
  /** Where to stand once the text written last is on the page. */
  const next = useRef<number | null>(null);

  const sync = () => {
    const input = control.current;
    if (!input) return;
    const { selectionEnd, selectionStart, value } = input;
    const from = selectionStart ?? value.length;
    const wanted = selectionEnd ?? from;
    const to = from === wanted && from < value.length ? from + 1 : wanted;
    if (to !== wanted) input.setSelectionRange(from, to);
    setSpan((last) => (last[0] === from && last[1] === to ? last : [from, to]));
  };
  const goTo = (index: number) => {
    const input = control.current;
    if (!input) return;
    const at = Math.max(Math.min(index, input.value.length), 0);
    input.setSelectionRange(at, Math.min(at + 1, input.value.length));
    sync();
  };

  useLayoutEffect(() => {
    const input = control.current;
    if (!input || document.activeElement !== input) return;
    const at = next.current;
    next.current = null;
    if (at === null) sync();
    else goTo(at);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per text
  }, [text]);

  return {
    span,
    /** Before the text changes: Backspace goes on to the one before. */
    onWrite: (event: FormEvent<HTMLInputElement>) => {
      const { inputType } = event.nativeEvent as InputEvent;
      const { selectionStart, value } = event.currentTarget;
      const back = inputType === "deleteContentBackward";
      if (back && selectionStart !== null && selectionStart < value.length)
        next.current = selectionStart - 1;
    },
    props: {
      onClick: ({ clientX, currentTarget }: MouseEvent<HTMLInputElement>) => {
        const { parentElement, selectionEnd, selectionStart } = currentTarget;
        /** A drag or a double click selected on purpose. */
        if ((selectionEnd ?? 0) - (selectionStart ?? 0) > 1) return;
        const slots = Array.from(
          parentElement?.querySelectorAll("[data-slot]") ?? [],
        );
        const at = slots.findIndex(
          (slot) => clientX <= slot.getBoundingClientRect().right,
        );
        goTo(at < 0 ? slots.length : at);
      },
      onKeyDown: (event: KeyboardEvent) => {
        const { altKey, ctrlKey, key, metaKey, shiftKey } = event;
        if (event.defaultPrevented) return;
        if (altKey || ctrlKey || metaKey || shiftKey) return;
        if (key === "ArrowLeft") goTo(span[0] - 1);
        else if (key === "ArrowRight") goTo(span[0] + 1);
        else return;
        event.preventDefault();
      },
      onSelect: sync,
    },
  };
}
