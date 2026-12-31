import { expect, test } from "vitest";

import {
  parseDoc,
  parseInline,
  parseMarkdown,
} from "../../playground/site/docs/markdown";

test("inline marks become parts", () => {
  expect(parseInline("Use `a|b`, **now**, _so_ or [`X`](x.md).")).toEqual([
    { kind: "text", text: "Use " },
    { kind: "code", text: "a|b" },
    { kind: "text", text: ", " },
    { kind: "strong", text: "now" },
    { kind: "text", text: ", " },
    { kind: "em", text: "so" },
    { kind: "text", text: " or " },
    { kind: "link", href: "x.md", children: [{ kind: "code", text: "X" }] },
    { kind: "text", text: "." },
  ]);
});

test("a table keeps its empty cells", () => {
  const [table] = parseMarkdown("| A | B |\n| - | - |\n| `x` |   |");
  expect(table).toEqual({
    kind: "table",
    head: [[{ kind: "text", text: "A" }], [{ kind: "text", text: "B" }]],
    rows: [[[{ kind: "code", text: "x" }], []]],
  });
});

test("code is left as it is", () => {
  expect(parseMarkdown("```tsx\n# <a>\n\n- b\n```")).toEqual([
    { kind: "code", lang: "tsx", code: "# <a>\n\n- b" },
  ]);
});

test("a document splits at its second headings", () => {
  const doc = parseDoc(
    "# T\n\nSays it.\n\nMore.\n\n## One\n\n- a\n- b\n\n<!-- example: x -->",
  );
  expect(doc.title).toBe("T");
  expect(doc.intro).toHaveLength(1);
  expect(doc.sections).toMatchObject([
    {
      title: "One",
      blocks: [{ kind: "list" }, { kind: "example", name: "x" }],
    },
  ]);
});
