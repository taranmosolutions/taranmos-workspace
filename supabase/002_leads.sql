-- TARANMOS leads inbox: every query from contact@ email and the website form lands here.
-- Contains personal data (names, emails). Only listed admins can read or update it.
create table if not exists public.leads (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  source      text not null check (source in ('email','form')),
  to_address  text check (char_length(to_address) <= 120),     -- which @taranmos.com address it was sent to
  from_email  text check (char_length(from_email) <= 200),
  from_name   text check (char_length(from_name) <= 120),
  phone       text check (char_length(phone) <= 30),
  shop_link   text check (char_length(shop_link) <= 300),
  subject     text check (char_length(subject) <= 300),
  body        text check (char_length(body) <= 8000),
  status      text not null default 'new' check (status in ('new','replied','call','proposal','won','lost','spam')),
  notes       text check (char_length(notes) <= 2000),
  updated_at  timestamptz
);
create index if not exists leads_created_at_idx on public.leads (created_at desc);
alter table public.leads enable row level security;

-- The email Worker and the website form may INSERT a new lead, nothing else.
drop policy if exists "anon can insert leads" on public.leads;
create policy "anon can insert leads" on public.leads
  for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and status = 'new' and notes is null);

-- Only listed admins (public.analytics_admins) may read and update leads.
drop policy if exists "admins can read leads" on public.leads;
create policy "admins can read leads" on public.leads
  for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

drop policy if exists "admins can update leads" on public.leads;
create policy "admins can update leads" on public.leads
  for update to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')))
  with check (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

revoke all on public.leads from anon, authenticated;
grant insert (source, to_address, from_email, from_name, phone, shop_link, subject, body) on public.leads to anon, authenticated;
grant select on public.leads to authenticated;
grant update (status, notes, updated_at) on public.leads to authenticated;
