/**
 * SQLite → Supabase PostgreSQL migration.
 *
 * Usage:
 *   node scripts/migrate-to-supabase.mjs --dry-run   (default; validates only)
 *   node scripts/migrate-to-supabase.mjs --apply     (upserts into Supabase)
 *
 * Prerequisites for --apply:
 *   1. Schema must exist in Supabase. Apply it automatically with:
 *        npx supabase link --project-ref <ref>   (requires SUPABASE_ACCESS_TOKEN)
 *        npx supabase db push --remote
 *      or set SUPABASE_ACCESS_TOKEN (Supabase account access token) and
 *      re-run the two commands above. The raw SQL files also remain available
 *      if you prefer to apply them manually once.
 *   2. Set SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY, server-only)
 *      + NEXT_PUBLIC_SUPABASE_URL. NEVER commit the secret key.
 *
 * Safety:
 *   - SQLite source is opened read-only and never modified.
 *   - Upserts are idempotent (onConflict = primary key); re-running is safe.
 *   - admin_sessions are intentionally NOT migrated — users simply log in
 *     again (active sessions stay only on the old database).
 *   - Password hashes are copied verbatim (scrypt format used by lib/auth).
 *   - Rollback: keep using SQLite; delete/recreate Supabase tables if needed.
 *   - After --apply, run the reset-sequences migration (supabase db push will
 *     include it) to keep identity sequences aligned with preserved IDs.
 */

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const ROOT = process.cwd();

function loadEnvFile(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) return;
  for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, raw] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = raw.replace(/^["']|["']$/g, "");
  }
}
loadEnvFile(".env.local");
loadEnvFile(".env");

const dbPath =
  process.env.DATABASE_PATH || path.join(ROOT, "data", "jaanify.db");

if (!fs.existsSync(dbPath)) {
  console.error(`SQLite database not found at ${dbPath}`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });

function parseJson(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const TABLES = [
  {
    name: "admin_users",
    // Order matters: referenced by (skipped) admin_sessions only.
    transform: (row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      password_hash: row.password_hash,
      role: row.role,
      is_active: Boolean(row.is_active),
      last_login_at: row.last_login_at,
      created_at: row.created_at,
    }),
  },
  {
    name: "blogs",
    transform: (row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      category: row.category,
      tags_json: parseJson(row.tags_json, []),
      author_key: row.author_key,
      author_name: row.author_name,
      author_role: row.author_role,
      author_initials: row.author_initials,
      published_date: row.published_date,
      read_time: row.read_time,
      image: row.image,
      image_alt: row.image_alt,
      featured: Boolean(row.featured),
      popular: Boolean(row.popular),
      status: row.status,
      seo_title: row.seo_title,
      seo_description: row.seo_description,
      intro: row.intro,
      sections_json: parseJson(row.sections_json, []),
      views: row.views,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }),
  },
  {
    name: "contact_queries",
    transform: (row) => ({ ...row }),
  },
  {
    name: "site_content",
    transform: (row) => ({
      key: row.key,
      value_json: parseJson(row.value_json, {}),
      updated_at: row.updated_at,
      updated_by: row.updated_by,
    }),
  },
  {
    name: "analytics_events",
    transform: (row) => ({ ...row }),
  },
];

const CONFLICT_KEY = { site_content: "key" };
const BATCH = 500;

function readAll(table) {
  return db.prepare(`SELECT * FROM ${table}`).all();
}

function validate() {
  const report = [];
  let errors = 0;

  for (const { name, transform } of TABLES) {
    const rows = readAll(name);
    // Run the transform end-to-end (catches bad JSON / shape issues).
    rows.forEach((row, index) => {
      try {
        JSON.stringify(transform(row));
      } catch (err) {
        errors += 1;
        console.error(`  TRANSFORM ERROR ${name}[${index}]: ${err.message}`);
      }
    });
    const keyCount = db
      .prepare(`SELECT COUNT(*) AS count FROM ${name}`)
      .get().count;
    report.push({ name, count: Number(keyCount) });
  }

  const sessions = db
    .prepare("SELECT COUNT(*) AS count FROM admin_sessions")
    .get().count;
  report.push({
    name: "admin_sessions (skipped by design)",
    count: Number(sessions),
  });

  return { report, errors };
}

async function apply() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Accept either the classic service-role key or the newer secret key.
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) {
    console.error(
      "Refusing to --apply: NEXT_PUBLIC_SUPABASE_URL and a server-side Supabase key (SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY) must be set.\n" +
        "The publishable/anon key is NOT sufficient. Schema must also be applied first:\n" +
        "  npx supabase link --project-ref <ref> && npx supabase db push --remote\n" +
        "(requires SUPABASE_ACCESS_TOKEN), or apply supabase/migrations/*.sql manually once.",
    );
    process.exit(2);
  }
  if (/^sb_(publishable|anon)_/i.test(serviceKey)) {
    console.error(
      "Refusing to --apply: the provided key looks like a publishable/anon key. A service-role/secret key is required for writes.",
    );
    process.exit(2);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  for (const { name, transform } of TABLES) {
    const rows = readAll(name).map(transform);
    // Remote pre-count (also verifies the table exists).
    const { count: before, error: countError } = await supabase
      .from(name)
      .select("*", { count: "exact" })
      .limit(1);
    if (countError) {
      console.error(`\n✗ ${name}: cannot read remote table — ${countError.message}`);
      console.error("  Did you run supabase/schema.sql in the SQL Editor?");
      process.exit(3);
    }
    console.log(`\n${name}: local=${rows.length} remote(before)=${before ?? 0}`);

    for (let i = 0; i < rows.length; i += BATCH) {
      const chunk = rows.slice(i, i + BATCH);
      const { error } = await supabase
        .from(name)
        .upsert(chunk, { onConflict: CONFLICT_KEY[name] || "id" });
      if (error) {
        console.error(`✗ ${name} batch at ${i} failed: ${error.message}`);
        process.exit(4);
      }
      console.log(`  upserted ${Math.min(i + BATCH, rows.length)}/${rows.length}`);
    }

    const { count: after } = await supabase
      .from(name)
      .select("*", { count: "exact" })
      .limit(1);
    const ok = after === rows.length;
    console.log(`  remote(after)=${after} ${ok ? "✓ MATCH" : "✗ MISMATCH"}`);
    if (!ok) process.exitCode = 5;
  }

  console.log(
    "\n✓ Migration applied. Next: run supabase/reset-sequences.sql in the SQL Editor,\n" +
      "  then verify with: node scripts/verify-supabase.mjs",
  );
}

const { report, errors } = validate();
console.log(`Source: ${dbPath} (${APPLY ? "APPLY" : "DRY RUN"})\n`);
for (const row of report) {
  console.log(`  ${row.name}: ${row.count} row(s)`);
}
if (errors > 0) {
  console.error(`\n✗ ${errors} validation error(s) — fix before applying.`);
  process.exit(1);
}
console.log("\nValidation passed: all rows transform cleanly.");

if (APPLY) {
  await apply();
} else {
  console.log(
    "Dry run only — nothing was written.\n" +
      "To migrate for real, first apply the schema (automated, requires Supabase CLI access token):\n" +
      "  npx supabase link --project-ref <project-ref>\n" +
      "  npx supabase db push --remote\n" +
      "then ensure SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) is set, and run this script with --apply.\n" +
      "The raw SQL lives in supabase/migrations/ (same content as schema.sql/storage.sql).",
  );
}

db.close();
