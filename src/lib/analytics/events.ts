import { projects } from "@/data/projects";

export const eventTypes = ["page_view", "section_view", "project_open", "resume_download", "contact_success"] as const;
export type EventType = (typeof eventTypes)[number];
export const sectionIds = ["home", "about", "skills", "experience", "projects", "contact"] as const;
export const trafficSources = ["direct", "search", "social", "referral", "internal"] as const;

const campaignPattern = /^[\p{L}\p{N} _.-]{1,100}$/u;
export function validateCampaign(value: unknown) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length <= 100 && campaignPattern.test(normalized) ? normalized : null;
}

export function classifyTraffic(source: unknown, referrer: unknown, currentOrigin?: string) {
  const validSource = validateCampaign(source);
  if (validSource) {
    const normalized = validSource.toLowerCase();
    if (normalized.includes("linkedin")) return "social";
    if (normalized.includes("github")) return "referral";
    if (normalized === "google" || normalized.includes("google.")) return "search";
    return "referral";
  }
  if (typeof referrer !== "string" || !referrer) return "direct";
  try {
    const url = new URL(referrer.startsWith("http") ? referrer : `https://${referrer}`);
    if (currentOrigin && url.origin === currentOrigin) return "internal";
    const host = url.hostname.toLowerCase();
    if (host.includes("linkedin.")) return "social";
    if (host.includes("github.")) return "referral";
    if (host.includes("google.")) return "search";
    return "referral";
  } catch { return "direct"; }
}

export function normalizeTrafficSource(value: unknown, utmSource: string | null) {
  if (utmSource) return classifyTraffic(utmSource, null);
  if (typeof value !== "string") return "direct";
  const normalized = value.trim().toLowerCase();
  if (trafficSources.includes(normalized as typeof trafficSources[number])) return normalized;
  if (normalized.includes("linkedin")) return "social";
  if (normalized.includes("github")) return "referral";
  if (normalized === "google" || normalized.includes("google.")) return "search";
  if (normalized === "direct") return "direct";
  if (!normalized) return "direct";
  return classifyTraffic(null, normalized);
}

const projectIds = new Set(projects.map((project) => project.id));
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateEvent(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const value = input as Record<string, unknown>;
  if (value.consent !== true || typeof value.type !== "string" || !eventTypes.includes(value.type as EventType)) return null;
  if (typeof value.visitorId !== "string" || !uuid.test(value.visitorId) || typeof value.sessionId !== "string" || !uuid.test(value.sessionId)) return null;
  const utmSource = validateCampaign(value.utmSource);
  const utmMedium = validateCampaign(value.utmMedium);
  const utmCampaign = validateCampaign(value.utmCampaign);
  const source = normalizeTrafficSource(value.source, utmSource);
  const projectId = value.type === "project_open" && typeof value.projectId === "string" && projectIds.has(value.projectId) ? value.projectId : null;
  const sectionId = value.type === "section_view" && typeof value.sectionId === "string" && sectionIds.includes(value.sectionId as typeof sectionIds[number]) ? value.sectionId : null;
  if (value.type === "project_open" && !projectId || value.type === "section_view" && !sectionId) return null;
  if (value.type !== "project_open" && value.projectId != null || value.type !== "section_view" && value.sectionId != null) return null;
  return { type: value.type as EventType, visitorId: value.visitorId, sessionId: value.sessionId, source, utmSource, utmMedium, utmCampaign, projectId, sectionId };
}

export function dedupeKey(event: NonNullable<ReturnType<typeof validateEvent>>, now = Date.now()) {
  if (event.type === "page_view") return `page:${event.sessionId}`;
  if (event.type === "section_view") return `section:${event.sessionId}:${event.sectionId}`;
  if (event.type === "project_open" || event.type === "resume_download") return `${event.type}:${event.sessionId}:${event.projectId || ""}`;
  return `${event.type}:${event.sessionId}:${event.projectId || ""}:${Math.floor(now / 5000)}`;
}
