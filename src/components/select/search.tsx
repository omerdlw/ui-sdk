import type { ComponentProps, RefObject } from "react";

import { type ComponentModel, Part } from "../../system";

interface SearchProps extends Omit<
  ComponentProps<"input">,
  "className" | "onChange" | "ref"
> {
  readonly field: RefObject<HTMLInputElement | null>;
  readonly label: string;
  readonly loading: boolean;
  readonly onSearch: (text: string) => void;
  readonly parts: ComponentModel<"input" | "search", "loading" | "search">;
}

/** Writes nothing into the form around it: neither a value nor an event. */
export function Search({
  field,
  label,
  loading,
  onSearch,
  parts,
  ...element
}: SearchProps) {
  const Glass = loading ? parts.draw.loading : parts.draw.search;
  return (
    <Part as="div" of={parts} part="search">
      <Glass />
      <Part
        {...element}
        aria-autocomplete="list"
        aria-expanded
        aria-haspopup="listbox"
        aria-label={label}
        as="input"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="done"
        form=""
        of={parts}
        onChange={(event) => {
          event.stopPropagation();
          onSearch(event.target.value);
        }}
        part="input"
        placeholder={label}
        ref={field}
        role="combobox"
        spellCheck={false}
        type="text"
      />
    </Part>
  );
}
