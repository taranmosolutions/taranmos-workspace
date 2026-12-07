// TARANMOS Buffer sync: copies weekly post numbers for each Buffer channel into Supabase
// public.post_metrics_weekly (see supabase/005_post_metrics_weekly.sql), so /dash/reach/ fills itself.
// Runs on a cron. Weeks are Monday–Sunday, India time. Buffer's free plan only allows the last 31 days,
// so each run refreshes last week and this week.

const BUFFER = "https://api.buffer.com";
const IST = 5.5 * 3600e3;

const QUERY = `query Weekly($org: OrganizationId!, $start: DateTime!, $end: DateTime!, $channels: [ChannelId!]) {
  aggregatedPostMetrics(input: { organizationId: $org, startDateTime: $start, endDateTime: $end, channelIds: $channels }) {
    metrics { type value unit }
    metricsUpdatedAt
  }
}`;
// Inline version, used if Buffer rejects the variable types above.
const inlineQuery = (org, start, end, ch) => `query { aggregatedPostMetrics(input: { organizationId: "${org}", startDateTime: "${start}", endDateTime: "${end}", channelIds: ["${ch}"] }) { metrics { type value unit } metricsUpdatedAt } }`;

const MAP = { postCount: "posts", reach: "reach", views: "views", impressions: "impressions", reactions: "reactions", comments: "comments", shares: "shares", saves: "saves", follows: "follows", engagementRate: "engagement_rate" };

export function mondayIST(date) {
  const d = new Date(date.getTime() + IST);               // shift so UTC getters read India time
  const dow = (d.getUTCDay() + 6) % 7;                    // Monday = 0
  d.setUTCDate(d.getUTCDate() - dow); d.setUTCHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}
export function weekRange(monday) {                        // ISO instants for Monday 00:00 → Sunday 23:59:59 IST
  const start = new Date(new Date(monday + "T00:00:00Z").getTime() - IST);
  const end = new Date(start.getTime() + 7 * 864e5 - 1000);
  return [start.toISOString().replace(".000", ""), end.toISOString().replace(".000", "")];
}

async function buffer(env, org, start, end, channelId) {
  const call = async (body) => {
    const r = await fetch(BUFFER, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.BUFFER_API_KEY}` }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok && !j.errors, j, status: r.status };
  };
  let res = await call({ query: QUERY, variables: { org, start, end, channels: [channelId] } });
  if (!res.ok && res.status !== 401 && res.status !== 429) res = await call({ query: inlineQuery(org, start, end, channelId) });
  if (!res.ok) throw new Error(`Buffer ${res.status}: ${JSON.stringify(res.j.errors || res.j).slice(0, 300)}`);
  return res.j.data.aggregatedPostMetrics;
}

export function toRow(week, channel, agg) {
  const row = { week_start: week, channel, metrics_updated_at: agg.metricsUpdatedAt || null, synced_at: new Date().toISOString() };
  for (const m of agg.metrics || []) if (MAP[m.type]) row[MAP[m.type]] = m.type === "engagementRate" ? Math.round(m.value * 100) / 100 : Math.round(m.value);
  return row;
}

async function upsert(env, rows) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/post_metrics_weekly?on_conflict=week_start,channel`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows),
  });
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

export async function sync(env, now = new Date()) {
  if (!env.BUFFER_API_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing BUFFER_API_KEY or SUPABASE_SERVICE_ROLE_KEY secret");
  const channels = JSON.parse(env.BUFFER_CHANNELS || "{}");
  const thisWeek = mondayIST(now);
  const lastWeek = mondayIST(new Date(new Date(thisWeek + "T12:00:00Z").getTime() - 7 * 864e5));
  const rows = [];
  for (const week of [lastWeek, thisWeek]) {
    let [start, end] = weekRange(week);
    if (new Date(end) > now) end = now.toISOString().replace(/\.\d+Z$/, "Z");
    for (const [id, name] of Object.entries(channels)) rows.push(toRow(week, name, await buffer(env, env.BUFFER_ORG_ID, start, end, id)));
  }
  await upsert(env, rows);
  return rows;
}

export default {
  async scheduled(_event, env, ctx) { ctx.waitUntil(sync(env).then((r) => console.log("synced", r.length, "rows"), (e) => console.error("sync failed", e.message))); },
  // Manual run for testing: open the Worker URL with ?run=1 and the secret key as ?key=… (only if workers_dev or a route is enabled).
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.searchParams.get("run") !== "1" || u.searchParams.get("key") !== env.BUFFER_API_KEY) return new Response("TARANMOS Buffer sync. Runs daily.", { status: 200 });
    try { const rows = await sync(env); return Response.json({ ok: true, rows }); } catch (e) { return Response.json({ ok: false, error: e.message }, { status: 500 }); }
  },
};
