import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react", "react-dom"],
  // Every component in this kit is interactive, so mark the bundle as client code.
  banner: { js: '"use client";' },
});
