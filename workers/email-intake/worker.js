// TARANMOS email intake (Cloudflare Email Worker)
// contact@taranmos.com -> 1) forward to Gmail  2) save as a lead in Supabase  3) instant acknowledgement reply (first email of a conversation only)
// The Supabase key below is the PUBLISHABLE key (already public in site.js). The leads table only allows INSERT for it.

const FORWARD_TO = "taranmossolutions@gmail.com";
const SUPABASE_URL = "https://tefldidcwjfeigevanvs.supabase.co";
const SUPABASE_KEY = "sb_publishable_ZqnI5Ux0OQmqIXSRqQunGA_2Qu6RJC0";

function ackText(first) {
  return `Hi ${first || "there"},

Thank you for writing to TARANMOS SOLUTIONS. Your message has reached our team, and Jusvin, our founder, will reply personally within 24 hours (usually the same day).

TARANMOS: TAKING GROWING BRANDS INTO THE FUTURE OF COMMERCE

OUR STORY
Small sellers everywhere make brilliant products, yet most of them still run their business on chats, notebooks and guesswork. TARANMOS was started to change that. We are a four-person, founder-led team based in Delhi, India, working with sellers in India and around the world, and we build the systems that let a small brand work like a big one: a proper online store, orders that update themselves, WhatsApp messages that go out on time, and a dashboard that shows what is really selling.

WHAT WE BUILD
- Online store that you own
- WhatsApp updates and automation
- Orders and inventory in one place
- Dashboards that show what's selling
- Custom tools for how you work

WHAT HAPPENS NEXT
1. We review your message, and your shop if you shared a link.
2. Jusvin replies personally with clear next steps.
3. If we're a fit, you get a fixed price in writing before any work starts.

WHILE YOU WAIT
- Free store check: https://taranmos.com/free-store-check/
- See the demo: https://taranmos.com/work/
- Faster on WhatsApp: https://wa.me/919582730900

Warm regards,
Jusvin and Team TARANMOS
TARANMOS SOLUTIONS · taranmos.com · Based in Delhi, India, working worldwide

This is an automatic confirmation that we received your email. Reply to add anything; it reaches the same team.`;
}

function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function ackHtml(first) {
  const F = "font-family:Inter,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const SERIF = "font-family:Georgia,'Times New Roman',serif";
  const LABEL = `${F};font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase`;
  const step = (n, t, d) => `<td class="col3" valign="top" width="33%" style="padding:0 10px 0 0"><div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:#FFF3E2;color:#B5650A;text-align:center;font-weight:700;${F};font-size:14px;margin-bottom:10px">${n}</div><div style="${F};font-size:15px;line-height:1.5;color:#14131A;padding-bottom:16px"><b>${t}</b><br><span style="color:#5C5750">${d}</span></div></td>`;
  const build = (t) => `<tr><td valign="top" style="padding:0 10px 9px 0;width:14px;color:#E8891C;${F};font-size:15px;line-height:1.5">&#9670;</td><td style="padding:0 0 9px 0;${F};font-size:15px;line-height:1.5;color:#ffffff">${t}</td></tr>`;
  const btn = (href, label, bg, fg, border) => `<a href="${href}" style="display:inline-block;padding:12px 22px;margin:0 8px 10px 0;border-radius:999px;background:${bg};color:${fg};border:1.5px solid ${border};${F};font-size:14px;font-weight:600;text-decoration:none">${label}</a>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>We received your message</title>
<style>
@media only screen and (max-width:640px){
  .col2,.col3{display:block!important;width:100%!important;padding:0 0 18px 0!important}
  .pad{padding-left:22px!important;padding-right:22px!important}
  .hero h1{font-size:24px!important}
  .nob{border-left:0!important;padding-left:0!important}
}
</style></head>
<body style="margin:0;padding:0;background:#F8F4EC">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Got it. Jusvin will reply personally within 24 hours.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8F4EC"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="760" cellpadding="0" cellspacing="0" style="width:100%;max-width:760px;background:#ffffff;border:1px solid #E4DACB;border-radius:16px;overflow:hidden">
  <tr><td style="height:6px;line-height:6px;font-size:0;background:#E8891C">&nbsp;</td></tr>
  <tr><td class="pad hero" style="background:#1B2559;padding:34px 40px 36px 40px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td class="col2" valign="middle" width="58%" style="padding-right:24px">
        <div style="${SERIF};font-size:22px;font-weight:700;letter-spacing:3px;color:#ffffff">TARANMOS<span style="color:#E8891C">.</span></div>
        <h1 style="margin:16px 0 0 0;${SERIF};font-size:30px;line-height:1.2;color:#ffffff;font-weight:700">Taking growing brands into the future of commerce.</h1>
      </td>
      <td class="col2 nob" valign="middle" width="42%" style="border-left:1px solid #3A4479;padding-left:24px">
        <div style="${LABEL};color:#E8891C">Message received</div>
        <div style="${F};font-size:15px;line-height:1.6;color:#DDE1F2;margin-top:8px">Thank you, <b style="color:#ffffff">${esc(first || "and welcome")}</b>. Jusvin, our founder, will reply <b style="color:#ffffff">personally within 24 hours</b>, usually the same day.</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:34px 40px 10px 40px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td class="col2" valign="top" width="56%" style="padding-right:28px">
        <div style="${LABEL};color:#E8891C">Our story</div>
        <h2 style="margin:8px 0 12px 0;${SERIF};font-size:22px;line-height:1.3;color:#14131A">Great products deserve great systems.</h2>
        <p style="margin:0 0 12px 0;${F};font-size:15px;line-height:1.65;color:#14131A">Small sellers everywhere make brilliant products, yet most still run their business on chats, notebooks and guesswork. TARANMOS was started to change that.</p>
        <p style="margin:0;${F};font-size:15px;line-height:1.65;color:#5C5750">We are a four-person, founder-led team based in Delhi, India, working with sellers in India and around the world. We build the systems that let a small brand work like a big one, and we explain every step in plain words.</p>
      </td>
      <td class="col2" valign="top" width="44%">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1B2559;border-radius:14px"><tr><td style="padding:22px 22px 14px 22px">
          <div style="${LABEL};color:#E8891C;margin-bottom:14px">What we build</div>
          <table role="presentation" cellpadding="0" cellspacing="0">
            ${build("Online store that you own")}${build("WhatsApp updates &amp; automation")}${build("Orders &amp; inventory in one place")}${build("Dashboards that show what's selling")}${build("Custom tools for how you work")}
          </table>
        </td></tr></table>
      </td>
    </tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:22px 40px 0 40px"><div style="border-top:1px solid #E4DACB;height:1px;line-height:1px;font-size:0">&nbsp;</div></td></tr>
  <tr><td class="pad" style="padding:26px 40px 10px 40px">
    <div style="${LABEL};color:#1B2559;margin-bottom:16px">What happens next</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      ${step(1, "We review your message", "and your shop, if you shared a link.")}
      ${step(2, "Jusvin replies personally", "with clear next steps and honest advice.")}
      ${step(3, "A fixed price, in writing", "before any work starts. No surprises.")}
    </tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:6px 40px 30px 40px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1EADF;border-radius:14px"><tr>
      <td class="col2" valign="middle" width="50%" style="padding:20px 22px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td valign="middle" style="padding-right:14px"><div style="width:48px;height:48px;line-height:48px;border-radius:24px;background:#1B2559;color:#ffffff;text-align:center;${SERIF};font-size:22px;font-weight:700">J</div></td>
          <td valign="middle" style="${F};font-size:14px;line-height:1.55;color:#14131A"><b style="font-size:15px">Your team at TARANMOS</b><br>Jusvin, founder and your single point of contact, with a team of three builders on every project.</td>
        </tr></table>
      </td>
      <td class="col2" valign="middle" width="50%" style="padding:20px 22px">
        ${btn("https://taranmos.com/free-store-check/", "Free store check", "#1B2559", "#ffffff", "#1B2559")}${btn("https://wa.me/919582730900", "Chat on WhatsApp", "#1F8A4C", "#ffffff", "#1F8A4C")}${btn("https://taranmos.com/work/", "See the demo", "#ffffff", "#14131A", "#14131A")}
      </td>
    </tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:0 40px 30px 40px;${F};font-size:15px;line-height:1.6;color:#14131A">Warm regards,<br><b>Jusvin &amp; Team TARANMOS</b></td></tr>
  <tr><td class="pad" style="background:#0E1330;padding:22px 40px;${F};font-size:12px;line-height:1.7;color:#AEB4D3">
    <b style="color:#ffffff">TARANMOS SOLUTIONS</b> · Based in Delhi, India, working worldwide<br>
    Fixed price in writing · You own your store and data · Second payment only after launch<br>
    <a href="https://taranmos.com" style="color:#E8891C;text-decoration:none">taranmos.com</a> · <a href="https://wa.me/919582730900" style="color:#E8891C;text-decoration:none">+91 95827 30900</a><br>
    <span style="color:#7F86AD">This is an automatic confirmation that we received your email. Reply to add anything; it reaches the same team.</span>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}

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
          text: ackText(firstName(fromName)),
          html: ackHtml(firstName(fromName)),
        });
      } catch (e) {
        console.log("reply failed", e && (e.code || e.message));
      }
    }
  },
};

function firstName(n) {
  if (!n) return "";
  const f = n.trim().split(/\s+/)[0].replace(/[^\p{L}\p{M}'-]/gu, "");
  return f ? f.charAt(0).toUpperCase() + f.slice(1).slice(0, 30) : "";
}

function shouldAck(message) {
  const from = (message.from || "").toLowerCase();
  const h = (n) => (message.headers.get(n) || "").toLowerCase();
  if (!from || from.endsWith("@taranmos.com") || from === FORWARD_TO) return false;
  if (/(no-?reply|mailer-daemon|postmaster|bounce|notifications?@)/.test(from)) return false;
  if (h("auto-submitted") && h("auto-submitted") !== "no") return false;
  if (h("list-id") || h("list-unsubscribe") || /bulk|junk|list/.test(h("precedence"))) return false;
  if (h("x-auto-response-suppress")) return false;
  // One acknowledgement per conversation: a reply (to our ack, or to Jusvin) carries
  // In-Reply-To / References, so it is forwarded and saved but gets no second robot email.
  if (h("in-reply-to") || h("references")) return false;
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
