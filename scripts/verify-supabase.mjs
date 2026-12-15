/**
 * Verify Supabase readiness: connectivity, tables, row counts, storage.
 *
 *   node scripts/verify-supabase.mjs
 *
 * Without SUPABASE_SERVICE_ROLE_KEY it probes with the publishable
 * (anon) key and only reports whether tables exist. With the service
 * role key it also checks counts + the storage bucket.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const bucket = process.env.SUPABASE_STORAGE_BUCKET || "blog-images";

if (!url) {
  console.error("NEXT_PUBLIC_SUPABASE_URL is not set.");
  process.exit(1);
}

const TABLES = [
  "admin_users",
  "admin_sessions",
  "blogs",
  "contact_queries",
  "site_content",
  "analytics_events",
];

const key = serviceKey || publishable;
console.log(
  `Mode: ${serviceKey ? "service role (full check)" : "publishable/anon (existence probe only)"}`,
);
if (!key) {
  console.error("No Supabase key found in environment.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let failures = 0;
for (const table of TABLES) {
  // NOTE: do not use head:true here — supabase-js swallows HEAD errors
  // (a missing table reports as success). Fetch one row instead.
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact" })
    .limit(1);
  if (error) {
    failures += 1;
    console.log(`✗ ${table}: ${error.message}`);
  } else {
    console.log(`✓ ${table}: ${serviceKey ? `${count} row(s)` : "exists"}`);
  }
}

if (serviceKey) {
  const { data, error } = await supabase.storage.listBuckets();
  if (error) {
    failures += 1;
    console.log(`✗ storage buckets: ${error.message}`);
  } else if ((data || []).some((b) => b.id === bucket)) {
    console.log(`✓ storage bucket "${bucket}" exists`);
  } else {
    failures += 1;
    console.log(
      `✗ storage bucket "${bucket}" missing — run supabase/storage.sql`,
    );
  }
} else {
  console.log(
    "ℹ Storage bucket check skipped (needs SUPABASE_SERVICE_ROLE_KEY).",
  );
}

process.exit(failures ? 1 : 0);
