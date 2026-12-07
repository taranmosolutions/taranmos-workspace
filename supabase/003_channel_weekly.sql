-- TARANMOS channel numbers: one row per channel per week (week_start = Monday, IST).
-- Typed in by hand on /dash/reach/ every Monday, or written later by an automatic pull
-- (Instagram and Threads can be pulled for free from Meta's API; see README).
-- Only admins listed in public.analytics_admins (from 001_site_events.sql) can read or write it.
-- Run once in Supabase → SQL Editor. Safe to run again.
-- (week_start and channel are in the update grant only because the page saves with an upsert.)
create table if not exists public.channel_weekly (
  id              bigint generated always as identity primary key,
  week_start      date not null check (extract(isodow from week_start) = 1),   -- always a Monday
  channel         text not null check (channel in ('instagram','linkedin','fiverr','threads','x','whatsapp')),
  followers       integer check (followers >= 0),        -- followers at the end of the week
  reach           integer check (reach >= 0),            -- unique accounts reached in the week
  views           integer check (views >= 0),            -- views / impressions in the week
  visits          integer check (visits >= 0),           -- profile visits, page visitors, or Fiverr gig clicks
  enquiries       integer check (enquiries >= 0),        -- real prospects who messaged (DMs, Fiverr buyer messages, new WhatsApp chats)
  notes           text check (char_length(notes) <= 300),
  source          text not null default 'manual' check (source in ('manual','api')),
  updated_at      timestamptz not null default now(),
  unique (week_start, channel)
);
create index if not exists channel_weekly_week_idx on public.channel_weekly (week_start desc);

alter table public.channel_weekly enable row level security;

drop policy if exists "admins read channel_weekly" on public.channel_weekly;
create policy "admins read channel_weekly" on public.channel_weekly
  for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

drop policy if exists "admins insert channel_weekly" on public.channel_weekly;
create policy "admins insert channel_weekly" on public.channel_weekly
  for insert to authenticated
  with check (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

drop policy if exists "admins update channel_weekly" on public.channel_weekly;
create policy "admins update channel_weekly" on public.channel_weekly
  for update to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')))
  with check (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

revoke all on public.channel_weekly from anon, authenticated;
grant select on public.channel_weekly to authenticated;
grant insert (week_start, channel, followers, reach, views, visits, enquiries, notes, source, updated_at) on public.channel_weekly to authenticated;
grant update (week_start, channel, followers, reach, views, visits, enquiries, notes, source, updated_at) on public.channel_weekly to authenticated;
