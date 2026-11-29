import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { configuredKey, verifySupabaseUser } from "../_shared/auth.ts";
import { corsPreflight, json, readJson, requestOriginAllowed } from "../_shared/http.ts";

const day = 86_400_000;
const privateHeaders = { "Cache-Control": "private, no-store" };

function parseDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value ? null : parsed;
}

function dateRange(input: Record<string, unknown>) {
  const preset = input.range || "7d";
  if (preset !== "today" && preset !== "7d" && preset !== "30d" && preset !== "custom") return null;
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (preset === "custom") {
    const from = parseDate(input.from);
    const end = parseDate(input.to);
    if (!from || !end) return null;
    const to = new Date(end.valueOf() + day);
    if (from >= to || to > new Date(today.valueOf() + day) || to.valueOf() - from.valueOf() > 366 * day) return null;
    return { preset, from: from.toISOString(), to: to.toISOString() };
  }
  const from = new Date(today.valueOf() - (preset === "30d" ? 29 : preset === "7d" ? 6 : 0) * day);
  return { preset, from: from.toISOString(), to: now.toISOString() };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return corsPreflight(request);
  if (!requestOriginAllowed(request)) return json(request, { error: "Forbidden" }, 403, privateHeaders);
  if (request.method !== "POST") return json(request, { error: "POST required" }, 405, privateHeaders);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json(request, { error: "JSON required" }, 415, privateHeaders);
  const { value, status } = await readJson(request, 4096);
  if (status !== 200 || !value || typeof value !== "object" || Array.isArray(value)) return json(request, { error: status === 413 ? "Payload too large" : "Invalid request" }, status === 413 ? 413 : 400, privateHeaders);

  const auth = await verifySupabaseUser(request);
  if (auth.missingConfig) return json(request, { error: "Authentication is not configured" }, 503, privateHeaders);
  if (!auth.user || auth.invalid) return json(request, { error: "Authentication required" }, 401, privateHeaders);
  const adminId = Deno.env.get("ADMIN_USER_ID");
  if (!adminId) return json(request, { error: "Analytics authorization is not configured" }, 503, privateHeaders);
  if (auth.user.id !== adminId) return json(request, { error: "Forbidden" }, 403, privateHeaders);
  const body = value as Record<string, unknown>;
  if (body.accessCheck === true) return json(request, { authorized: true }, 200, privateHeaders);

  const range = dateRange(body);
  if (!range) return json(request, { error: "Invalid date range" }, 400, privateHeaders);
  const url = Deno.env.get("SUPABASE_URL");
  const secret = configuredKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secret) return json(request, { error: "Analytics is not configured" }, 503, privateHeaders);
  const client = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
  const { data, error } = await client.rpc("analytics_report", { from_ts: range.from, to_ts: range.to });
  if (error) {
    console.error("analytics-report query failed", { code: error.code || "unknown" });
    return json(request, { error: "Unable to load analytics report." }, 503, privateHeaders);
  }
  return json(request, { range, report: data }, 200, privateHeaders);
});
