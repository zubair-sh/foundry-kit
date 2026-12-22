import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts", client: "src/client.tsx", server: "src/server.ts", proxy: "src/proxy.ts" },
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["next", /^next\//, /^@supabase\//, "react", "react/jsx-runtime"],
});
