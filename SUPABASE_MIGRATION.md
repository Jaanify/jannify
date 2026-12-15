# Supabase migration (Jaanify)

## Status
- App runtime database: **Supabase PostgreSQL** (`lib/data-service.js`, `lib/auth.js`
  sab Supabase par chalte hain). SQLite (`data/jaanify.db`) sirf backup/source
  hai — runtime import nahi hota (verify: `node scripts/check-runtime-sqlite.mjs`).
- Schema + storage bucket + grants + rate-limits table + sequence fixes already
  applied via `npx supabase db push --remote` (project `kvymzmywbxtpklcbhclh`).
- SQLite records migrated once (idempotent upsert); re-running `--apply` is safe.

## Re-apply schema / migrations (automated, CLI)
```bash
npx supabase link --project-ref kvymzmywbxtpklcbhclh
npx supabase db push --remote            # apply any new supabase/migrations/*.sql
```
Requires CLI login (done once) or `SUPABASE_ACCESS_TOKEN`.

## Migrate data (idempotent)
```bash
node scripts/migrate-to-supabase.mjs --dry-run   # validate counts (no writes)
node scripts/migrate-to-supabase.mjs --apply     # upsert all rows
npx supabase db push --remote                    # includes sequence fixes
node scripts/verify-supabase.mjs                 # counts + bucket check
```
`admin_sessions` are not migrated (users log in again). `reset-sequences` is
included as a migration (`…0500_…_fix_sequences.sql`, sets sequences > max id).

## Vercel
Env vars (server-side, **not** `NEXT_PUBLIC_` for secrets): `NEXT_PUBLIC_SUPABASE_URL`,
`SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`), optional
`SUPABASE_STORAGE_BUCKET`. No writable filesystem needed for data/images.
