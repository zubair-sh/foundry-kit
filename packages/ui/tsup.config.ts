import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm"],
  dts: true,
  sourcemap: true,
  external: ["react", "react-dom"],
};

type EsbuildPlugin = NonNullable<Options["esbuildPlugins"]>[number];

/**
 * Keep imports of the client entry ("./client", "../client") as runtime imports of dist/client.js.
 * This keeps the client boundary for the server-safe root entry, and lets the subpath entries share
 * one copy of every component and React context with it instead of bundling their own.
 */
const externalClientEntry: EsbuildPlugin = {
  name: "external-client-entry",
  setup(build) {
    build.onResolve({ filter: /^(\.\.?\/)+client$/ }, () => ({ path: "./client.js", external: true }));
  },
};

export default defineConfig([
  // Every component part, marked as client code.
  {
    ...shared,
    entry: { client: "src/client.ts" },
    banner: { js: '"use client";' },
  },
  // Server-safe root entry: builds the compound namespaces (Drawer.Root…) and re-exports the rest.
  {
    ...shared,
    entry: { index: "src/index.ts" },
    esbuildPlugins: [externalClientEntry],
  },
  // @foundry-kit/ui/form: React Hook Form bindings (optional peer: react-hook-form).
  {
    ...shared,
    entry: { form: "src/form.ts" },
    banner: { js: '"use client";' },
    external: [...(shared.external ?? []), "react-hook-form"],
    esbuildPlugins: [externalClientEntry],
  },
  // @foundry-kit/ui/editor: rich text editor (optional peers: @tiptap/*).
  {
    ...shared,
    entry: { editor: "src/editor.ts" },
    banner: { js: '"use client";' },
    external: [...(shared.external ?? []), /^@tiptap\//],
    esbuildPlugins: [externalClientEntry],
  },
  // @foundry-kit/ui/data-table: TanStack Table with the kit's UI (optional peer: @tanstack/react-table).
  {
    ...shared,
    entry: { "data-table": "src/data-table.ts" },
    banner: { js: '"use client";' },
    external: [...(shared.external ?? []), /^@tanstack\//],
    esbuildPlugins: [externalClientEntry],
  },
]);
