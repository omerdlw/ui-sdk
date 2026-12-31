import type { ComponentType } from "react";

import changelog from "../../CHANGELOG.md?raw";
import { type Doc, parseDoc, plain } from "./docs/markdown";
import { type Entry, GROUPS } from "./entry";

const references = import.meta.glob<string>("../../docs/reference/*.md", {
  eager: true,
  import: "default",
  query: "?raw",
});
const guideFiles = import.meta.glob<string>("../../docs/guides/*.md", {
  eager: true,
  import: "default",
  query: "?raw",
});
const sources = import.meta.glob<string>("../components/*/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw",
});
const guideSources = import.meta.glob<string>("../guides/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw",
});
const entries = import.meta.glob<Entry>("../components/*/index.tsx", {
  eager: true,
  import: "entry",
});
const guideExamples = import.meta.glob<ComponentType>("../guides/*.tsx", {
  eager: true,
  import: "default",
});

export interface Page {
  readonly href: string;
  readonly doc: Doc;
  readonly group: string;
}

export interface ComponentPage extends Page, Entry {
  readonly slug: string;
  readonly group: Entry["group"];
}

const nameOf = (path: string) => path.split("/").at(-1)!.replace(".md", "");

/** Icons and pictures stand in for the reader's own. */
const tidy = (code: string) => code.replace(/"(\.\.\/)+/g, '"./').trim();

const components: readonly ComponentPage[] = Object.entries(references)
  .map(([path, source]) => {
    const slug = nameOf(path);
    const entry = entries[`../components/${slug}/index.tsx`];
    if (!entry) throw new Error(`${slug} has no entry in the playground.`);
    const doc = parseDoc(source);
    return { ...entry, doc, href: `/components/${slug}`, slug };
  })
  .sort((a, b) => a.doc.title.localeCompare(b.doc.title));

export const GROUPED = GROUPS.map((title) => ({
  pages: components.filter(({ group }) => group === title),
  title,
}));

export const COMPONENTS = GROUPED.flatMap(({ pages }) => pages);

export const GUIDES: readonly Page[] = [
  "introduction",
  "installation",
  "theming",
  "motion",
  "liquid-glass",
  "ambient",
].map((name) => ({
  doc: parseDoc(guideFiles[`../../docs/guides/${name}.md`]),
  group: "Get started",
  href: `/${name}`,
}));

export const CHANGELOG: Page = {
  doc: parseDoc(changelog),
  group: "Project",
  href: "/changelog",
};

/** The changelog stands with the first steps, not at the end. */
export const FIRST_STEPS: readonly Page[] = [
  ...GUIDES.slice(0, 2),
  CHANGELOG,
  ...GUIDES.slice(2),
];

export const PAGES: readonly Page[] = [...FIRST_STEPS, ...COMPONENTS];

export const exampleCode = (slug: string, file: string) =>
  tidy(sources[`../components/${slug}/${file}.tsx`]);

export const guideExample = (name: string) => ({
  code: tidy(guideSources[`../guides/${name}.tsx`]),
  Show: guideExamples[`../guides/${name}.tsx`],
});

export function search(query: string): readonly Page[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const scored = PAGES.flatMap((page) => {
    const title = page.doc.title.toLowerCase();
    const all = `${title} ${page.group} ${plain(page.doc.summary)}`;
    if (!words.every((word) => all.toLowerCase().includes(word))) return [];
    return [{ page, rank: title.startsWith(words[0] ?? "") ? 0 : 1 }];
  });
  return scored.sort((a, b) => a.rank - b.rank).map(({ page }) => page);
}
