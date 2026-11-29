const defaultOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://127.0.0.1:3000",
];

export function corsHeaders(request: Request) {
  const origin = request.headers.get("origin");
  const configured = (Deno.env.get("SITE_ORIGINS") || "").split(",").map((item) => item.trim()).filter(Boolean);
  const allowed = new Set([...defaultOrigins, ...configured]);
  if (!origin || !allowed.has(origin)) return null;
  return new Headers({
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  });
}

export function json(request: Request, value: unknown, status = 200, extraHeaders?: HeadersInit) {
  const headers = corsHeaders(request) || new Headers();
  headers.set("Content-Type", "application/json; charset=utf-8");
  if (extraHeaders) new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));
  return new Response(JSON.stringify(value), { status, headers });
}

export function corsPreflight(request: Request) {
  const headers = corsHeaders(request);
  return headers ? new Response(null, { status: 204, headers }) : new Response("Origin not allowed", { status: 403 });
}

export function requestOriginAllowed(request: Request) {
  return corsHeaders(request) !== null && request.headers.get("sec-fetch-site") !== "cross-site";
}

export async function readJson(request: Request, maxBytes = 1024) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > maxBytes) return { value: null, status: 413 } as const;
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > maxBytes) return { value: null, status: 413 } as const;
  try { return { value: JSON.parse(raw) as unknown, status: 200 } as const; }
  catch { return { value: null, status: 400 } as const; }
}
