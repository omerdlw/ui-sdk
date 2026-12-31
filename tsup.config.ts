import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm"],
  target: "es2022",
  sourcemap: true,
};

export default defineConfig([
  {
    ...shared,
    entry: {
      index: "src/index.ts",
      "core/index": "src/core/index.ts",
      "system/index": "src/system/index.ts",
      "liquid/index": "src/liquid/index.ts",
    },
    splitting: true,
    banner: { js: '"use client";' },
  },
  {
    ...shared,
    entry: { "server/images/index": "src/server/images/index.ts" },
    platform: "node",
  },
]);
