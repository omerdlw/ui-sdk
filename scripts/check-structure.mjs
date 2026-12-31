import fs from "node:fs";
import path from "node:path";

const LAYERS = ["core", "system", "components", "liquid", "server"];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const IMPORT = /\bfrom\s+["'](\.[^"']+)["']/g;

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(({ name }) => !name.startsWith("."))
    .flatMap((entry) => {
      const file = path.posix.join(dir, entry.name);
      return entry.isDirectory() ? walk(file) : [file];
    });

const files = walk("src").filter((file) => /\.tsx?$/.test(file));
const known = new Set(files);
const problems = [];

const resolve = (from, specifier) => {
  const base = path.posix.join(path.posix.dirname(from), specifier);
  return [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((file) =>
    known.has(file),
  );
};

const layerOf = (file) => LAYERS.indexOf(file.split("/")[1]);
const unitOf = (file) =>
  file.split("/").length > 3 ? file.split("/").slice(0, 3).join("/") : null;

const reads = new Map();

for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const unit = unitOf(file);

  if (!KEBAB.test(path.basename(file).split(".")[0]))
    problems.push(`${file}: names are kebab-case.`);
  if (unit && !known.has(`${unit}/index.ts`))
    problems.push(`${unit}: a unit needs an index.ts.`);
  if (
    path.basename(file) === "index.ts" &&
    /^(?!export |import |\s|\}|$)/m.test(source)
  )
    problems.push(`${file}: an index only exports.`);

  for (const [, specifier] of source.matchAll(IMPORT)) {
    const target = resolve(file, specifier);
    if (!target) {
      problems.push(`${file}: cannot resolve "${specifier}".`);
      continue;
    }
    const to = unitOf(target);
    if (!unit || !to || to === unit) continue;
    if (layerOf(target) > layerOf(file))
      problems.push(`${file}: a lower layer never imports ${to}.`);
    if (target !== `${to}/index.ts`)
      problems.push(`${file}: enter ${to} through its index.`);
    reads.set(unit, new Set(reads.get(unit)).add(to));
  }
}

const finished = new Set();
const visit = (unit, trail) => {
  if (trail.includes(unit)) {
    problems.push(`Cycle: ${[...trail, unit].join(" -> ")}`);
    return;
  }
  if (finished.has(unit)) return;
  for (const next of reads.get(unit) ?? []) visit(next, [...trail, unit]);
  finished.add(unit);
};
for (const unit of reads.keys()) visit(unit, []);

for (const file of files) {
  const unit = unitOf(file);
  if (unit !== null && file === `${unit}/index.ts`) {
    const name = unit.split("/").slice(1).join("/");
    const tested = ["test.ts", "browser.tsx"].some((kind) =>
      fs.existsSync(`tests/${name}.${kind}`),
    );
    if (!tested) problems.push(`${unit}: no test at tests/${name}.*`);
  }
}

if (problems.length > 0) {
  console.error(`Structure check failed:\n\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`Structure check passed (${files.length} files).`);
