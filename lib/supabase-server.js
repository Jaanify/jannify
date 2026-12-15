import { createClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase admin client (secret / service role key).
 *
 * SECURITY:
 *  - Only ever imported by server modules (API routes, server actions, scripts).
 *  - SUPABASE_SERVICE_ROLE_KEY (classic) OR SUPABASE_SECRET_KEY (newer key)
 *    are supported. They bypass Row Level Security, so they must never be
 *    prefixed with NEXT_PUBLIC_ and must never be read in client components.
 *  - The publishable/anon key is deliberately NOT accepted here: it is not
 *    privileged and would silently bypass (not bypass, but limit) operations.
 */

let cachedClient = null;

export function getSupabaseStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET || "blog-images";
}

/**
 * Resolve the server-side secret key. Returns null when not configured.
 * Only reads process.env — never exposes to the browser.
 */
export function getSupabaseSecretKey() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  );
}

export function hasSupabaseServiceConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && getSupabaseSecretKey(),
  );
}

export function getSupabaseAdmin() {
  if (cachedClient) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = getSupabaseSecretKey();

  if (!url || !secretKey) {
    throw new Error(
      "Supabase admin client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and a server-only secret key (SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY) in the environment.",
    );
  }

  cachedClient = createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return cachedClient;
}
