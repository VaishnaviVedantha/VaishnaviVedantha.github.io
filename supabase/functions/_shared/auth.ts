import { createClient, type User } from "npm:@supabase/supabase-js@2.118.0";

export type VerifiedUserResult = { user: User | null; invalid: boolean; missingConfig: boolean };

export function configuredKey(variable: string, legacyVariable: string) {
  const raw = Deno.env.get(variable);
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, string>;
      if (typeof keys.default === "string") return keys.default;
      const first = Object.values(keys).find((value) => typeof value === "string");
      if (first) return first;
    } catch { return raw; }
  }
  return Deno.env.get(legacyVariable) || "";
}

export async function verifySupabaseUser(request: Request): Promise<VerifiedUserResult> {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1] || "";
  const apiKey = request.headers.get("apikey") || "";
  const publishableKey = configuredKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
  const url = Deno.env.get("SUPABASE_URL") || "";
  if (!token || token === apiKey || token === publishableKey || token.split(".").length !== 3) {
    return { user: null, invalid: false, missingConfig: false };
  }
  if (!url || !publishableKey) return { user: null, invalid: false, missingConfig: true };
  const client = createClient(url, publishableKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
  const { data, error } = await client.auth.getUser(token);
  return { user: error ? null : data.user, invalid: Boolean(error || !data.user), missingConfig: false };
}
