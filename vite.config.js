import { defineConfig } from "vite";
import { cpSync } from "node:fs";
for (const n of ["glslang", "twgsl"])
  cpSync("node_modules/@babylonjs/core/assets/" + n, "public/" + n, {
    recursive: true,
  });
export default defineConfig({
  build: {
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@babylonjs/")) return "temple";
        },
      },
    },
  },
  test: { include: ["tests/*.test.ts"] },
});
