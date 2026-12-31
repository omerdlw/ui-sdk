import { Link } from "@omerdlw/core/router";
import type { ReactNode } from "react";

import { Code } from "./code";
import { type Block, slugOf, type Text } from "./markdown";

const GUIDES = new Set([
  "introduction",
  "installation",
  "theming",
  "motion",
  "liquid-glass",
  "ambient",
]);

/** Files of the docs become pages of the site. */
export function pageOf(href: string): string {
  if (/^[a-z]+:|^[/#]/.test(href)) return href;
  const [, name, hash = ""] =
    /^(?:[\w.]+\/)*([\w-]+)\.md(#.*)?$/.exec(href) ?? [];
  if (!name) return href;
  return `${GUIDES.has(name) ? "" : "/components"}/${name}${hash}`;
}

export function Words({ text }: { text: Text }) {
  return text.map((part, at) => {
    if (part.kind === "code") return <code key={at}>{part.text}</code>;
    if (part.kind === "strong") return <strong key={at}>{part.text}</strong>;
    if (part.kind === "em") return <em key={at}>{part.text}</em>;
    if (part.kind === "link")
      return (
        <Link href={pageOf(part.href)} key={at}>
          <Words text={part.children} />
        </Link>
      );
    return part.text;
  });
}

export function Heading({
  children,
  level = 2,
}: {
  children: string;
  level?: number;
}) {
  const Tag = level === 2 ? "h2" : "h3";
  return <Tag id={slugOf(children)}>{children}</Tag>;
}

function Table({ block }: { block: Extract<Block, { kind: "table" }> }) {
  const [first, ...others] = block.head;
  return (
    <div aria-label="Table" className="doc-table" role="region" tabIndex={0}>
      <table>
        <thead>
          <tr>
            {[first ?? [], ...others].map((cell, at) => (
              <th key={at} scope="col">
                <Words text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, at) => (
            <tr key={at}>
              {row.map((cell, column) => (
                <td key={column}>
                  <Words text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type TextBlock = Exclude<Block, { kind: "code" | "example" }>;

const isText = (block: Block): block is TextBlock =>
  block.kind !== "code" && block.kind !== "example";

function Text({ block }: { block: TextBlock }) {
  switch (block.kind) {
    case "heading":
      return <Heading level={block.level}>{block.text}</Heading>;
    case "paragraph":
      return (
        <p>
          <Words text={block.text} />
        </p>
      );
    case "table":
      return <Table block={block} />;
    case "list":
      return (
        <ul>
          {block.items.map((item, index) => (
            <li key={index}>
              <Words text={item} />
            </li>
          ))}
        </ul>
      );
  }
}

/** Text that follows text shares one box, so their margins meet as written. */
function grouped(blocks: readonly Block[]) {
  const groups: (TextBlock[] | Exclude<Block, TextBlock>)[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (!isText(block)) groups.push(block);
    else if (Array.isArray(last)) last.push(block);
    else groups.push([block]);
  }
  return groups;
}

export function Prose({
  blocks,
  example,
}: {
  blocks: readonly Block[];
  /** Draws the examples a guide asks for by name. */
  example?: (name: string) => ReactNode;
}) {
  return (
    <div className="min-w-0">
      {grouped(blocks).map((group, at) => {
        if (Array.isArray(group))
          return (
            <div className="prose" key={at}>
              {group.map((block, index) => (
                <Text block={block} key={index} />
              ))}
            </div>
          );
        if (group.kind === "code")
          return (
            <div className="mt-3" key={at}>
              <Code code={group.code} lang={group.lang} />
            </div>
          );
        return (
          <div className="mt-6" key={at}>
            {example?.(group.name)}
          </div>
        );
      })}
    </div>
  );
}

/** A page's sections as one run of blocks, each under its heading. */
export const flatten = (
  intro: readonly Block[],
  sections: readonly { title: string; blocks: readonly Block[] }[],
): Block[] => [
  ...intro,
  ...sections.flatMap(({ blocks, title }): Block[] => [
    { kind: "heading", level: 2, text: title },
    ...blocks,
  ]),
];
