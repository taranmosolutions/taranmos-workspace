-- Time spent on the factory demo (taranmos.com/factory/?k=code), one code per company we emailed.
-- Visitors can only call demo_ping(); they can't read anything. Admins in analytics_admins can read.
-- Company names and codes are NOT in this repo (it is public): add them in the SQL Editor.
-- Run once in Supabase → SQL Editor. Safe to run again.
create table if not exists public.demo_links (
  code       text primary key check (code ~ '^[a-z0-9]{8}$'),
  lead_id    text check (char_length(lead_id) <= 20),
  company    text not null check (char_length(company) <= 120),
  created_at timestamptz not null default now()
);
create table if not exists public.demo_visits (
  session_id uuid primary key,                       -- random per browser tab
  code       text not null references public.demo_links(code) on delete cascade,
  first_seen timestamptz not null default now(),
  last_seen  timestamptz not null default now(),
  seconds    integer not null default 0,             -- in front, and touched in the last 30 seconds
  taps       integer not null default 0,
  step       smallint not null default 0 check (step between 0 and 7),
  device     text check (device in ('mobile','tablet','desktop'))
);
create index if not exists demo_visits_code_idx on public.demo_visits (code, last_seen desc);

alter table public.demo_links enable row level security;
alter table public.demo_visits enable row level security;
revoke all on public.demo_links, public.demo_visits from anon, authenticated;
grant select on public.demo_links, public.demo_visits to authenticated;

drop policy if exists "admins read demo_links" on public.demo_links;
create policy "admins read demo_links" on public.demo_links for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));
drop policy if exists "admins read demo_visits" on public.demo_visits;
create policy "admins read demo_visits" on public.demo_visits for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

-- The only way in. Unknown codes are ignored, numbers only go up, and time can't exceed the clock.
create or replace function public.demo_ping(p_code text, p_session uuid, p_seconds int, p_taps int, p_step int, p_device text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_session is null or not exists (select 1 from public.demo_links l where l.code = p_code) then return; end if;
  if not exists (select 1 from public.demo_visits v where v.session_id = p_session)
     and (select count(*) from public.demo_visits v where v.code = p_code) >= 200 then return; end if;
  insert into public.demo_visits as v (session_id, code, taps, step, device)
  values (p_session, p_code, least(greatest(coalesce(p_taps,0),0),5000), least(greatest(coalesce(p_step,0),0),7),
          case when p_device in ('mobile','tablet','desktop') then p_device end)
  on conflict (session_id) do update set
    last_seen = now(),
    seconds = greatest(v.seconds, least(coalesce(p_seconds,0), extract(epoch from now() - v.first_seen)::int + 5)),
    taps    = greatest(v.taps, excluded.taps),
    step    = greatest(v.step, excluded.step)
  where v.code = p_code;
end $$;
revoke all on function public.demo_ping(text, uuid, int, int, int, text) from public;
grant execute on function public.demo_ping(text, uuid, int, int, int, text) to anon, authenticated;
