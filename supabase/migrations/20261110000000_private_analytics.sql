create table if not exists public.analytics_events (
  event_id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view', 'section_view', 'project_open', 'resume_download', 'contact_success')),
  occurred_at timestamptz not null default now(),
  anonymous_visitor_id uuid not null,
  session_id uuid not null,
  project_id text,
  section_id text,
  traffic_source text not null check (traffic_source in ('direct', 'search', 'social', 'referral', 'internal')),
  dedupe_key text not null unique,
  constraint analytics_event_context check (
    (event_type = 'project_open' and project_id is not null and section_id is null)
    or (event_type = 'section_view' and section_id is not null and project_id is null)
    or (event_type in ('page_view', 'resume_download', 'contact_success') and project_id is null and section_id is null)
  )
);

create index if not exists analytics_events_occurred_at_idx on public.analytics_events (occurred_at desc);
create index if not exists analytics_events_type_time_idx on public.analytics_events (event_type, occurred_at desc);
create index if not exists analytics_events_project_time_idx on public.analytics_events (project_id, occurred_at desc) where project_id is not null;

alter table public.analytics_events enable row level security;
revoke all on table public.analytics_events from public, anon, authenticated;
grant select, insert on table public.analytics_events to service_role;

create or replace function public.analytics_report(from_ts timestamptz, to_ts timestamptz)
returns jsonb
language plpgsql stable security invoker
set search_path = public
as $$
declare
  kpis jsonb;
  visits jsonb;
  top_projects jsonb;
  sources jsonb;
  sections jsonb;
begin
  if from_ts is null or to_ts is null or from_ts >= to_ts or to_ts > now() + interval '1 day' or to_ts - from_ts > interval '366 days' then
    raise exception 'Invalid analytics date range';
  end if;

  select jsonb_build_object(
    'pageViews', count(*) filter (where event_type = 'page_view'),
    'uniqueVisitors', count(distinct anonymous_visitor_id) filter (where event_type = 'page_view'),
    'sessions', count(distinct session_id) filter (where event_type = 'page_view'),
    'projectOpens', count(*) filter (where event_type = 'project_open'),
    'resumeDownloads', count(*) filter (where event_type = 'resume_download')
  ) into kpis
  from public.analytics_events where occurred_at >= from_ts and occurred_at < to_ts;

  select coalesce(jsonb_agg(jsonb_build_object('date', day::date, 'count', coalesce(total, 0)) order by day), '[]'::jsonb) into visits
  from generate_series(date_trunc('day', from_ts), date_trunc('day', to_ts - interval '1 microsecond'), interval '1 day') day
  left join (
    select date_trunc('day', occurred_at) as event_day, count(*) as total
    from public.analytics_events
    where occurred_at >= from_ts and occurred_at < to_ts and event_type = 'page_view'
    group by 1
  ) daily on daily.event_day = day;

  select coalesce(jsonb_agg(jsonb_build_object('id', project_id, 'count', total) order by total desc, project_id), '[]'::jsonb) into top_projects
  from (
    select project_id, count(*) as total from public.analytics_events
    where occurred_at >= from_ts and occurred_at < to_ts and event_type = 'project_open'
    group by project_id order by total desc, project_id limit 10
  ) ranked;

  select coalesce(jsonb_agg(jsonb_build_object('source', traffic_source, 'count', total) order by total desc, traffic_source), '[]'::jsonb) into sources
  from (
    select traffic_source, count(*) as total from public.analytics_events
    where occurred_at >= from_ts and occurred_at < to_ts and event_type = 'page_view'
    group by traffic_source
  ) ranked;

  select coalesce(jsonb_agg(jsonb_build_object('id', section_id, 'views', total, 'visitors', visitors) order by total desc, section_id), '[]'::jsonb) into sections
  from (
    select section_id, count(*) as total, count(distinct anonymous_visitor_id) as visitors
    from public.analytics_events
    where occurred_at >= from_ts and occurred_at < to_ts and event_type = 'section_view'
    group by section_id
  ) ranked;

  return jsonb_build_object('kpis', kpis, 'visits', visits, 'projects', top_projects, 'sources', sources, 'sections', sections);
end;
$$;

revoke all on function public.analytics_report(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.analytics_report(timestamptz, timestamptz) to service_role;
