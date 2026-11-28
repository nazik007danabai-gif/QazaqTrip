import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, describe, it, expect } from "vitest";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create role anon nologin;
    create role authenticated nologin;
    create table auth.users(id uuid primary key, email text, phone text, raw_user_meta_data jsonb, created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  const migration = readFileSync(new URL("../../../supabase/migrations/202611280001_auth_and_travel.sql", import.meta.url), "utf8");
  await db.exec(migration);
  // Verify migration can be applied again without destroying data or grants.
  await db.exec(migration);
  await db.query("insert into auth.users(id,email,raw_user_meta_data) values ($1,$2,$3),($4,$5,$6)",
    [A, "a@example.org", { name: "Alice" }, B, "b@example.org", { name: "Bob" }]);
});
afterAll(async () => { await db?.close(); });
const asUser = async (id: string) => {
  await db.exec("reset role;");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.exec("set role authenticated;");
};
describe("PostgreSQL RLS and atomic saves", () => {
  it("creates profiles with trusted contact details and separate personal state", async () => {
    await asUser(A);
    const profiles = await db.query<{ name: string; email: string }>("select name,email from public.profiles");
    expect(profiles.rows).toEqual([{ name: "Alice", email: "a@example.org" }]);
    const data = await db.query("select user_id,version from public.travel_data");
    expect(data.rows).toEqual([{ user_id: A, version: 0 }]);
  });
  it("blocks unauthenticated reads", async () => {
    await db.exec("reset role; set role anon;");
    await expect(db.query("select * from public.profiles")).rejects.toThrow();
    await expect(db.query("select * from public.travel_data")).rejects.toThrow();
  });
  it("prevents reading, editing and inserting another user's rows", async () => {
    await asUser(B);
    expect((await db.query("select * from public.profiles where id = $1", [A])).rows).toEqual([]);
    expect((await db.query("update public.travel_data set favorites='[\"stolen\"]' where user_id=$1 returning *", [A])).rows).toEqual([]);
    await expect(db.query("insert into public.travel_data(user_id) values ($1)", [A])).rejects.toThrow();
    await expect(db.query("update public.profiles set email='forged@example.org'")).rejects.toThrow();
  });
  it("saves only the caller's state and persists it across sessions", async () => {
    await asUser(A);
    const payload = { favorites: ["kolsai"], routes: [], draft: null, budgets: [], profile: { name: "Alice updated", homeRegion: "astana" } };
    const saved = await db.query<{ version: number }>("select public.save_travel_data($1,0) as version", [payload]);
    expect(saved.rows[0].version).toBe(1);
    await asUser(B);
    expect((await db.query<{ favorites: string[] }>("select favorites from public.travel_data")).rows[0].favorites).toEqual([]);
    await asUser(A);
    expect((await db.query<{ favorites: string[] }>("select favorites from public.travel_data")).rows[0].favorites).toEqual(["kolsai"]);
  });
  it("rejects stale versions without overwriting saved data", async () => {
    await asUser(A);
    const payload = { favorites: [], routes: [], draft: null, budgets: [], profile: { name: "Overwrite", homeRegion: "almaty" } };
    await expect(db.query("select public.save_travel_data($1,0)", [payload])).rejects.toThrow("VERSION_CONFLICT");
    expect((await db.query<{ name: string }>("select name from public.profiles")).rows[0].name).toBe("Alice updated");
  });
  it("rolls back the whole save when profile validation fails", async () => {
    await asUser(A);
    const payload = { favorites: [], routes: [], draft: null, budgets: [], profile: { name: "Bad", homeRegion: "invalid" } };
    await expect(db.query("select public.save_travel_data($1,1)", [payload])).rejects.toThrow();
    expect((await db.query<{ version: number }>("select version from public.travel_data")).rows[0].version).toBe(1);
    await expect(db.query("select public.save_travel_data($1,1)", [{ ...payload, favorites: "not-array" }])).rejects.toThrow("INVALID_PAYLOAD");
  });
});
