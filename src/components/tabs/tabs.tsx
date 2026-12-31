import {
  type ComponentProps,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";

import { useBox, useReveal, useRoving, useScrolls, useValue } from "../../core";
import {
  Lens,
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  useLiquid,
  type VariantsOf,
} from "../../system";
import { Panel } from "./panel";
import { tabs } from "./spec";
import { Tab } from "./tab";

type Spec = typeof tabs;

export interface TabItem<Value extends string = string> {
  readonly value: Value;
  readonly label: ReactNode;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

type TabsOwnProps<Value extends string> = VariantsOf<Spec> & {
  readonly items: readonly TabItem<Value>[];
  readonly value?: NoInfer<Value>;
  /** The first tab shown when the app does not hold it; else the first open one. */
  readonly defaultValue?: NoInfer<Value>;
  readonly onChange?: (value: Value) => void;
  /** Leaves a panel in the page once it was seen, with what was written in it. */
  readonly keep?: boolean;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type TabsProps<Value extends string = string> = TabsOwnProps<Value> &
  Omit<ComponentProps<"div">, keyof TabsOwnProps<Value> | "children">;

export function Tabs<const Value extends string>({
  "aria-label": name,
  "aria-labelledby": namedBy,
  className,
  defaultValue,
  items,
  keep = false,
  look,
  motion,
  onChange,
  size,
  value,
  variant,
  width,
  ...element
}: TabsProps<Value>) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [current, choose] = useValue<Value | undefined>({
    defaultValue: defaultValue ?? items.find((item) => !item.disabled)?.value,
    onChange: (next) => {
      if (next !== undefined) onChange?.(next);
    },
    value,
  });
  const [seen, setSeen] = useState<readonly (Value | undefined)[]>([current]);
  if (!seen.includes(current)) setSeen([...seen, current]);

  const parts = useComponent(tabs, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { size, variant, width },
  });

  const { box, ready } = useBox(
    list,
    current ?? null,
    items.map((item) => item.value).join("\n"),
  );
  useReveal(list, box, parts.clock.mode === "full");

  const roving = useRoving({
    current: items.findIndex((item) => item.value === current),
    enabled: items.map((item) => !item.disabled),
    onMove: (index) => {
      const item = items[index];
      if (item) choose(item.value);
    },
  });

  const liquid = useLiquid();
  const scrolls = useScrolls(
    list,
    items.map((item) => item.value).join("\n"),
    liquid,
  );

  const tabId = (index: number) => `${id}tab${index}`;
  const panelId = (index: number) => `${id}panel${index}`;
  const isShown = (item: TabItem<Value>) =>
    item.value === current || (keep && seen.includes(item.value));

  return (
    <Part {...element} as="div" of={parts} part="root">
      <Part
        aria-label={name}
        aria-labelledby={namedBy}
        as="div"
        of={parts}
        data-scrolls={liquid && scrolls ? "" : undefined}
        part="list"
        ref={list}
        role="tablist"
      >
        {ready && (
          <Part
            aria-hidden
            of={parts}
            part="thumb"
            place={box ?? undefined}
            present={box !== null}
          />
        )}
        {items.map((item, index) => (
          <Tab
            controls={isShown(item) ? panelId(index) : undefined}
            disabled={item.disabled ?? false}
            id={tabId(index)}
            key={item.value}
            label={item.label}
            marked={!ready && item.value === current}
            onChoose={() => choose(item.value)}
            parts={parts}
            roving={roving(index)}
            selected={item.value === current}
            value={item.value}
          />
        ))}
        {ready && (
          <Lens of={parts} place={box ?? undefined} present={box !== null} />
        )}
      </Part>
      {items.map(
        (item, index) =>
          isShown(item) && (
            <Panel
              appear={seen.length > 1}
              hidden={item.value !== current}
              id={panelId(index)}
              key={item.value}
              labelledBy={tabId(index)}
              parts={parts}
            >
              {item.content}
            </Panel>
          ),
      )}
    </Part>
  );
}
