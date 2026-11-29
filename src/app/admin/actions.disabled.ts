"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";

export async function signIn(form: FormData) {
  const client = await createAuthClient();
  if (!client) redirect("/admin/login?error=setup");
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  if (!email || !password || email.length > 254 || password.length > 1024) redirect("/admin/login?error=invalid");
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect("/admin/login?error=invalid");
  if (data.user.id !== process.env.ADMIN_USER_ID) {
    await client.auth.signOut({ scope: "local" });
    redirect("/admin/login?error=forbidden");
  }
  redirect("/admin/analytics");
}

export async function signOut() {
  const client = await createAuthClient();
  if (client) await client.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
