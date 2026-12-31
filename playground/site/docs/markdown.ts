export type Inline =
  | { readonly kind: "text" | "code" | "strong" | "em"; readonly text: string }
  | {
      readonly kind: "link";
      readonly href: string;
      readonly children: readonly Inline[];
    };

export type Text = readonly Inline[];

export type Block =
  | { readonly kind: "heading"; readonly level: number; readonly text: string }
  | { readonly kind: "paragraph"; readonly text: Text }
  | { readonly kind: "code"; readonly lang: string; readonly code: string }
  | { readonly kind: "list"; readonly items: readonly Text[] }
  | {
      readonly kind: "table";
      readonly head: readonly Text[];
      readonly rows: readonly (readonly Text[])[];
    }
  /** `<!-- example: name -->`, silent wherever the file is read as it is. */
  | { readonly kind: "example"; readonly name: string };

const INLINE =
  /`([^`]+)`|\[((?:`[^`]*`|[^\]])+)\]\(([^)]+)\)|\*\*(.+?)\*\*|(?<!\w)_(.+?)_(?!\w)/g;

export function parseInline(source: string): Text {
  const parts: Inline[] = [];
  let from = 0;
  for (const match of source.matchAll(INLINE)) {
    if (match.index > from)
      parts.push({ kind: "text", text: source.slice(from, match.index) });
    from = match.index + match[0].length;
    const [, code, label, href, strong, em] = match;
    if (code !== undefined) parts.push({ kind: "code", text: code });
    else if (label !== undefined && href !== undefined)
      parts.push({ kind: "link", href, children: parseInline(label) });
    else if (strong !== undefined) parts.push({ kind: "strong", text: strong });
    else if (em !== undefined) parts.push({ kind: "em", text: em });
  }
  if (from < source.length)
    parts.push({ kind: "text", text: source.slice(from) });
  return parts;
}

const cellsOf = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => parseInline(cell.trim()));

/** Reads the Markdown the docs are written in, which is not all of it. */
export function parseMarkdown(source: string): readonly Block[] {
  const lines = source.split("\n");
  const blocks: Block[] = [];
  let at = 0;

  const takeWhile = (belongs: (line: string) => boolean) => {
    const start = at;
    while (at < lines.length && belongs(lines[at])) at += 1;
    return lines.slice(start, at);
  };

  while (at < lines.length) {
    const line = lines[at];
    const heading = /^(#{1,4}) (.+)$/.exec(line);
    const example = /^<!-- example: (\S+) -->$/.exec(line);
    if (line.trim() === "") at += 1;
    else if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1].length,
        text: heading[2],
      });
      at += 1;
    } else if (example) {
      blocks.push({ kind: "example", name: example[1] });
      at += 1;
    } else if (line.startsWith("```")) {
      at += 1;
      const code = takeWhile((next) => !next.startsWith("```")).join("\n");
      at += 1;
      blocks.push({ kind: "code", lang: line.slice(3).trim(), code });
    } else if (line.startsWith("|")) {
      const [head, , ...rows] = takeWhile((next) => next.startsWith("|"));
      blocks.push({
        kind: "table",
        head: cellsOf(head),
        rows: rows.map(cellsOf),
      });
    } else if (line.startsWith("- ")) {
      const items = takeWhile((next) => next.startsWith("- "));
      blocks.push({
        kind: "list",
        items: items.map((item) => parseInline(item.slice(2))),
      });
    } else {
      const words = [line];
      at += 1;
      words.push(...takeWhile((next) => /^[^\s|#<-]/.test(next)));
      blocks.push({ kind: "paragraph", text: parseInline(words.join(" ")) });
    }
  }
  return blocks;
}

export const slugOf = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const plain = (text: Text): string =>
  text
    .map((part) => (part.kind === "link" ? plain(part.children) : part.text))
    .join("");

export interface Section {
  readonly title: string;
  readonly blocks: readonly Block[];
}

export interface Doc {
  readonly title: string;
  readonly summary: Text;
  /** What stands between the summary and the first section. */
  readonly intro: readonly Block[];
  readonly sections: readonly Section[];
}

export function parseDoc(source: string): Doc {
  const [title, summary, ...rest] = parseMarkdown(source);
  if (title?.kind !== "heading" || summary?.kind !== "paragraph")
    throw new Error("A document starts with a title and a summary.");
  const intro: Block[] = [];
  const sections: { title: string; blocks: Block[] }[] = [];
  for (const block of rest) {
    if (block.kind === "heading" && block.level === 2)
      sections.push({ title: block.text, blocks: [] });
    else (sections.at(-1)?.blocks ?? intro).push(block);
  }
  return { title: title.text, summary: summary.text, intro, sections };
}
