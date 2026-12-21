import { defineConfig } from "vite";
import { cpSync } from "node:fs";
for (const n of ["glslang", "twgsl"])
  cpSync("node_modules/@babylonjs/core/assets/" + n, "public/" + n, {
    recursive: true,
  });
export default defineConfig({
  build: { target: "es2022" },
  test: { include: ["tests/*.test.ts"] },
});
