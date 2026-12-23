// @vitest-environment node
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const db = new PGlite();
const alice = "10000000-0000-4000-8000-000000000001";
const bob = "10000000-0000-4000-8000-000000000002";
const step = "basic-programming-knowledge-required-for-dsa";
const topic = "language-syntax-and-input-output";
const args = ["dsa", step, topic, "practice"];
let seed: string;

async function login(id: string, role = "authenticated") {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.exec(role === "anon" ? "set role anon" : "set role authenticated");
}
async function save(completed: boolean | null, notes: string | null) {
  const result = await db.query<{
    value: { completed: number; total: number; entries: unknown[] };
  }>("select public.twc_save_question($1,$2,$3,$4,$5,$6) as value", [
    ...args,
    completed,
    notes,
  ]);
  return result.rows[0].value;
}
async function snapshot() {
  return (
    await db.query<{
      value: { completed: number; total: number; entries: unknown[] };
    }>("select public.twc_progress_snapshot('dsa') as value")
  ).rows[0].value;
}
beforeAll(async () => {
  await db.exec(`
    create role authenticated nologin;
    create role anon nologin;
    create schema auth;
    create function public.rls_auto_enable() returns void language plpgsql security definer as
      $$ begin return; end; $$;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${alice}'), ('${bob}');
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to authenticated, anon;
  `);
  await db.exec(
    await readFile(
      new URL(
        "../../supabase/migrations/202612230001_free_accounts.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  seed = await readFile(
    new URL("../../supabase/seed.sql", import.meta.url),
    "utf8",
  );
  await db.exec(seed);
}, 30000);
beforeEach(async () => {
  await db.exec(
    "reset role; truncate public.twc_question_states; update public.twc_catalog_questions set is_active = true",
  );
  await login(alice);
});
afterAll(async () => {
  await db.close();
});

describe("Supabase private learning state", () => {
  it("matches all 500 published DSA questions and returns a fresh empty account", async () => {
    expect(await snapshot()).toMatchObject({
      total: 500,
      completed: 0,
      entries: [],
    });
  });
  it("saves completion and notes independently and keeps full notes out of snapshots", async () => {
    expect(await save(null, "my private explanation")).toMatchObject({
      completed: 0,
    });
    expect(await save(true, null)).toMatchObject({ completed: 1 });
    const result = await snapshot();
    expect(JSON.stringify(result)).not.toContain("my private explanation");
    expect(result.entries).toEqual([
      expect.objectContaining({ completed: true, has_notes: true }),
    ]);
    expect(
      (
        await db.query<{ value: { notes: string } }>(
          "select public.twc_question_notes($1,$2,$3,$4) as value",
          args,
        )
      ).rows[0].value.notes,
    ).toBe("my private explanation");
    await save(null, "");
    expect((await snapshot()).entries).toEqual([
      expect.objectContaining({ completed: true, has_notes: false }),
    ]);
  });
  it("marks exactly one topic and preserves an existing private note", async () => {
    await save(null, "keep this note");
    const result = await db.query<{ value: { completed: number } }>(
      "select public.twc_complete_topic($1,$2,$3,true) as value",
      args.slice(0, 3),
    );
    expect(result.rows[0].value.completed).toBe(5);
    await db.query(
      "select public.twc_complete_topic($1,$2,$3,false)",
      args.slice(0, 3),
    );
    expect((await snapshot()).completed).toBe(0);
    expect(
      (
        await db.query<{ notes: string }>(
          "select notes from public.twc_question_states where item_key='practice'",
        )
      ).rows[0].notes,
    ).toBe("keep this note");
  });
  it("prevents another user from reading, overwriting, or forging the owner's rows", async () => {
    await save(true, "Alice only");
    await login(bob);
    expect((await snapshot()).entries).toEqual([]);
    expect(
      (await db.query("select * from public.twc_question_states")).rows,
    ).toEqual([]);
    expect(
      (
        await db.query(
          "update public.twc_question_states set notes='overwritten' returning *",
        )
      ).rows,
    ).toEqual([]);
    await expect(
      db.query(
        "insert into public.twc_question_states(user_id,sheet_slug,step_key,topic_key,item_key,notes) values ($1,$2,$3,$4,$5,'forged')",
        [alice, ...args],
      ),
    ).rejects.toMatchObject({ code: "42501" });
    await save(false, "Bob only");
    await login(alice);
    expect((await snapshot()).completed).toBe(1);
    expect(
      (
        await db.query<{ notes: string }>(
          "select notes from public.twc_question_states",
        )
      ).rows,
    ).toEqual([{ notes: "Alice only" }]);
  });
  it("denies anonymous access to both tables and every application function", async () => {
    await login("", "anon");
    await expect(
      db.query("select public.rls_auto_enable()"),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(
      db.query("select * from public.twc_question_states"),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(
      db.query("select * from public.twc_catalog_questions"),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(snapshot()).rejects.toMatchObject({ code: "42501" });
    await expect(save(true, null)).rejects.toMatchObject({ code: "42501" });
    await expect(
      db.query(
        "select public.twc_complete_topic($1,$2,$3,true)",
        args.slice(0, 3),
      ),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(
      db.query("select public.twc_question_notes($1,$2,$3,$4)", args),
    ).rejects.toMatchObject({ code: "42501" });
  });
  it("requires an actual user claim even for the authenticated role", async () => {
    await login("");
    await expect(save(true, null)).rejects.toMatchObject({ code: "PT401" });
    expect(
      (await db.query("select * from public.twc_question_states")).rows,
    ).toEqual([]);
  });
  it("rejects unknown keys and empty updates", async () => {
    await expect(
      db.query(
        "select public.twc_save_question('dsa','missing','missing','missing',true,null)",
      ),
    ).rejects.toMatchObject({ code: "PT404" });
    await expect(
      db.query(
        "select public.twc_complete_topic('dsa','missing','missing',true)",
      ),
    ).rejects.toMatchObject({ code: "PT404" });
    await expect(save(null, null)).rejects.toMatchObject({ code: "PT422" });
    await expect(
      db.query(
        "select public.twc_complete_topic($1,$2,$3,null)",
        args.slice(0, 3),
      ),
    ).rejects.toMatchObject({ code: "PT422" });
  });
  it("enforces the 10,000 character note limit in RPC and direct table access", async () => {
    await save(null, "x".repeat(10000));
    await expect(save(null, "x".repeat(10001))).rejects.toMatchObject({
      code: "PT422",
    });
    await expect(
      db.query("update public.twc_question_states set notes=$1", [
        "x".repeat(10001),
      ]),
    ).rejects.toMatchObject({ code: "23514" });
  });
  it("keeps retired questions out of progress and blocks direct writes to them", async () => {
    await save(true, "Retained historical note");
    await db.exec("reset role");
    await db.query(
      "update public.twc_catalog_questions set is_active=false where sheet_slug=$1 and step_key=$2 and topic_key=$3 and item_key=$4",
      args,
    );
    await login(alice);
    expect(await snapshot()).toMatchObject({
      total: 499,
      completed: 0,
      entries: [],
    });
    await expect(save(true, null)).rejects.toMatchObject({ code: "PT404" });
    await expect(
      db.query("update public.twc_question_states set completed=false"),
    ).rejects.toMatchObject({ code: "42501" });
    expect(
      (
        await db.query<{ notes: string }>(
          "select notes from public.twc_question_states",
        )
      ).rows[0].notes,
    ).toBe("Retained historical note");
  });
  it("refreshes the public catalog without deleting private records", async () => {
    await save(true, "Keep saved progress");
    await db.exec("reset role");
    await db.exec(seed);
    await login(alice);
    expect(await snapshot()).toMatchObject({ total: 500, completed: 1 });
  });
  it("keeps completions and private notes independent across all six sheets", async () => {
    const { rows } = await db.query<{
      sheet_slug: string;
      step_key: string;
      topic_key: string;
      item_key: string;
    }>(`select distinct on (sheet_slug) sheet_slug, step_key, topic_key, item_key
        from public.twc_catalog_questions where is_active
        order by sheet_slug, step_key, topic_key, item_key`);
    expect(rows.map((row) => row.sheet_slug)).toEqual([
      "cn",
      "dbms",
      "dsa",
      "oops",
      "os",
      "system-design",
    ]);
    for (const row of rows) {
      const parameters = [
        row.sheet_slug,
        row.step_key,
        row.topic_key,
        row.item_key,
      ];
      await db.query("select public.twc_save_question($1,$2,$3,$4,true,$5)", [
        ...parameters,
        `Private note for ${row.sheet_slug}`,
      ]);
    }
    for (const row of rows) {
      const parameters = [
        row.sheet_slug,
        row.step_key,
        row.topic_key,
        row.item_key,
      ];
      const progress = await db.query<{
        value: { total: number; completed: number; entries: unknown[] };
      }>("select public.twc_progress_snapshot($1) as value", [row.sheet_slug]);
      expect(progress.rows[0].value).toMatchObject({
        total: row.sheet_slug === "dsa" ? 500 : 90,
        completed: 1,
      });
      expect(progress.rows[0].value.entries).toHaveLength(1);
      const notes = await db.query<{ value: { notes: string } }>(
        "select public.twc_question_notes($1,$2,$3,$4) as value",
        parameters,
      );
      expect(notes.rows[0].value.notes).toBe(
        `Private note for ${row.sheet_slug}`,
      );
    }
    await login(bob);
    for (const row of rows) {
      const { rows: progress } = await db.query<{
        value: { completed: number; entries: unknown[] };
      }>("select public.twc_progress_snapshot($1) as value", [row.sheet_slug]);
      expect(progress[0].value).toMatchObject({ completed: 0, entries: [] });
    }
  });
});
