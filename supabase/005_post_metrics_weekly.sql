-- TARANMOS post numbers per channel per week, written by the Buffer sync Worker (workers/buffer-sync).
-- These are POST numbers from Buffer (people who saw your posts), not account totals.
-- The Worker writes with the service-role key; admins in public.analytics_admins can read.
-- Run once in Supabase → SQL Editor. Safe to run again.
create table if not exists public.post_metrics_weekly (
  week_start      date not null check (extract(isodow from week_start) = 1),
  channel         text not null check (channel in ('instagram','linkedin','threads','x','facebook','tiktok')),
  posts           integer,
  reach           integer,
  views           integer,
  impressions     integer,
  reactions       integer,
  comments        integer,
  shares          integer,
  saves           integer,
  follows         integer,
  engagement_rate numeric(6,2),
  metrics_updated_at timestamptz,
  synced_at       timestamptz not null default now(),
  primary key (week_start, channel)
);
alter table public.post_metrics_weekly enable row level security;

drop policy if exists "admins read post_metrics_weekly" on public.post_metrics_weekly;
create policy "admins read post_metrics_weekly" on public.post_metrics_weekly
  for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

revoke all on public.post_metrics_weekly from anon, authenticated;
grant select on public.post_metrics_weekly to authenticated;
