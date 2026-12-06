-- TARANMOS website analytics: anonymous, cookie-less events. No names, phone numbers, emails or IPs are stored.
create table if not exists public.site_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  event       text not null check (event in ('pageview','whatsapp_click','form_submit')),
  path        text not null check (char_length(path) <= 200),
  label       text check (char_length(label) <= 80),          -- which button / section
  referrer    text check (char_length(referrer) <= 120),      -- host only, e.g. instagram.com
  ref         text check (char_length(ref) <= 60),            -- ?ref= tag, e.g. coldemail
  device      text check (device in ('mobile','tablet','desktop')),
  tz          text check (char_length(tz) <= 60),             -- browser time zone, used for rough country
  lang        text check (char_length(lang) <= 20),
  session_id  uuid                                            -- random per browser tab session, not a person
);
create index if not exists site_events_created_at_idx on public.site_events (created_at desc);

-- Who may read the dashboard (rows added by hand, by email)
create table if not exists public.analytics_admins (
  email text primary key
);

alter table public.site_events enable row level security;
alter table public.analytics_admins enable row level security;

-- Anyone visiting the site may INSERT an event, nothing else.
drop policy if exists "anon can insert events" on public.site_events;
create policy "anon can insert events" on public.site_events
  for insert to anon, authenticated with check (created_at > now() - interval '1 minute');

-- Only listed admins may READ events.
drop policy if exists "admins can read events" on public.site_events;
create policy "admins can read events" on public.site_events
  for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

drop policy if exists "admins see own admin row" on public.analytics_admins;
create policy "admins see own admin row" on public.analytics_admins
  for select to authenticated using (email = (auth.jwt() ->> 'email'));

-- Explicit grants (Supabase no longer exposes new tables by default)
revoke all on public.site_events from anon, authenticated;
revoke all on public.analytics_admins from anon, authenticated;
grant insert (event, path, label, referrer, ref, device, tz, lang, session_id) on public.site_events to anon, authenticated;
grant select on public.site_events to authenticated;
grant select on public.analytics_admins to authenticated;
