import { readFileSync } from "node:fs";

/** Prints what the changelog says about the version in package.json. */
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
/* A heading reads "1.0.0 - 25 December 2026". */
const section = readFileSync("CHANGELOG.md", "utf8")
  .split(/^## /m)
  .slice(1)
  .find((part) => part.split("\n", 1)[0].split(" - ")[0].trim() === version);
const notes = section?.split("\n").slice(1).join("\n").trim();

if (!notes) {
  console.error(`CHANGELOG.md says nothing under "## ${version}".`);
  process.exit(1);
}
console.log(notes);
