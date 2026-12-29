# TARANMOS website

Plain HTML, CSS and JavaScript, no framework. Pages: `/` (for online stores), `/for-factories/`, `/services/`, `/work/`, `/about/`, `/free-store-check/`, `/thanks/`, `/privacy/`, `/terms/`, the demo store `/demo/` and the factory demo `/factory/`.

## 1. Settings: `public/site.js`
The WhatsApp number, the form key, the analytics address and the package names are at the top of `public/site.js`. No price figures appear on the site (decided 15 Dec 2026): the slip on each home page sends the ticked list to WhatsApp, and on the store side it also suggests a package.

The contact address on the privacy page is `contact@taranmos.com`; Cloudflare Email Routing forwards it to the team inbox.

## 2. Still to add
| What | Where |
|---|---|
| Jusvin's photo: save it as `public/jusvin.jpg`, then follow the PHOTO note | `build_pages.py`, founder section |
| Udyam number, once registered | footer in `build_pages.py` |

Have `terms` checked by a CA or lawyer before the first paying client.

## 3. Publish
This folder lives in the GitHub repo `taranmosolutions/taranmos-workspace` (currently public, so keep internal notes out of it). Cloudflare Pages is connected to it: every push to `main` goes live automatically. Settings: no framework, no build command, output directory `public`. The site files live in `public/`; this README is not part of the site.

## 4. Test after publishing
- Tap every green button on a phone: WhatsApp opens with a pre-filled message.
- Submit the form once: it should reach your Gmail and land on `/thanks/`.
- Paste the link into a WhatsApp chat: the preview should show `og.jpg`, or `og-factory.jpg` for `/for-factories/` (`og.png` is the same picture for the `/factory/` demo). The preview image and canonical links point to `https://taranmos.com`.
- Open both home pages on a cheap Android phone, scroll to the end and tap the Store / Factory switch.

Page weight, home, phone: about 1.2 MB (factory side 1.0 MB), of which the 3D room is about 900 KB and arrives after the words and the first picture. With the room switched off (see below) it is about 300 KB.

## Two sides, one set of colours
The site has two sides with one look. `/` speaks to online stores, `/for-factories/` to small factories. The Store / Factory switch in the top bar moves between them behind a rolling shutter, and the visitor's own browser remembers the side (`localStorage.side`, also described on the privacy page). About, privacy and terms are shared (`both=True` in `build_pages.py`): they take the menu of the side last opened. Words for one side only carry `data-side="store"` or `data-side="factory"`.

The colours are the brand's own, set once at the top of `public/styles.css`:

| Colour | Value | Used for |
|---|---|---|
| Paper | `#F8F4EC`, `#F1EADF` | the page |
| Indigo | `#1B2559` | headings, buttons, ticks |
| Saffron | `#E8891C` | one small highlight at a time; never for text on a light ground |
| Ink, muted | `#14131A`, `#5C5750` | text |
| WhatsApp green | `#1B8046` | buttons that open WhatsApp, nothing else |

Keep it simple: no coloured panels, no hard edges round the pictures (rooms, close-ups and page pictures fade into the page on every side), round corners, thin lines.

Type: Anek Latin (self-hosted in `public/fonts/`; the ₹ sign is in its own small file; give a changed font a new name, browsers keep fonts for 30 days).

## The two stories and their 3D rooms
The store story follows one made-up order (#1048) from 11:46 pm to 10:15 am. The factory story starts with a paper register that says 500 over a bin that holds 410, then shows the same store room seven working days later with a label on every bin. The words are ordinary HTML and scroll normally; only the picture behind them moves. The first screen works by itself: a made-up order (or a wrong count being put right) runs through the room in about 12 seconds, with a bubble for each job and a tick under the room when it is done. All of it lives in `public/room/`:
- `story.js` is the scroll engine both pages share: it turns the scroll position into a time of day and moves the camera, lamps, number tags, clock and page colour. `store.js` and `factory.js` each describe one world: cameras, lamps, screens and what is on the table at each stop. The stops are the `.stop` blocks in the page.
- `night.js` draws a room (WebGL2, no library). `screens.js` draws the phones, laptop, label, calendar and clock, so their words are real text and can be changed there.
- `scene/` is the store's back room, `factory/scene/` the factory's store room: one mesh (`room.bin`), one light picture per lamp, the surfaces (`tiles.webp`, `prints.webp`) and a smaller set for phones in `s/`. The lamps are added up while you scroll, so any mix of them can be on, in any colour, without lighting the room again.
- `still-*.webp`, `view-*.webp`, `cloth-*.webp` and `factory/still-*.webp`, `factory/card.webp` are pictures of the same rooms. The stills replace the 3D for visitors without WebGL2 or a graphics chip, with "reduce motion" on, or with a data saver on. Without a graphics chip or with a data saver, a button loads the 3D room anyway.
- Sources and licences: `CREDITS.txt`. The rooms are modelled and lit in Blender by Python scripts, kept with the project's files, not in this repo.

The room is drawn once out of sight before it appears, and that picture is timed. A device that needs longer than 70 ms for one picture keeps the first screen still and only moves the bubbles and ticks. A device that draws slowly while scrolling gets fewer pixels, then no floor reflection. If the browser drops the 3D picture, the page falls back to the stills.

## Demo store
`/demo/` is one page (`public/demo/index.html`, edited directly) with made-up products, buyers and orders. A visitor buys, sees the WhatsApp message, then ships the order from the owner's side; "Before" shows the same shop as many small stores look today. Its next order number is #1048, the same as in the home page story. Product pictures (`goods/`) are renders of the same cloth as in the room, not photos.

## Domains (bought 6 Dec 2026, BigRock, expire 5 Dec 2027)
Main site: `taranmos.com`. `taranmos.in` redirects to it and is used for cold email. Full steps: `taranmos_domain_setup.md`.

## Editing
The home, factory, services, work, about, free store check, thanks, privacy and terms pages are written by `build_pages.py`: edit that, then run `python build_pages.py public`. Run it again after changing `styles.css`, `site.js` or anything in `public/room/`, because it stamps those files with a version so browsers fetch the new ones. `demo/`, `factory/` and `dash/` are edited directly.

Search and link previews: page titles, descriptions, Open Graph/Twitter tags and structured data (ProfessionalService, WebSite, and FAQ read straight from the FAQ on each home page) are set in `build_pages.py` at the bottom, in the `page(...)` calls. `sitemap.xml` is edited by hand: add any new public page there. `/thanks/`, `/demo/` and `/dash/` are noindex and stay out of the sitemap.

## Analytics
Own anonymous analytics in Supabase. Visits to preview addresses (`*.pages.dev`) are not counted. Schema: `supabase/001_site_events.sql`. Dashboard: `/dash/` (login required, admins listed in `analytics_admins`).

## Factory demo
`/factory/` is an interactive 3D factory with made-up stock, in English and Hinglish: pick an area, a rack, then a bin, the way a seat-booking site works. It opens with the owner's problem (register says 500, rack has 410), replays the same morning with scanning, then shows the owner's evening view with live sample movements. The panel keeps Store Control's screens (scan modes, keypad, tiles, item register) on one sheet of tinted glass over the 3D view. Colours have fixed meanings: the theme colour = act or chosen, yellow = needs you, green = came in or safe. Visitors can switch between five themes (Professional, Winter, Greenery, Steel and brick, Festive) with the Theme button; the choice is kept on their device. A theme is one entry in `themes.js` (paint and light for the 3D room) plus one `[data-theme=...]` block of colours in `index.html`; `data-theme` on `<html>` is the one a first-time visitor sees. Pictures a theme alone needs (`tex/`, `plants.js`) load when it is chosen; sources are in `tex/CREDITS.txt`. `kit.js` holds the shape builder, surfaces, people, trees and the last pass (corner shadows, floor reflection, focus, glow, colour grade). A device that draws too slowly steps down by itself: first reflections and corner shadows, then the glass blur, then the glow. The More tab lets visitors try deliveries, stocktake, lots, labels and offline mode, answers common questions, and lists add-ons and other software (marked as not built unless in use); a larger-text switch is remembered on the device (`index.html`, `app.js` for the story, text and stock rules, `room.js` for the 3D scene, `three.min.js` = three.js 0.180.0, only the parts used, bundled with esbuild; `shapes.js` = lamp and worker figure). A recorded voice reads one line per guided step: `voice/en/` and `voice/hi/` hold the same 15 file names, listed in `LINES` in `app.js`, made with ElevenLabs (voice: Ankit). It starts only after the first tap, plays each line once, and the Voice button turns it off, which the device remembers. If a step's text or numbers change, record that line again in both languages. It falls back to a plain grid where 3D is unavailable. `/factory/?k=<code>` is a personal link: it reports active time, taps and furthest step through `demo_ping()`, and says so on the first screen. Results: `/dash/factories/`. Schema: `supabase/007_demo_visits.sql`. Keep company names and codes out of this public repo.

## Website chat (off until switched on)
An "Ask a question" assistant answers visitors with Claude. The browser never sees the API key: it calls the Supabase edge function `supabase/functions/site-chat`, which holds the key, checks the origin, enforces limits (10 messages per chat, 20 per visitor per hour, 300 per day for the whole site), refuses to quote prices or timelines (prompt rule plus a filter that replaces any reply containing an amount or a day count), and hands off to WhatsApp. Every question and answer is saved in `chat_messages` (admins only) so you can read what prospects ask and catch bad answers.

To switch it on:
1. Create an Anthropic Console account at console.anthropic.com, add prepaid credit, and set a monthly spend limit (for example $10). Create an API key.
2. Run `supabase/003_chat.sql` in the Supabase SQL editor.
3. Deploy: `supabase functions deploy site-chat --project-ref tefldidcwjfeigevanvs` (uses `supabase/config.toml`, which turns JWT checking off for this function because the site sends the publishable key).
4. `supabase secrets set ANTHROPIC_API_KEY=... --project-ref tefldidcwjfeigevanvs`. Never put the key in `site.js`.
5. In `site.js` set `chatEnabled: true` and push. Its look is in `chat.css`, loaded only when it is on.

Edit what the assistant knows in `supabase/functions/site-chat/prompt.ts` (the FACTS section) and redeploy. Optional secrets: `CHAT_MODEL` (default `claude-opus-5-5`; `claude-haiku-5-5` costs about 40 times less), `CHAT_PER_DAY`, `CHAT_PER_CHAT`, `CHAT_PER_VISITOR_HOUR`, `CHAT_ALLOWED_ORIGINS`. Add a line to the Privacy page about chat logs before switching it on.

## Enquiries and reach
`/dash/reach/` (same login). Headline: enquiries per week = website form + email leads (automatic, from `leads`) + DMs, Fiverr buyer messages and new WhatsApp chats typed in each Monday. Reach, views and followers per channel (Instagram, LinkedIn Page, Fiverr, Threads, X) sit beside it. Schema: `supabase/003_channel_weekly.sql` (run once in the SQL Editor).

## Store scanner
`/dash/scan/` (same login). Paste a shop link: Google PageSpeed Insights runs a phone test, the page turns it into plain-word findings, spots the platform, WhatsApp button, payments and Meta Pixel, and drafts a DM opener. Needs a free PageSpeed Insights API key, pasted once on the page and kept only in that browser (restrict it to `taranmos.com/*`).

## Fiverr pipeline
`/dash/reach/#fiverr`: paste a buyer's brief, get a 0–100 score, a verdict (Must take / Could take / Skip) and the minimum price, then save it to a board (new → offered → won / lost). Rules live in the page; minimum prices start from the gig Basic prices and can be changed per browser. Nothing is read from Fiverr: it has no seller API and doesn't allow scraping. Schema: `supabase/004_fiverr_briefs.sql`.

## Buffer sync
`workers/buffer-sync/`: a Cloudflare Worker that copies Instagram, LinkedIn Page and Threads post numbers from Buffer into `post_metrics_weekly` daily. The dashboard uses them when reach or views weren't typed in. Setup in that folder's README. Schema: `supabase/005_post_metrics_weekly.sql`.

## Cold outreach tracker
`/dash/outreach/` (same login; demo at `?demo=1`). One row per prospect with one-click statuses: Sent, Follow-up, Yes, No, Bounced. Each click stamps today's date (click again to undo). Summary: emails sent, reply rate (replies ÷ delivered), yes rate (yes ÷ replies), bounce rate, and follow-ups due (sent 4+ days ago, no reply). Import the lead list as CSV (`business,website,contact_name,email,country,batch,hook`); duplicate emails are skipped. Export CSV for a backup. Schema: `supabase/006_outreach_leads.sql` (run once). No open tracking, on purpose: Apple Mail pre-opens images, pixels hurt a new domain's deliverability, and CNIL treats them as needing consent. Track video views from YouTube Studio (unlisted link) in each lead's "Video views" field. The lead list never goes in this repo: it is public.
