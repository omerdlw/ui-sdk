import { type ComponentProps, useRef, useState } from "react";

import { clamp, pagesOf, useBox, useValue } from "../../core";
import {
  Lens,
  type LookProp,
  type MotionProp,
  Part,
  useComponent,
  type VariantsOf,
} from "../../system";
import { PageButton } from "./page-button";
import { pagination } from "./spec";

type Spec = typeof pagination;

export interface PaginationLabels {
  readonly root: string;
  readonly previous: string;
  readonly next: string;
  readonly page: (page: number) => string;
}

type PaginationOwnProps = VariantsOf<Spec> & {
  /** How many pages there are. */
  readonly count: number;
  /** The page shown, from 1. */
  readonly page?: number;
  /** Where it starts when the app does not hold the page itself. */
  readonly defaultPage?: number;
  readonly onChange?: (page: number) => void;
  /** Makes every page a link of its own, for search engines and new tabs. */
  readonly href?: (page: number) => string;
  /** Pages kept in sight on each side of the current one. */
  readonly siblings?: number;
  readonly labels?: Partial<PaginationLabels>;
  readonly className?: string;
  /** Classes per part, on top of the product's theme. */
  readonly look?: LookProp<Spec>;
  /** Motion per part, on top of the product's theme; `false` turns it off. */
  readonly motion?: MotionProp<Spec>;
};

export type PaginationProps = PaginationOwnProps &
  Omit<ComponentProps<"nav">, keyof PaginationOwnProps | "children">;

const ENGLISH: PaginationLabels = {
  next: "Next page",
  page: (page) => `Page ${page}`,
  previous: "Previous page",
  root: "Pages",
};

export function Pagination({
  className,
  count,
  defaultPage = 1,
  href,
  labels,
  look,
  motion,
  onChange,
  page,
  shape,
  siblings = 1,
  size,
  ...element
}: PaginationProps) {
  const list = useRef<HTMLUListElement>(null);
  const words = { ...ENGLISH, ...labels };
  const [chosen, choose] = useValue({
    defaultValue: defaultPage,
    onChange,
    value: page,
  });
  const current = clamp(chosen, 1, Math.max(count, 1));
  const slots = pagesOf(current, count, siblings);
  const { box, ready } = useBox(list, String(current), slots.join());

  const parts = useComponent(pagination, {
    look: { ...look, root: [look?.root, className] },
    motion,
    variants: { shape, size },
  });
  const [held, hold] = useState(0);
  const { gap: Gap, next: Next, previous: Previous } = parts.draw;

  const arrow = (to: number, label: string) => ({
    closed: to < 1 || to > count,
    href: href?.(to),
    label,
    onHold: hold,
    onPress: () => choose(to),
    part: "arrow" as const,
    parts,
  });

  return (
    <Part aria-label={words.root} {...element} as="nav" of={parts} part="root">
      <Part as="ul" of={parts} part="list" ref={list}>
        {ready && (
          <Part
            aria-hidden
            as="li"
            of={parts}
            part="thumb"
            place={box ?? undefined}
            present={box !== null}
            pressed={held > 0}
          />
        )}
        <li className="flex">
          <PageButton {...arrow(current - 1, words.previous)}>
            <Previous />
          </PageButton>
        </li>
        {slots.map((slot) =>
          typeof slot === "string" ? (
            <Part aria-hidden as="li" key={slot} of={parts} part="gap">
              <Gap />
            </Part>
          ) : (
            <li className="relative flex" data-value={slot} key={slot}>
              {!ready && slot === current && (
                <Part aria-hidden of={parts} part="thumb" />
              )}
              <PageButton
                current={slot === current}
                href={href?.(slot)}
                label={words.page(slot)}
                onHold={hold}
                onPress={() => choose(slot)}
                part="page"
                parts={parts}
              >
                {slot}
              </PageButton>
            </li>
          ),
        )}
        <li className="flex">
          <PageButton {...arrow(current + 1, words.next)}>
            <Next />
          </PageButton>
        </li>
        {ready && (
          <Lens
            as="li"
            of={parts}
            place={box ?? undefined}
            present={box !== null}
            pressed={held > 0}
          />
        )}
      </Part>
    </Part>
  );
}
