import { NextResponse, type NextRequest } from "next/server";
import { adminAccess } from "@/lib/supabase/server";
import { createSecretClient, missingAnalyticsConfig } from "@/lib/supabase/secret";
import { dedupeKey, validateEvent } from "@/lib/analytics/events";

const windows = new Map<string, { count: number; until: number }>();
function throttled(key: string) {
  const now = Date.now();
  if (windows.size > 5000) for (const [id, value] of windows) if (value.until < now) windows.delete(id);
  const current = windows.get(key);
  if (!current || current.until < now) { windows.set(key, { count: 1, until: now + 60_000 }); return false; }
  current.count += 1;
  return current.count > 30;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || origin !== request.nextUrl.origin || fetchSite === "cross-site") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "JSON required" }, { status: 415 });
  if (Number(request.headers.get("content-length") || 0) > 1024) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  const client = createSecretClient();
  if (!client) {
    console.error("[analytics:event] configuration_missing", { keys: missingAnalyticsConfig() });
    return NextResponse.json({ error: "Analytics unavailable" }, { status: 503 });
  }
  const raw = await request.text();
  if (raw.length > 1024) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const event = validateEvent(input);
  if (!event) return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  if (throttled(`${event.visitorId}:${event.sessionId}`)) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  if (request.cookies.getAll().some(({ name }) => name.startsWith("sb-") && name.includes("-auth-token"))) return new Response(null, { status: 204 });
  const access = await adminAccess();
  if (access.status === "authorized") return new Response(null, { status: 204 });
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
    const responseStatus = (error as unknown as { status?: number }).status;
    console.error("[analytics:event] insert_failed", {
      code: error.code || "none",
      status: responseStatus || "none",
      name: error.name || "SupabaseError",
      message: (error.message || "Unknown database error").replace(/https?:\/\/\S+/gi, "[url]").replace(/[\r\n\t]/g, " ").slice(0, 160),
    });
    return NextResponse.json({ error: "Analytics unavailable" }, { status: 503 });
  }
  return new Response(null, { status: 202 });
}
