import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { build } from "vite";

/** Where GitHub Pages serves the site from. */
const BASE = "/ui-sdk/";
const ORIGIN = "https://omerdlw.github.io";
const OUT = "site";

await build({
  base: BASE,
  build: { emptyOutDir: true, outDir: `../${OUT}` },
  configFile: "playground/vite.config.ts",
});

const plain = (text) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*]/g, "")
    .trim();
const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const pageOf = (file, path) => {
  const [title, summary] = readFileSync(file, "utf8").split("\n\n");
  return {
    about: plain(summary),
    path,
    title: `${title.replace("# ", "").trim()} · @omerdlw/ui-sdk`,
  };
};
const docs = (folder, prefix) =>
  readdirSync(folder).map((file) =>
    pageOf(join(folder, file), `${prefix}${file.replace(".md", "")}`),
  );

const HOME = {
  about:
    "Finished React components whose look and motion stay open to each product.",
  path: "",
  title: "@omerdlw/ui-sdk: a UI SDK for React",
};
const pages = [
  HOME,
  ...docs("docs/guides", ""),
  ...docs("docs/reference", "components/"),
  { ...HOME, path: "components", title: "Components · @omerdlw/ui-sdk" },
  pageOf("CHANGELOG.md", "changelog"),
];

/** A file per address, so that each one answers by itself and says what it is. */
const shell = readFileSync(`${OUT}/index.html`, "utf8");
const draw = ({ about, path, title }) => {
  const at = `${ORIGIN}${BASE}${path}`;
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(about)}" />`,
    `<link rel="canonical" href="${at}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(about)}" />`,
    `<meta property="og:url" content="${at}" />`,
    `<meta property="og:image" content="${ORIGIN}${BASE}og.png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  return shell.replace(/<title>.*?<\/title>/, () => head.join("\n    "));
};
const write = (file, content) => {
  mkdirSync(dirname(join(OUT, file)), { recursive: true });
  writeFileSync(join(OUT, file), content);
};
for (const page of pages) {
  if (page.path !== "") write(`${page.path}.html`, draw(page));
  write(join(page.path, "index.html"), draw(page));
}
write("404.html", shell);
write(
  "sitemap.txt",
  pages.map(({ path }) => `${ORIGIN}${BASE}${path}\n`).join(""),
);
console.log(`${pages.length} pages in ${OUT}/.`);
