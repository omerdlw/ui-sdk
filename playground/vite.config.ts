import { resolve } from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = import.meta.dirname;

/** Points the package's own name at its source, or at what gets published. */
export const sdk = (from: "src" | "dist") => [
  {
    find: /^@omerdlw\/ui-sdk\/(styles|liquid|ambient)\.css$/,
    replacement: resolve(root, `../${from}/$1.css`),
  },
  {
    find: /^@omerdlw\/ui-sdk\/(core|liquid)$/,
    replacement: resolve(
      root,
      from === "src" ? "../src/$1/index.ts" : "../dist/$1/index.js",
    ),
  },
  {
    find: /^@omerdlw\/ui-sdk$/,
    replacement: resolve(
      root,
      from === "src" ? "../src/index.ts" : "../dist/index.js",
    ),
  },
];

export default defineConfig(({ mode }) => ({
  root,
  plugins: [react(), tailwindcss()],
  resolve: { alias: sdk(mode === "package" ? "dist" : "src") },
  server: { fs: { allow: [".."] } },
}));
