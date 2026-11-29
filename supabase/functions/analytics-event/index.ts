import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { configuredKey, verifySupabaseUser } from "../_shared/auth.ts";
import { corsHeaders as corsHeadersFor, corsPreflight, json, readJson, requestOriginAllowed } from "../_shared/http.ts";

const eventTypes = new Set(["page_view", "section_view", "project_open", "resume_download", "contact_success"]);
const sections = new Set(["home", "about", "skills", "experience", "projects", "contact"]);
const projects = new Set(["getdo", "taskgor", "attendance", "recruitment", "hdfc-network", "mcn-operations", "rpa-result-analysis", "food-grain", "dramaflex", "earrings-store", "portfolio"]);
const trafficSources = new Set(["direct", "search", "social", "referral", "internal"]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const campaignPattern = /^[\p{L}\p{N} _.-]{1,100}$/u;
const limits = new Map<string, { count: number; until: number }>();

function campaign(value: unknown) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length <= 100 && campaignPattern.test(normalized) ? normalized : null;
}

function category(utmSource: string | null, submitted: unknown) {
  const source = (utmSource || (typeof submitted === "string" ? submitted : "")).trim().toLowerCase();
  if (!source) return "direct";
  if (trafficSources.has(source)) return source;
  if (source.includes("linkedin") || ["instagram", "facebook", "x", "twitter"].includes(source)) return "social";
  if (source.includes("google") || source === "bing" || source === "duckduckgo" || source === "yahoo") return "search";
  if (source.includes("github")) return "referral";
  try {
    const host = new URL(source.startsWith("http") ? source : `https://${source}`).hostname.toLowerCase();
    if (host.includes("linkedin.") || host.includes("instagram.") || host.includes("facebook.")) return "social";
    if (host.includes("google.") || host.includes("bing.") || host.includes("duckduckgo.") || host.includes("yahoo.")) return "search";
  } catch { /* Non-host sources are referrals. */ }
  return "referral";
}

function validate(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const value = input as Record<string, unknown>;
  if (value.consent !== true || typeof value.type !== "string" || !eventTypes.has(value.type)) return null;
  if (typeof value.visitorId !== "string" || !uuid.test(value.visitorId) || typeof value.sessionId !== "string" || !uuid.test(value.sessionId)) return null;
  const utmSource = campaign(value.utmSource);
  const utmMedium = campaign(value.utmMedium);
  const utmCampaign = campaign(value.utmCampaign);
  const trafficSource = category(utmSource, value.source);
  const projectId = value.type === "project_open" && typeof value.projectId === "string" && projects.has(value.projectId) ? value.projectId : null;
  const sectionId = value.type === "section_view" && typeof value.sectionId === "string" && sections.has(value.sectionId) ? value.sectionId : null;
  if (value.type === "project_open" && !projectId || value.type === "section_view" && !sectionId) return null;
  if (value.type !== "project_open" && value.projectId != null || value.type !== "section_view" && value.sectionId != null) return null;
  return { type: value.type, visitorId: value.visitorId, sessionId: value.sessionId, source: trafficSource, utmSource, utmMedium, utmCampaign, projectId, sectionId };
}

function dedupeKey(event: NonNullable<ReturnType<typeof validate>>) {
  if (event.type === "page_view") return `page:${event.sessionId}`;
  if (event.type === "section_view") return `section:${event.sessionId}:${event.sectionId}`;
  if (event.type === "project_open" || event.type === "resume_download") return `${event.type}:${event.sessionId}:${event.projectId || ""}`;
  return `${event.type}:${event.sessionId}:${Math.floor(Date.now() / 5000)}`;
}

function rateLimited(key: string) {
  const now = Date.now();
  if (limits.size > 5000) for (const [id, value] of limits) if (value.until < now) limits.delete(id);
  const current = limits.get(key);
  if (!current || current.until < now) { limits.set(key, { count: 1, until: now + 60_000 }); return false; }
  current.count += 1;
  return current.count > 30;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return corsPreflight(request);
  if (!requestOriginAllowed(request)) return json(request, { error: "Forbidden" }, 403);
  if (request.method !== "POST") return json(request, { error: "POST required" }, 405);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json(request, { error: "JSON required" }, 415);
  const { value, status } = await readJson(request);
  if (status !== 200) return json(request, { error: status === 413 ? "Payload too large" : "Invalid JSON" }, status);
  const event = validate(value);
  if (!event) return json(request, { error: "Invalid event" }, 400);
  if (rateLimited(`${event.visitorId}:${event.sessionId}`)) return json(request, { error: "Rate limit exceeded" }, 429);

  const auth = await verifySupabaseUser(request);
  if (auth.missingConfig) return json(request, { error: "Authentication is not configured" }, 503);
  if (auth.invalid) return json(request, { error: "Invalid session" }, 401);
  if (auth.user) return new Response(null, { status: 204, headers: corsHeadersFor(request) || undefined });

  const url = Deno.env.get("SUPABASE_URL");
  const secret = configuredKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secret) return json(request, { error: "Analytics is not configured" }, 503);
  const client = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
  const { error } = await client.from("analytics_events").insert({
    event_type: event.type,
    anonymous_visitor_id: event.visitorId,
    session_id: event.sessionId,
    project_id: event.projectId,
    section_id: event.sectionId,
    traffic_source: event.source,
    utm_source: event.utmSource,
    utm_medium: event.utmMedium,
    utm_campaign: event.utmCampaign,
    dedupe_key: dedupeKey(event),
  });
  if (error && error.code !== "23505") {
    console.error("analytics-event insert failed", { code: error.code || "unknown" });
    return json(request, { error: "Analytics unavailable" }, 503);
  }
  return new Response(null, { status: 202, headers: corsHeadersFor(request) || undefined });
});
