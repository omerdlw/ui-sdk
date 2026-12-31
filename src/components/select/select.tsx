import {
  type ComponentProps,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  mergeProps,
  mergeRefs,
  showOnTop,
  useAnchor,
  useField,
  useOutside,
  usePress,
  useScrollTo,
  useValue,
} from "../../core";
import {
  flat,
  type LookProp,
  type MotionProp,
  Option,
  type OptionGroup,
  type OptionItem,
  type OptionItems,
  Part,
  Rows,
  textOf,
  useComponent,
  type VariantsOf,
} from "../../system";
import { Button } from "../button";
import { Names } from "./names";
import { Options } from "./options";
import { Search } from "./search";
import { select } from "./spec";
import { useListbox } from "./use-listbox";
import { type SelectSearch, useResults } from "./use-results";

type Spec = typeof select;

export type SelectItem<Value extends string = string> = OptionItem<Value>;
export type SelectGroup<Value extends string = string> = OptionGroup<Value>;

export interface SelectLabels {
  /** Said when the search finds nothing. */
  readonly empty: string;
  /** Said when `search` could not answer. */
  readonly failed: string;
  /** Said while `search` has nothing to show yet. */
  readonly loading: string;
  /** The button that asks again. */
  readonly retry: string;
  /** The name of the search box, shown in it while it is empty. */
  readonly search: string;
}

const LABELS: SelectLabels = {
  empty: "No results",
  failed: "Could not load",
  loading: "Loading",
  retry: "Try again",
  search: "Search",
};

type Choice<Value, Multiple> = Multiple extends true
  ? readonly Value[]
  : Value | null;

type SelectOwnProps<
  Value extends string,
  Multiple extends boolean,
> = VariantsOf<Spec> & {
  /**
   * Options, and groups of them under a heading. With `search`, only the names
   * of what is chosen from the start.
   */
  readonly items?: OptionItems<Value>;
  /** Lets more than one be chosen; the value is then an array. */
  readonly multiple?: Multiple;
  /** Opens with a box to search the options in. */
  readonly searchable?: boolean;
  /** Finds the options somewhere else, asked with `""` as the list opens. */
  readonly search?: SelectSearch<Value>;
  /** The words of the search, in the product's language. */
  readonly labels?: Partial<SelectLabels>;
  /** The chosen option; `null` for none. */
  readonly value?: Choice<NoInfer<Value>, Multiple>;
  /** The first choice when the app does not hold the value itself. */
  readonly defaultValue?: Choice<NoInfer<Value>, Multiple>;
  readonly onChange?: (
    value: Multiple extends true ? readonly Value[] : Value,
  ) => void;
  /** Shown while nothing is chosen. */
  readonly placeholder?: ReactNode;
  /** Sends the choice with a form under this name. */
  readonly name?: string;
  readonly invalid?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type SelectProps<
  Value extends string = string,
  Multiple extends boolean = false,
> = SelectOwnProps<Value, Multiple> &
  Omit<
    ComponentProps<"button">,
    keyof SelectOwnProps<Value, Multiple> | "children" | "role" | "type"
  >;

/** The height of a full list, held for one whose options are yet to come. */
const TALLEST = 320;

/** The description too, when it is words. */
const searchedOf = (item: OptionItem) =>
  typeof item.description === "string"
    ? `${textOf(item)} ${item.description}`
    : textOf(item);

const listOf = (choice: string | readonly string[] | null) =>
  typeof choice === "string" ? [choice] : (choice ?? []);

export function Select<
  const Value extends string,
  const Multiple extends boolean = false,
>({
  className,
  defaultValue,
  invalid,
  items: given = [],
  labels,
  look,
  motion,
  multiple: many,
  name,
  onChange,
  placeholder,
  ref,
  search: ask,
  searchable: narrows = false,
  shape,
  size,
  value,
  width,
  ...element
}: SelectProps<Value, Multiple>) {
  const id = useId();
  const multiple = many === true;
  const searchable = narrows || ask !== undefined;
  const words = { ...LABELS, ...labels };
  const field = useField({ ...element, invalid, size });
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);

  const [chosen, choose] = useValue<readonly string[]>({
    defaultValue: listOf(defaultValue ?? null),
    onChange: (next) =>
      (onChange as ((value: unknown) => void) | undefined)?.(
        multiple ? next : next[0],
      ),
    value: value === undefined ? undefined : listOf(value),
  });
  /** What was chosen, whose names the next search may no longer give. */
  const [kept, keep] = useState<readonly OptionItem[]>([]);
  const results = useResults(ask);
  const rows: OptionItems = ask ? results.items : given;
  const items = flat(rows);
  const current = items.flatMap((item, at) =>
    chosen.includes(item.value) ? [at] : [],
  );

  const take = ({ value: one }: OptionItem) => {
    if (!multiple) return [one];
    if (chosen.includes(one)) return chosen.filter((other) => other !== one);
    const next = [...chosen, one];
    if (ask) return next;
    const placeOf = (other: string) => {
      const at = items.findIndex((item) => item.value === other);
      return at < 0 ? items.length : at;
    };
    return next.sort((a, b) => placeOf(a) - placeOf(b));
  };

  const listbox = useListbox({
    chosen: current[0] ?? -1,
    enabled: items.map((item) => !item.disabled),
    isInside: (node) =>
      [trigger, popup].some(({ current }) => current?.contains(node)),
    multiple,
    onChoose: (index) => {
      const item = items[index];
      if (!item || (!multiple && chosen.includes(item.value))) return;
      if (ask)
        keep([...kept.filter(({ value: one }) => one !== item.value), item]);
      choose(take(item));
    },
    onLeave: () => {
      if (searchable) trigger.current?.focus({ preventScroll: true });
    },
    results: ask ? results : null,
    searchable,
    searched: items.map(searchedOf),
    texts: items.map(textOf),
    values: items.map((item) => item.value),
  });
  const { active, open } = listbox;

  const press = usePress();
  useOutside(open, [trigger, popup], listbox.close);
  useAnchor(open, trigger, popup, {
    least: ask ? TALLEST : searchable ? 0 : undefined,
  });
  useScrollTo(listbox.sought, open, list);
  useLayoutEffect(() => {
    const node = popup.current;
    if (!open || !searchable || !node) return;
    /** Held, or the popup would jump with every letter. */
    node.style.removeProperty("--ui-select-width");
    node.style.setProperty("--ui-select-width", `${node.offsetWidth}px`);
    box.current?.focus({ preventScroll: true });
  }, [open, searchable]);
  useLayoutEffect(() => {
    const node = popup.current;
    if (!open || !results.answer || !node) return;
    /** Wider with what was found, and never narrower again. */
    node.style.setProperty("--ui-select-width", `${node.offsetWidth}px`);
  }, [open, results.answer]);

  const parts = useComponent(select, {
    look: { ...look, root: [look?.root, className] },
    motion,
    states: { invalid: field.invalid, loading: results.stale, open },
    variants: { shape, size: field.size, width },
  });
  const Chevron = parts.draw.chevron;
  const optionId = (index: number) => `${id}-${index}`;
  /** A choice nobody has named yet is better shown by its value than not at all. */
  const named = [...items, ...(ask ? [...flat<string>(given), ...kept] : [])];
  const listed = ask
    ? chosen
    : items.flatMap(({ value: one }) => (chosen.includes(one) ? [one] : []));
  const picked = listed.map(
    (one) =>
      named.find((item) => item.value === one) ?? { label: one, value: one },
  );
  const shown = items.filter((_, index) => listbox.shown[index]);
  const nothing = shown.length === 0 && !results.failed;
  const waiting = ask !== undefined && results.loading;
  const message = nothing ? (waiting ? words.loading : words.empty) : null;
  const pointed = open && active >= 0 ? optionId(active) : undefined;
  const popupId = `${id}-popup`;
  const naming = {
    "aria-label": field.props["aria-label"],
    "aria-labelledby": field.props["aria-labelledby"],
  };

  return (
    <>
      <Part
        {...mergeProps(mergeProps(element, listbox.trigger), press.props)}
        {...field.props}
        aria-activedescendant={searchable ? undefined : pointed}
        aria-controls={open ? (searchable ? popupId : id) : undefined}
        aria-expanded={open}
        aria-haspopup={searchable ? "dialog" : "listbox"}
        as="button"
        disabled={field.disabled}
        focused={press.focused}
        hovered={press.hovered}
        part="root"
        of={parts}
        pressed={press.pressed}
        ref={mergeRefs(trigger, ref)}
        role="combobox"
        type="button"
      >
        <Part
          data-empty={picked.length === 0 ? "" : undefined}
          data-many={multiple && picked.length > 0 ? "" : undefined}
          part="value"
          of={parts}
        >
          {multiple && picked.length > 0 ? (
            <Names items={picked} parts={parts} />
          ) : (
            (picked[0]?.label ?? placeholder)
          )}
        </Part>
        <Part aria-hidden part="chevron" of={parts}>
          <Chevron />
        </Part>
      </Part>
      {name !== undefined &&
        (multiple ? chosen : [chosen[0] ?? ""]).map((one, index) => (
          <input
            disabled={field.disabled}
            key={multiple ? one : index}
            name={name}
            type="hidden"
            value={one}
          />
        ))}
      <Part
        {...(searchable && { ...naming, id: popupId, role: "dialog" })}
        as="div"
        inert={!open}
        part="popup"
        of={parts}
        onBlur={listbox.onBlur}
        onMouseDown={(event) => {
          if (event.target !== box.current) event.preventDefault();
        }}
        popover="manual"
        present={open}
        ref={mergeRefs<HTMLDivElement>(popup, showOnTop)}
      >
        {searchable && (
          <Search
            aria-activedescendant={pointed}
            aria-controls={id}
            field={box}
            label={words.search}
            onKeyDown={listbox.onSearchKey}
            loading={results.loading}
            onSearch={listbox.search}
            parts={parts}
            value={listbox.query}
          />
        )}
        <Options
          {...naming}
          active={items[active]?.value ?? null}
          aria-busy={results.stale || undefined}
          aria-multiselectable={multiple || undefined}
          id={id}
          list={list}
          order={shown.map((item) => item.value).join("\n")}
          parts={parts}
        >
          <Rows items={rows} parts={parts}>
            {(item, index) =>
              listbox.shown[index] ? (
                <Option
                  active={index === active}
                  data-value={item.value}
                  disabled={item.disabled ?? false}
                  id={optionId(index)}
                  description={item.description}
                  label={item.label}
                  onClick={() => listbox.choose(index)}
                  onPointerMove={() => listbox.hover(index)}
                  parts={parts}
                  selected={current.includes(index)}
                />
              ) : null
            }
          </Rows>
        </Options>
        {searchable && (
          <div role="status">
            {message !== null && (
              <Part of={parts} part="empty">
                {message}
              </Part>
            )}
          </div>
        )}
        {results.failed && (
          <Part as="div" of={parts} part="failed">
            <span role="alert">{words.failed}</span>
            <Button
              onClick={results.retry}
              /** The button goes away with the failure, and focus with it. */
              onMouseDown={(event) => event.preventDefault()}
              size="xs"
              tabIndex={-1}
            >
              {words.retry}
            </Button>
          </Part>
        )}
      </Part>
    </>
  );
}
