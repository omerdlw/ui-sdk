import { execFileSync } from "node:child_process";
import { copyFileSync, rmSync } from "node:fs";

const run = (tool, ...args) =>
  execFileSync(`./node_modules/.bin/${tool}`, args, { stdio: "inherit" });

rmSync("dist", { force: true, recursive: true });
run("tsup");
run("tsc", "-p", "tsconfig.build.json");
for (const sheet of ["styles.css", "liquid.css", "ambient.css"])
  copyFileSync(`src/${sheet}`, `dist/${sheet}`);
