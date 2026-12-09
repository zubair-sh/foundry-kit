import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react", "react-dom", "react-hook-form", "@foundry-kit/ui"],
  // React Hook Form runs in the browser, so every export is client code.
  banner: { js: '"use client";' },
});
