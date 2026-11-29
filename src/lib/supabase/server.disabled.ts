import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { classifyAdmin } from "@/lib/analytics/authorization";

export function authConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && process.env.ADMIN_USER_ID);
}

export async function createAuthClient() {
  if (!authConfigured()) return null;
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try { items.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* Server Components cannot write cookies; proxy refreshes them. */ }
      },
    },
  });
}

export async function adminAccess() {
  const client = await createAuthClient();
  if (!client) return { status: "setup" as const };
  const { data, error } = await client.auth.getUser();
  const status = classifyAdmin(true, error ? null : data.user?.id || null, process.env.ADMIN_USER_ID);
  if (status !== "authorized") return { status };
  return { status: "authorized" as const, user: data.user };
}
