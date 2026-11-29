import { NextResponse, type NextRequest } from "next/server";
import { adminAccess } from "@/lib/supabase/server";
import { createSecretClient } from "@/lib/supabase/secret";
import { parseDateRange } from "@/lib/analytics/date-range";

const privateHeaders = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const access = await adminAccess();
  if (access.status === "unauthenticated") return NextResponse.json({ error: "Authentication required" }, { status: 401, headers: privateHeaders });
  if (access.status === "forbidden") return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: privateHeaders });
  if (access.status === "setup") return NextResponse.json({ error: "Analytics is not configured" }, { status: 503, headers: privateHeaders });
  const range = parseDateRange(request.nextUrl.searchParams);
  if (!range) return NextResponse.json({ error: "Invalid date range" }, { status: 400, headers: privateHeaders });
  const client = createSecretClient();
  if (!client) return NextResponse.json({ error: "Analytics is not configured" }, { status: 503, headers: privateHeaders });
  const { data, error } = await client.rpc("analytics_report", { from_ts: range.from, to_ts: range.to });
  if (error) return NextResponse.json({ error: "Unable to load analytics. Check that the migration is applied." }, { status: 503, headers: privateHeaders });
  return NextResponse.json({ range, report: data }, { headers: privateHeaders });
}
