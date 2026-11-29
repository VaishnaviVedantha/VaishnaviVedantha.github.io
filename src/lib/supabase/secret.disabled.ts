import "server-only";
import { createClient } from "@supabase/supabase-js";

export function missingAnalyticsConfig() {
  return [
    ["NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL],
    ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY],
    ["SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY],
    ["ADMIN_USER_ID", process.env.ADMIN_USER_ID],
  ].filter(([, value]) => !value?.trim()).map(([key]) => key);
}

export function analyticsConfigured() {
  return missingAnalyticsConfig().length === 0;
}

export function createSecretClient() {
  if (!analyticsConfigured()) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}
