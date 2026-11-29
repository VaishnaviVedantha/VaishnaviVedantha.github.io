export type AnalyticsReport = {
  kpis: { pageViews: number; uniqueVisitors: number; sessions: number; projectOpens: number; resumeDownloads: number };
  visits: { date: string; count: number }[];
  projects: { id: string; count: number }[];
  sources: { source: string; count: number }[];
  sections: { id: string; views: number; visitors: number }[];
};
