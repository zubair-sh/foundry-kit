"use client";
// @foundry-kit/supabase/client: Supabase in client components, configured once by <SupabaseProvider>.
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { SupabaseConfig } from "./config";

const SupabaseContext = createContext<SupabaseClient | null>(null);

/** Makes the browser client available to `useSupabase()`. Wrap the app once (e.g. inside FoundryProvider). */
export function SupabaseProvider({ config, children }: { config: SupabaseConfig; children: ReactNode }) {
  const client = useMemo(() => createBrowserClient(config.url, config.key), [config.url, config.key]);
  return <SupabaseContext.Provider value={client}>{children}</SupabaseContext.Provider>;
}

/** The browser Supabase client. The session lives in cookies, shared with the server. */
export function useSupabase<Database = unknown>(): SupabaseClient<Database> {
  const client = useContext(SupabaseContext);
  if (!client) throw new Error("useSupabase must be used inside <SupabaseProvider>.");
  return client as unknown as SupabaseClient<Database>;
}

export type { SupabaseConfig } from "./config";
