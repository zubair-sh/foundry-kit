import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react", "react-dom", "@foundry-kit/ui", /^@tiptap\//],
  // The editor runs in the browser only.
  banner: { js: '"use client";' },
});
