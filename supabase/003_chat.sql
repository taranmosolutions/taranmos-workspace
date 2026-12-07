-- TARANMOS website chat: every question and answer from the site's chat assistant.
-- Written only by the site-chat edge function (service role). Visitors cannot read or write it directly.
-- No names or IPs are stored: ip_hash is a SHA-256 of IP + date, used only for the per-visitor hourly limit.
create table if not exists public.chat_messages (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  session_id  uuid not null,                                         -- random per browser tab, not a person
  role        text not null check (role in ('user','assistant')),
  content     text not null check (char_length(content) <= 4000),
  handoff     boolean not null default false,                        -- assistant pointed the visitor to WhatsApp
  path        text check (char_length(path) <= 200),
  ip_hash     text check (char_length(ip_hash) <= 64),
  in_tokens   integer,
  out_tokens  integer
);
create index if not exists chat_messages_created_at_idx on public.chat_messages (created_at desc);
create index if not exists chat_messages_session_idx on public.chat_messages (session_id, created_at);
alter table public.chat_messages enable row level security;

-- Only listed admins (public.analytics_admins) may read chats, e.g. from /dash/.
drop policy if exists "admins can read chats" on public.chat_messages;
create policy "admins can read chats" on public.chat_messages
  for select to authenticated
  using (exists (select 1 from public.analytics_admins a where a.email = (auth.jwt() ->> 'email')));

revoke all on public.chat_messages from anon, authenticated;
grant select on public.chat_messages to authenticated;

-- Let the site's anonymous analytics count chat opens and messages too.
alter table public.site_events drop constraint if exists site_events_event_check;
alter table public.site_events add constraint site_events_event_check
  check (event in ('pageview','whatsapp_click','form_submit','chat_open','chat_message'));
