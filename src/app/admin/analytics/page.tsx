"use client";

import { useCallback, useEffect, useState } from "react";
import { AnalyticsDashboard } from "@/components/analytics/dashboard";
import { appPath, getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AnalyticsPage() {
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const logout = useCallback(async () => {
    await getSupabaseBrowserClient()?.auth.signOut({ scope: "local" });
    window.location.assign(appPath("/admin/login/"));
  }, []);
  return <AnalyticsDashboard today={today} logout={logout} />;
}
