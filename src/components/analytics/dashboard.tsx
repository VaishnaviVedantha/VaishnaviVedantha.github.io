"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, CalendarDays, ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { projects } from "@/data/projects";
import type { AnalyticsReport } from "@/lib/analytics/report";
import type { DatePreset } from "@/lib/analytics/date-range";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const filters: { id: DatePreset; label: string }[] = [
  { id: "today", label: "Today" }, { id: "7d", label: "7 Days" }, { id: "30d", label: "30 Days" }, { id: "custom", label: "Custom" },
];
const number = new Intl.NumberFormat("en-US");
const shortDate = (value: string) => new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const sourceLabels: Record<string, string> = { direct: "Direct", search: "Search", social: "Social", referral: "Referral", internal: "Internal" };

function VisitsChart({ points }: { points: AnalyticsReport["visits"] }) {
  const max = Math.max(1, ...points.map((point) => Number(point.count)));
  const coords = points.map((point, index) => `${30 + index * (640 / Math.max(1, points.length - 1))},${170 - Number(point.count) / max * 130}`).join(" ");
  return <div className="admin-chart-wrap"><svg className="admin-line-chart" viewBox="0 0 700 200" role="img" aria-label="Page views over time"><path d="M30 170 H670" className="admin-axis" /><polyline points={coords} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />{points.map((point, index) => <circle key={point.date} cx={30 + index * (640 / Math.max(1, points.length - 1))} cy={170 - Number(point.count) / max * 130} r="4" fill="var(--accent)"><title>{point.date}: {point.count} views</title></circle>)}</svg><div className="admin-chart-labels"><span>{points[0] ? shortDate(points[0].date) : ""}</span><span>{points.at(-1) ? shortDate(points.at(-1)!.date) : ""}</span></div></div>;
}

export function AnalyticsDashboard({ today, logout }: { today: string; logout: () => Promise<void> }) {
  const [preset, setPreset] = useState<DatePreset>("7d");
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const query = useMemo(() => {
    const params: { range: DatePreset; from?: string; to?: string } = { range: preset };
    if (preset === "custom") { params.from = from; params.to = to; }
    return params;
  }, [preset, from, to]);

  useEffect(() => { if (today) { setFrom(today); setTo(today); } }, [today]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setState("loading");
      try {
        const client = getSupabaseBrowserClient();
        if (!client) throw new Error("Supabase is not configured for this build.");
        const { data: { session } } = await client.auth.getSession();
        if (!session) throw new Error("Sign in to view private analytics.");
        const { data, error: functionError } = await client.functions.invoke("analytics-report", {
          body: query,
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (functionError) throw new Error(functionError.message || "Unable to load analytics.");
        const result = data as { report?: AnalyticsReport };
        if (!result.report) throw new Error("The analytics report was unavailable.");
        if (cancelled) return;
        setReport(result.report); setState("ready"); setError("");
      } catch (cause) {
        if (cancelled) return;
        setReport(null); setState("error"); setError(cause instanceof Error ? cause.message : "Unable to load analytics.");
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [query]);

  const kpis = report?.kpis;
  const cards = kpis ? [
    ["Page Views", kpis.pageViews], ["Unique Visitors", kpis.uniqueVisitors], ["Sessions", kpis.sessions], ["Project Opens", kpis.projectOpens], ["Resume Downloads", kpis.resumeDownloads],
  ] as const : [];
  const sourceTotal = report?.sources.reduce((sum, item) => sum + Number(item.count), 0) || 0;
  const projectMax = Math.max(1, ...(report?.projects.map((item) => Number(item.count)) || []));

  return <div className="admin-dashboard">
    <aside className="admin-sidebar"><div><span className="admin-kicker">&gt;_ Vaishnavi</span><h1>Analytics</h1><p>Private portfolio workspace</p></div><nav aria-label="Admin navigation"><Link className="is-active" href="/admin/analytics/"><BarChart3 size={17} /> Overview</Link><Link href="/" target="_blank" rel="noreferrer"><ExternalLink size={17} /> View portfolio</Link></nav><form onSubmit={(event) => { event.preventDefault(); void logout(); }}><button type="submit"><LogOut size={17} /> Sign out</button></form></aside>
    <main className="admin-main"><header className="admin-header"><div><p className="admin-kicker">analytics / overview</p><h2>Portfolio activity</h2><p>Anonymous, consented events · UTC dates</p></div><CalendarDays size={26} aria-hidden="true" /></header>
      <div className="admin-filters" aria-label="Date range">{filters.map((filter) => <button key={filter.id} type="button" aria-pressed={preset === filter.id} className={preset === filter.id ? "is-active" : ""} onClick={() => setPreset(filter.id)}>{filter.label}</button>)}</div>
      {preset === "custom" && <div className="admin-custom"><label>From<input type="date" value={from} max={today} onChange={(event) => setFrom(event.target.value)} /></label><label>To<input type="date" value={to} min={from} max={today} onChange={(event) => setTo(event.target.value)} /></label></div>}
      {state === "loading" && <div className="admin-feedback" role="status">Loading real analytics…</div>}
      {state === "error" && <div className="admin-feedback admin-error" role="alert">{error}</div>}
      {state === "ready" && report && <>
        <section className="admin-kpis" aria-label="Key metrics">{cards.map(([label, value]) => <article key={label} className="admin-card"><span>{label}</span><strong>{number.format(Number(value))}</strong></article>)}</section>
        {Number(kpis?.pageViews || 0) === 0 && <p className="admin-empty" role="status">No recorded page views in this date range.</p>}
        <div className="admin-panels"><section className="admin-panel admin-wide"><h3>Visits over time</h3>{report.visits.length ? <VisitsChart points={report.visits} /> : <p className="admin-empty">No visit data.</p>}</section><section className="admin-panel"><h3>Top projects</h3>{report.projects.length ? <div className="admin-bars">{report.projects.map((item) => <div key={item.id}><div><span>{projects.find((project) => project.id === item.id)?.name.split(" — ")[0] || item.id}</span><b>{number.format(Number(item.count))}</b></div><i style={{ width: `${Number(item.count) / projectMax * 100}%` }} /></div>)}</div> : <p className="admin-empty">No project opens yet.</p>}</section><section className="admin-panel"><h3>Traffic sources</h3><div className="admin-sources">{report.sources.map((item) => <div key={item.source}><span>{sourceLabels[item.source] || item.source}</span><strong>{number.format(Number(item.count))}</strong><small>{sourceTotal ? Math.round(Number(item.count) / sourceTotal * 100) : 0}%</small></div>)}</div></section><section className="admin-panel admin-wide"><h3>Section engagement</h3>{report.sections.length ? <div className="admin-table-wrap"><table><thead><tr><th>Section</th><th>Views</th><th>Visitors</th></tr></thead><tbody>{report.sections.map((item) => <tr key={item.id}><th scope="row">{item.id}</th><td>{number.format(Number(item.views))}</td><td>{number.format(Number(item.visitors))}</td></tr>)}</tbody></table></div> : <p className="admin-empty">No section views yet.</p>}</section></div>
      </>}
    </main>
  </div>;
}
