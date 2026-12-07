-- TARANMOS Fiverr pipeline: briefs / buyer messages pasted into /dash/reach/ (Fiverr tab) and scored there.
-- Nothing here is pulled from Fiverr automatically: Fiverr has no seller API and forbids scraping.
-- Only admins in public.analytics_admins can read or write. Run once in Supabase → SQL Editor. Safe to run again.
create table if not exists public.fiverr_briefs (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  title         text not null check (char_length(title) <= 140),
  brief         text check (char_length(brief) <= 6000),
  budget_usd    numeric(10,2) check (budget_usd >= 0),
  deadline_days integer check (deadline_days >= 0),
  gig           text check (gig in ('whatsapp','checkout','dashboard','other')),
  score         integer check (score between 0 and 100),
  verdict       text check (verdict in ('must','could','skip')),
  offer_usd     numeric(10,2) check (offer_usd >= 0),
  status        text not null default 'new' check (status in ('new','offered','won','lost','skipped')),
  won_usd       numeric(10,2) check (won_usd >= 0),
  notes         text check (char_length(notes) <= 1000)
);
create index if not exists fiverr_briefs_created_idx on public.fiverr_briefs (created_at desc);
alter table public.fiverr_briefs enable row level security;

drop policy if exists "admins all fiverr_briefs" on public.fiverr_briefs;
create policy "admins all fiverr_briefs" on public.fiverr_briefs
  for all to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')))
  with check (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

revoke all on public.fiverr_briefs from anon, authenticated;
grant select, insert, update, delete on public.fiverr_briefs to authenticated;
