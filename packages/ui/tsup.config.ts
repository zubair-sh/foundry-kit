import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm"],
  dts: true,
  sourcemap: true,
  external: ["react", "react-dom"],
};

export default defineConfig([
  // Every component part, marked as client code.
  {
    ...shared,
    entry: { client: "src/client.ts" },
    banner: { js: '"use client";' },
  },
  // Server-safe root entry: builds the compound namespaces (Drawer.Root…) and re-exports the rest.
  // "./client" stays a runtime import so the client boundary is kept.
  {
    ...shared,
    entry: { index: "src/index.ts" },
    esbuildPlugins: [
      {
        name: "external-client-entry",
        setup(build) {
          build.onResolve({ filter: /^\.\/client$/ }, () => ({ path: "./client.js", external: true }));
        },
      },
    ],
  },
]);
