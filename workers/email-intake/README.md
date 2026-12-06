# contact@ email intake Worker

Cloudflare Email Worker for contact@taranmos.com. Auto-deploys from `main` (Workers Builds, root `/workers/email-intake`).

For every email it:
1. forwards to the team Gmail (first, so nothing is lost),
2. saves a row in Supabase `public.leads` (insert-only with the public key, see `supabase/002_leads.sql`),
3. sends one instant acknowledgement reply (skipped for no-reply, mailing lists, auto-replies and our own domain).

To turn it off: Cloudflare → taranmos.com → Email Routing → edit the contact@ rule back to "Send to an email".
