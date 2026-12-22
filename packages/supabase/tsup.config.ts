import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm"],
  dts: true,
  sourcemap: true,
  external: ["next", /^next\//, /^@supabase\//, /^@foundry-kit\//, "react", "react/jsx-runtime", "react-hook-form"],
};

export default defineConfig([
  { ...shared, clean: true, entry: { index: "src/index.ts", server: "src/server.ts", proxy: "src/proxy.ts" } },
  // Client components ("use client" on the whole file).
  { ...shared, entry: { client: "src/client.tsx", ui: "src/ui.tsx" }, banner: { js: '"use client";' } },
  // Node scripts: build and upload email templates.
  { ...shared, entry: { emails: "src/emails.ts" }, platform: "node" },
]);
