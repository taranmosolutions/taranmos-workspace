// TARANMOS email intake (Cloudflare Email Worker)
// contact@taranmos.com -> 1) forward to Gmail  2) save as a lead in Supabase  3) instant acknowledgement reply
// The Supabase key below is the PUBLISHABLE key (already public in site.js). The leads table only allows INSERT for it.

const FORWARD_TO = "taranmossolutions@gmail.com";
const SUPABASE_URL = "https://tefldidcwjfeigevanvs.supabase.co";
const SUPABASE_KEY = "sb_publishable_ZqnI5Ux0OQmqIXSRqQunGA_2Qu6RJC0";

const ACK_TEXT = `Hi,

Thanks for writing to TARANMOS SOLUTIONS. We got your message and a real person (Jusvin) will reply within 24 hours, usually much sooner.

If you sell on Etsy or Instagram, you can also get a free store check here:
https://taranmos.com/free-store-check/

Prefer WhatsApp? Message us at +91 95827 30900.

TARANMOS SOLUTIONS
https://taranmos.com`;

export default {
  async email(message, env, ctx) {
    // 1) Forward first, so nothing is ever lost. Let errors throw so the sender's server retries.
    await message.forward(FORWARD_TO);

    // Read the raw email once
    let raw = "";
    try { raw = await new Response(message.raw).text(); } catch (e) { raw = ""; }

    const subject = decodeHeader(message.headers.get("subject") || "").slice(0, 300);
    const fromHeader = decodeHeader(message.headers.get("from") || "");
    const fromName = (fromHeader.match(/^\s*"?([^"<]*?)"?\s*</) || [])[1] || null;
    const body = extractText(raw).slice(0, 8000);

    // 2) Save the lead (never block or fail the email if this breaks)
    ctx.waitUntil(saveLead({
      source: "email",
      to_address: message.to.slice(0, 120),
      from_email: message.from.slice(0, 200),
      from_name: fromName ? fromName.slice(0, 120) : null,
      subject,
      body,
    }));

    // 3) Instant acknowledgement, only to real people
    if (shouldAck(message)) {
      try {
        await message.reply({
          from: message.to,
          subject: subject.toLowerCase().startsWith("re:") ? subject : `Re: ${subject || "your message"}`,
          text: ACK_TEXT,
        });
      } catch (e) {
        console.log("reply failed", e && (e.code || e.message));
      }
    }
  },
};

function shouldAck(message) {
  const from = (message.from || "").toLowerCase();
  const h = (n) => (message.headers.get(n) || "").toLowerCase();
  if (!from || from.endsWith("@taranmos.com") || from === FORWARD_TO) return false;
  if (/(no-?reply|mailer-daemon|postmaster|bounce|notifications?@)/.test(from)) return false;
  if (h("auto-submitted") && h("auto-submitted") !== "no") return false;
  if (h("list-id") || h("list-unsubscribe") || /bulk|junk|list/.test(h("precedence"))) return false;
  if (h("x-auto-response-suppress")) return false;
  return true;
}

async function saveLead(row) {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
    });
    if (!r.ok) console.log("lead insert failed", r.status, await r.text());
  } catch (e) {
    console.log("lead insert error", e && e.message);
  }
}

// ---- tiny MIME helpers (good enough for plain emails from Gmail/Outlook/phones) ----
function decodeHeader(s) {
  return s.replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g, (_, cs, enc, txt) => {
    try {
      const bytes = enc.toUpperCase() === "B"
        ? Uint8Array.from(atob(txt), (c) => c.charCodeAt(0))
        : qpBytes(txt.replace(/_/g, " "));
      return new TextDecoder(cs).decode(bytes);
    } catch (e) { return txt; }
  });
}

function qpBytes(s) {
  s = s.replace(/=\r?\n/g, "");
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(s.substr(i + 1, 2))) { out.push(parseInt(s.substr(i + 1, 2), 16)); i += 2; }
    else out.push(s.charCodeAt(i) & 0xff);
  }
  return new Uint8Array(out);
}

function decodePart(headers, content) {
  const enc = ((headers.match(/content-transfer-encoding:\s*([^\s;]+)/i) || [])[1] || "").toLowerCase();
  const cs = ((headers.match(/charset="?([^";\s]+)/i) || [])[1] || "utf-8");
  try {
    if (enc === "base64") return new TextDecoder(cs).decode(Uint8Array.from(atob(content.replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
    if (enc === "quoted-printable") return new TextDecoder(cs).decode(qpBytes(content));
  } catch (e) {}
  return content;
}

function extractText(raw) {
  if (!raw) return "";
  const split = raw.search(/\r?\n\r?\n/);
  if (split < 0) return "";
  const headers = raw.slice(0, split);
  const rest = raw.slice(split).replace(/^\r?\n\r?\n/, "");
  const boundary = (headers.match(/boundary="?([^";\r\n]+)"?/i) || [])[1];
  if (!boundary) {
    const t = decodePart(headers, rest);
    return /content-type:\s*text\/html/i.test(headers) ? stripHtml(t) : t.trim();
  }
  const parts = rest.split("--" + boundary);
  let html = "";
  for (const p of parts) {
    const t = extractText(p.replace(/^\r?\n/, ""));
    const ph = p.slice(0, Math.max(0, p.search(/\r?\n\r?\n/)));
    if (/content-type:\s*text\/plain/i.test(ph) && t) return t;
    if (/content-type:\s*multipart\//i.test(ph) && t) return t;
    if (/content-type:\s*text\/html/i.test(ph) && !html) html = t;
  }
  return html;
}

function stripHtml(h) {
  return h.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>|<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
}
