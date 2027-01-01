// A real Postgres (PGlite) that looks like a Supabase project, queried as different users the way its API would.
import { PGlite } from "@electric-sql/pglite";

export const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`;

// What a Supabase project has before any migration, including its broad default grants.
const supabase = `
  create role anon; create role authenticated; create role service_role bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  create schema auth;
  grant usage on schema auth to anon, authenticated, service_role;
  create table auth.users (
    id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz,
    email_confirmed_at timestamptz default now()
  );
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
`;

export async function createDatabase() {
  const db = new PGlite();
  await db.exec(supabase);

  /** Runs a query as a signed-in user, or as anon. */
  async function as<T = Record<string, unknown>>(user: string | null, sql: string, params: unknown[] = []) {
    return db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
      await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
      return (await tx.query<T>(sql, params)).rows;
    });
  }
  const signUp = (user: string, email: string, meta: object = {}) =>
    db.query("insert into auth.users values ($1, $2, $3, now())", [user, email, JSON.stringify(meta)]);
  return { db, as, signUp };
}
