# Buffer sync Worker

Every day at 02:30 India time it asks Buffer for the week's post numbers on each connected channel (Instagram, LinkedIn Page, Threads) and writes them into Supabase `public.post_metrics_weekly`. The Growth dashboard (`/dash/reach/`) shows them automatically and uses them when no number was typed in by hand.

These are **post** numbers (people who saw your posts that week), not account totals like followers. Fiverr is not here: Fiverr has no seller API and doesn't allow scraping.

## Set up once (about 10 minutes)
1. Supabase → SQL Editor: run `supabase/005_post_metrics_weekly.sql`.
2. Buffer → Settings → API (publish.buffer.com/settings/api): create a personal API key. The free plan allows one.
3. Cloudflare → Workers & Pages → Create → Import a repository → this repo, root directory `/workers/buffer-sync`. Deploy.
4. In the new Worker → Settings → Variables and Secrets, add two **Secrets**: `BUFFER_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Project Settings → API keys → secret key). Never put these in the repo.
5. The cron is in `wrangler.jsonc`. To test without waiting, Worker → Settings → Trigger events → run the cron, then check Logs.

To add a channel later, add its Buffer channel id to `BUFFER_CHANNELS` in `wrangler.jsonc`.
