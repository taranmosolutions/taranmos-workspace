// TARANMOS website chat (Supabase Edge Function, Deno).
// The browser sends { session_id, message, path }. This function:
//   1. checks the origin and the limits (per chat, per visitor per hour, per day for the whole site),
//   2. rebuilds the conversation from the database (the browser cannot inject fake assistant turns),
//   3. asks Claude with a tight system prompt, and
//   4. blocks any reply that still contains a price or a day count, and saves both turns.
// Secrets (set with `supabase secrets set`): ANTHROPIC_API_KEY. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import Anthropic from "npm:@anthropic-ai/sdk@1.17.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { BLOCKED_REPLY, ERROR_REPLY, LIMIT_REPLY, SYSTEM_PROMPT } from "./prompt.ts";

const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const MODEL = env("CHAT_MODEL", "claude-opus-5-5");
const ALLOWED_ORIGINS = env("CHAT_ALLOWED_ORIGINS", "https://taranmos.com,https://www.taranmos.com").split(",").map((s) => s.trim());
const MAX_CHARS = 600;                                         // longest visitor message accepted
const PER_CHAT = Number(env("CHAT_PER_CHAT", "10"));           // visitor messages per chat
const PER_VISITOR_HOUR = Number(env("CHAT_PER_VISITOR_HOUR", "20"));
const PER_DAY = Number(env("CHAT_PER_DAY", "300"));            // whole site; the hard ceiling on spend
const HANDOFF = "[[WHATSAPP]]";

const anthropic = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") });
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

// Money amounts, "₹", "Rs", "$", "USD 500", "5k", or "N days/weeks/hours": the prompt forbids them; this catches a slip.
const RISKY = /(₹|\brs\.?\s*\d|\binr\b|\busd\b|\$\s*\d|\d\s*(k|lakh|lac|thousand)\b|\d+\s*(-|–|to)?\s*\d*\s*(days?|weeks?|hours?|din|hafte)\b)/i;

function cors(origin: string | null) {
  const ok = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": ok,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Vary": "Origin",
  };
}

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers = { ...cors(origin), "Content-Type": "application/json" };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) return reply({ error: "origin" }, 403);

  let input: { session_id?: string; message?: string; path?: string };
  try { input = await req.json(); } catch { return reply({ error: "json" }, 400); }
  const sessionId = String(input.session_id || "");
  const message = String(input.message || "").trim();
  const path = String(input.path || "").slice(0, 200) || null;
  if (!UUID.test(sessionId) || !message) return reply({ error: "input" }, 400);
  if (message.length > MAX_CHARS) return reply({ reply: `Please keep it under ${MAX_CHARS} characters.`, handoff: false });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const today = new Date().toISOString().slice(0, 10);
  const ipHash = await sha256(ip + "|" + today);
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const dayStart = today + "T00:00:00Z";

  // Limits, counted on visitor messages only.
  const count = async (f: (q: any) => any) => {
    const { count: n, error } = await f(db.from("chat_messages").select("id", { count: "exact", head: true }).eq("role", "user"));
    if (error) throw error;
    return n ?? 0;
  };
  let history: { role: "user" | "assistant"; content: string }[];
  try {
    const [inChat, inHour, inDay] = await Promise.all([
      count((q) => q.eq("session_id", sessionId)),
      count((q) => q.eq("ip_hash", ipHash).gte("created_at", hourAgo)),
      count((q) => q.gte("created_at", dayStart)),
    ]);
    if (inChat >= PER_CHAT || inHour >= PER_VISITOR_HOUR || inDay >= PER_DAY) {
      return reply({ reply: LIMIT_REPLY, handoff: true, limited: true });
    }
    const { data, error } = await db.from("chat_messages").select("role, content")
      .eq("session_id", sessionId).order("created_at", { ascending: true }).limit(2 * PER_CHAT);
    if (error) throw error;
    history = (data ?? []) as typeof history;
  } catch (e) {
    console.error("db", e);
    return reply({ reply: ERROR_REPLY, handoff: true });
  }

  const save = (rows: Record<string, unknown>[]) =>
    db.from("chat_messages").insert(rows.map((r) => ({ session_id: sessionId, path, ip_hash: ipHash, ...r })))
      .then(({ error }) => { if (error) console.error("save", error); });

  let text = "";
  let handoff = false;
  let usage: { input_tokens?: number; output_tokens?: number } = {};
  try {
    const res = await anthropic.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      cache_control: { type: "ephemeral" },
      system: SYSTEM_PROMPT,
      messages: [...history, { role: "user", content: message }],
    });
    usage = res.usage ?? {};
    if (res.stop_reason === "refusal") {
      text = ERROR_REPLY; handoff = true;
    } else {
      text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    }
  } catch (e) {
    console.error("anthropic", e);
    await save([{ role: "user", content: message }]);
    return reply({ reply: ERROR_REPLY, handoff: true });
  }

  if (text.includes(HANDOFF)) { handoff = true; text = text.split(HANDOFF).join("").trim(); }
  if (!text) { text = ERROR_REPLY; handoff = true; }
  if (RISKY.test(text.replace(/within 7 days of handover/gi, ""))) { console.warn("blocked reply", text); text = BLOCKED_REPLY; handoff = true; }

  await save([
    { role: "user", content: message },
    { role: "assistant", content: text.slice(0, 4000), handoff, in_tokens: usage.input_tokens ?? null, out_tokens: usage.output_tokens ?? null },
  ]);
  return reply({ reply: text, handoff });
});
