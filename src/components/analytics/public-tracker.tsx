"use client";

import { useEffect, useState } from "react";
import { classifyTraffic, sectionIds, validateCampaign, type EventType } from "@/lib/analytics/events";
import { getSupabaseBrowserClient, getSupabasePublishableKey } from "@/lib/supabase/client";

type Consent = "checking" | "unset" | "granted" | "denied";
const consentKey = "portfolio-analytics-consent";

function attribution() {
  const storedKey = "portfolio-session-attribution";
  const stored = sessionStorage.getItem(storedKey);
  if (stored) {
    try { return JSON.parse(stored) as { source: string; utmSource: string | null; utmMedium: string | null; utmCampaign: string | null }; } catch { sessionStorage.removeItem(storedKey); }
  }
  const params = new URLSearchParams(location.search);
  const utmSource = validateCampaign(params.get("utm_source"));
  const utmMedium = validateCampaign(params.get("utm_medium"));
  const utmCampaign = validateCampaign(params.get("utm_campaign"));
  const result = { source: classifyTraffic(utmSource, document.referrer), utmSource, utmMedium, utmCampaign };
  sessionStorage.setItem(storedKey, JSON.stringify(result));
  return result;
}

function identifiers() {
  let visitorId = localStorage.getItem("portfolio-visitor-id");
  let sessionId = sessionStorage.getItem("portfolio-session-id");
  if (!visitorId) { visitorId = crypto.randomUUID(); localStorage.setItem("portfolio-visitor-id", visitorId); }
  if (!sessionId) { sessionId = crypto.randomUUID(); sessionStorage.setItem("portfolio-session-id", sessionId); }
  return { visitorId, sessionId };
}

export function PublicTracker() {
  const [consent, setConsent] = useState<Consent>("checking");
  useEffect(() => {
    try {
      const privacy = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || navigator.doNotTrack === "1";
      const stored = localStorage.getItem(consentKey);
      queueMicrotask(() => setConsent(privacy ? "denied" : stored === "granted" || stored === "denied" ? stored : "unset"));
    } catch { queueMicrotask(() => setConsent("denied")); }
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    let ids: ReturnType<typeof identifiers>;
    let campaign: ReturnType<typeof attribution>;
    try { ids = identifiers(); campaign = attribution(); } catch { return; }
    let trackingFailed = false;
    const send = (type: EventType, context: { projectId?: string; sectionId?: string } = {}) => {
      if (trackingFailed) return;
      void (async () => {
        const client = getSupabaseBrowserClient();
        if (!client) { trackingFailed = true; return; }
        const { data: { session } } = await client.auth.getSession();
        const { error } = await client.functions.invoke("analytics-event", {
          body: { type, ...ids, ...campaign, consent: true, ...context },
          headers: { Authorization: `Bearer ${session?.access_token || getSupabasePublishableKey()}` },
        });
        if (error) trackingFailed = true;
      })().catch(() => { trackingFailed = true; });
    };
    if (!sessionStorage.getItem("portfolio-page-view-sent")) {
      sessionStorage.setItem("portfolio-page-view-sent", "1");
      send("page_view");
    }
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        const key = `portfolio-section-${id}`;
        if (sessionStorage.getItem(key)) continue;
        sessionStorage.setItem(key, "1");
        send("section_view", { sectionId: id });
      }
    }, { threshold: .35 });
    sectionIds.forEach((id) => { const section = document.getElementById(id); if (section) observer.observe(section); });
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const project = target.closest<HTMLElement>(".project-details")?.closest<HTMLElement>("[data-project-id]");
      if (project?.dataset.projectId) send("project_open", { projectId: project.dataset.projectId });
      if (target.closest("a[data-analytics-resume]")) send("resume_download");
    };
    const onContact = () => send("contact_success");
    document.addEventListener("click", onClick);
    window.addEventListener("portfolio:contact-success", onContact);
    return () => { observer.disconnect(); document.removeEventListener("click", onClick); window.removeEventListener("portfolio:contact-success", onContact); };
  }, [consent]);

  if (consent === "checking") return null;
  if (consent === "denied" && ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || navigator.doNotTrack === "1")) return null;
  const decide = (value: "granted" | "denied") => {
    try {
      localStorage.setItem(consentKey, value);
      if (value === "denied") { localStorage.removeItem("portfolio-visitor-id"); sessionStorage.removeItem("portfolio-session-id"); }
    } catch { if (value === "granted") return; }
    setConsent(value);
  };
  return consent === "unset" ? <div className="analytics-consent" role="region" aria-label="Analytics preference"><p>Allow anonymous portfolio analytics? No IP addresses or personal details are stored.</p><div><button type="button" onClick={() => decide("granted")}>Allow</button><button type="button" onClick={() => decide("denied")}>Decline</button></div></div> : <button className="analytics-preference" type="button" onClick={() => { try { localStorage.removeItem(consentKey); setConsent("unset"); } catch { setConsent("denied"); } }}>Analytics: {consent === "granted" ? "on" : "off"}</button>;
}
