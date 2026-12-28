/* TARANMOS SOLUTIONS — the ONLY file to edit for contact details and package names. */
var TARANMOS = {
  whatsapp: "919582730900",              // Jusvin, confirmed 6 Dec 2026
  web3formsKey: "64da632f-df97-4db2-9256-adad0ff85abd", // Web3Forms public access key (safe to be public)
  // Own analytics (Supabase). Fill both to switch tracking on. The publishable key is safe to be public.
  supabaseUrl: "https://tefldidcwjfeigevanvs.supabase.co",
  supabaseKey: "sb_publishable_ZqnI5Ux0OQmqIXSRqQunGA_2Qu6RJC0",
  // Website chat assistant (Supabase edge function "site-chat"). Leave false until the function is deployed
  // and ANTHROPIC_API_KEY is set; see README "Website chat".
  chatEnabled: false,
  pricesConfirmed: true,
  // Packages (one-time setup). Prices are not shown on the site (15 Dec 2026): every price is quoted after a call.
  plans: {
    starter: { name: "Starter", scope: "Up to 50 products" },
    growth:  { name: "Growth",  scope: "Up to 500 products" },
    custom:  { name: "Custom build", scope: "Scoped on a call" }
  }
};

(function () {
  var HERE = document.currentScript ? document.currentScript.src : "site.js";
  // Analytics: anonymous, cookie-less events to TARANMOS's own Supabase. No personal data.
  var sid;
  try { sid = sessionStorage.getItem("t_sid") || (crypto.randomUUID ? crypto.randomUUID() : null); if (sid) sessionStorage.setItem("t_sid", sid); } catch (e) { sid = null; }
  var qs = new URLSearchParams(location.search);
  var refTag = (qs.get("ref") || qs.get("utm_source") || "").slice(0, 60) || null;
  var refHost = null;
  try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (h !== location.hostname.replace(/^www\./, "")) refHost = h.slice(0, 120); } } catch (e) {}
  var w = Math.min(screen.width, innerWidth || screen.width);
  var device = w < 700 ? "mobile" : (w < 1100 ? "tablet" : "desktop");
  function track(event, label) {
    if (!TARANMOS.supabaseUrl || !TARANMOS.supabaseKey || location.protocol.indexOf("http") !== 0 || location.pathname.indexOf("/dash") === 0 || /\.pages\.dev$/.test(location.hostname)) return;   // previews are not counted
    var body = { event: event, path: location.pathname.slice(0, 200), label: label ? String(label).slice(0, 80) : null,
      referrer: refHost, ref: refTag, device: device, session_id: sid,
      tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "").slice(0, 60) || null,
      lang: (navigator.language || "").slice(0, 20) || null };
    try {
      fetch(TARANMOS.supabaseUrl + "/rest/v1/site_events", { method: "POST", keepalive: true,
        headers: { "apikey": TARANMOS.supabaseKey, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify(body) }).catch(function () {});
    } catch (e) {}
  }
  track("pageview");
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
    if (!a || a.href.indexOf("wa.me/") < 0) return;
    var sec = a.closest("section[id],header,footer,.wa-float");
    var where = a.classList.contains("wa-float") ? "floating-button" : (sec ? (sec.id || sec.tagName.toLowerCase()) : "hero");
    if (a.id === "est-wa") where = "estimator";
    track("whatsapp_click", where);
  });
  document.querySelectorAll("form.lead-form").forEach(function (f) { f.addEventListener("submit", function () { track("form_submit", "free-store-check"); }); });

  // Two sides: store and factory. Pages that belong to both wear the side the visitor opened last (set in the page's head, before the first paint).
  var root = document.documentElement, side = root.getAttribute("data-mode"), shutter = document.querySelector(".shutter"), still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (root.hasAttribute("data-both")) {
    document.querySelectorAll(".modes a").forEach(function (a) { if (a.getAttribute("data-to") === side) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (side === "factory") document.querySelectorAll(".logo").forEach(function (a) { a.href = document.querySelector(".modes [data-to=factory]").href; });
  }
  // Changing sides pulls the shutter down here and opens it over there.
  if (shutter && !still) {
    document.querySelectorAll("a[data-to]").forEach(function (a) { a.addEventListener("click", function (e) {
      var to = a.getAttribute("data-to"); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || a.getAttribute("aria-current")) return;
      e.preventDefault(); shutter.setAttribute("data-to", to); shutter.firstElementChild.textContent = to === "factory" ? "Factory" : "Store"; root.classList.remove("arriving"); void shutter.offsetWidth; root.classList.add("closing"); try { sessionStorage.setItem("shutter", to); } catch (x) {} setTimeout(function () { location.href = a.href; }, 430);
    }); });
    addEventListener("pageshow", function (e) { if (!e.persisted) return; root.classList.remove("closing"); shutter.setAttribute("data-to", side); try { sessionStorage.removeItem("shutter"); } catch (x) {} });   // back button: the page is still in memory with its shutter down
  }

  // WhatsApp links
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    var msg = (side === "factory" && a.getAttribute("data-wa-factory")) || a.getAttribute("data-wa") || "Hi TARANMOS";
    a.href = "https://wa.me/" + TARANMOS.whatsapp + "?text=" + encodeURIComponent(msg);
    a.target = "_blank"; a.rel = "noopener";
  });
  document.querySelectorAll("input[name='access_key']").forEach(function (i) { i.value = TARANMOS.web3formsKey; });
  document.querySelectorAll("[data-year]").forEach(function (y) { y.textContent = new Date().getFullYear(); });

  // Words that depend on the visitor's day or hour.
  document.querySelectorAll("[data-until]").forEach(function (el) { if (new Date() >= new Date(el.getAttribute("data-until") + "T00:00:00+05:30")) el.textContent = el.getAttribute("data-then"); });
  var line = document.querySelector("[data-clock-line]");
  if (line) { var tell = function () { var n = new Date(); line.textContent = "It is " + ((n.getHours() + 11) % 12 + 1) + ":" + ("0" + n.getMinutes()).slice(-2) + (n.getHours() < 12 ? " am" : " pm") + " where you are."; }; tell(); setInterval(tell, 5000); }

  // The top bar wears the colour of whatever is under it, and steps aside while you read down the page.
  var hdr = document.querySelector("header.site"), toned = [].slice.call(document.querySelectorAll("main > [data-c],main > .lines > [data-c],footer[data-c]")), story = document.querySelector(".story"), fl = document.querySelector(".wa-float"), lastY = scrollY, due = false;
  function bar() {
    due = false; if (!hdr) return; var y = scrollY, mid = hdr.offsetHeight / 2, on = toned[0];
    toned.forEach(function (t) { if (t.getBoundingClientRect().top <= mid) on = t; });
    if (on) hdr.setAttribute("data-c", on.getAttribute("data-c"));
    var inStory = story && on === story;
    if (Math.abs(y - lastY) > 6) { hdr.classList.toggle("away", y > lastY && y > 300 && !inStory && !hdr.classList.contains("menu-open")); lastY = y; }
    if (fl) fl.classList.toggle("tuck", !!story && (innerWidth > 860 ? inStory : y < innerHeight * .6));   // beside the story's own strip there is no room for it
  }
  addEventListener("scroll", function () { if (!due) { due = true; requestAnimationFrame(bar); } }, { passive: true }); addEventListener("resize", bar); bar();
  if (story && window.MutationObserver) new MutationObserver(bar).observe(story, { attributes: true, attributeFilter: ["data-c"] });   // the story changes colour while you are inside it
  // Phone menu: one button, closes on link tap, Escape or a tap outside.
  var mb = document.querySelector(".menu-btn"), mnav = document.getElementById("mnav");
  if (mb && mnav && hdr) {
    var setMenu = function (open) { hdr.classList.toggle("menu-open", open); document.documentElement.classList.toggle("menu-held", open); mb.setAttribute("aria-expanded", open); mb.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
    mb.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && hdr.classList.contains("menu-open")) { setMenu(false); mb.focus(); } });
    document.addEventListener("click", function (e) { if (hdr.classList.contains("menu-open") && !hdr.contains(e.target)) setMenu(false); });
    if (window.matchMedia) { var wide = matchMedia("(min-width: 1081px)"); if (wide.addEventListener) wide.addEventListener("change", function (e) { if (e.matches) setMenu(false); }); }   // a turned tablet has no menu button to close it with
  }

  // Things that happen once, when they come into view.
  var calm = still;
  function when(sel, margin, fn) { var els = document.querySelectorAll(sel); if (!els.length) return; if (calm || !("IntersectionObserver" in window)) { els.forEach(function (x) { fn(x, true); }); return; } var o = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { o.unobserve(x.target); fn(x.target); } }); }, { rootMargin: margin }); els.forEach(function (x) { o.observe(x); }); }
  when(".bands li", "0px 0px -34% 0px", function (li) { li.classList.add("done"); });
  when(".lamp", "0px 0px -30% 0px", function (l) { l.classList.add("on"); });
  when(".cal", "0px 0px -24% 0px", function (cal, now) { [].forEach.call(cal.children, function (d, i) { if (now) d.classList.add("on"); else setTimeout(function () { d.classList.add("on"); }, 90 * i); }); });
  document.querySelectorAll(".who blockquote").forEach(function (q) { if (calm) return; q.innerHTML = q.textContent.split(" ").map(function (w, i) { return '<span style="transition-delay:' + i * 38 + 'ms">' + w.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>"; }).join(" "); q.classList.add("wait"); });
  when(".who blockquote", "0px 0px -30% 0px", function (q) { q.classList.remove("wait"); });

  // Five bays: one is lit at a time. Pointing, tapping or tabbing moves the light; on a phone it follows the scroll.
  var bays = [].slice.call(document.querySelectorAll(".bay")), px, py;
  if (bays.length) {
    var light = function (b) { bays.forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.querySelector("button").setAttribute("aria-expanded", on); }); };
    bays.forEach(function (b) { b.addEventListener("click", function () { light(b); }); b.querySelector("button").addEventListener("focus", function () { light(b); }); b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && (e.clientX !== px || e.clientY !== py)) light(b); }); b.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; }); });   // a mouse lying still does not count, the panels move under it
    if ("IntersectionObserver" in window && matchMedia("(max-width: 860px)").matches) { var bo = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle("on", x.isIntersecting); }); }, { rootMargin: "-28% 0px -28% 0px" }); bays.forEach(function (b) { bo.observe(b); }); }
  }

  // The slip: ticks become lines on it, in the colour of the job, and a suggested package. No prices are shown.
  var est = document.getElementById("estimator");
  if (est) {
    var slip = est.querySelector(".slip"), list = document.getElementById("est-list"), first = true;
    var factory = est.getAttribute("data-kind") === "factory";
    var calc = function () {
      var picked = {}, names = [], marks = []; est.querySelectorAll("input:checked").forEach(function (c) { picked[c.value] = true; names.push(c.getAttribute("data-label")); marks.push(c.closest(".opt").style.getPropertyValue("--k")); });
      var P = TARANMOS.plans, plan = !names.length ? null : factory ? (picked.stock ? { name: "Stock system", scope: picked.more ? "Two places" : "One store room" } : { name: "Made for you", scope: "Scoped on a call" }) : picked.custom ? P.custom : (picked.big || picked.speed || picked.dashboard) ? P.growth : P.starter;
      list.textContent = ""; (names.length ? names : ["Nothing ticked yet"]).forEach(function (n, i) { var li = document.createElement("li"); li.textContent = n; if (marks[i]) li.style.setProperty("--k", marks[i]); list.appendChild(li); });
      document.getElementById("est-plan").textContent = plan ? plan.scope : ""; document.getElementById("est-range").textContent = plan ? plan.name : "Tick a box"; document.getElementById("est-usd").textContent = !plan ? "" : factory ? "Priced on a 15-minute call." : "Suggested package, priced on a 15-minute call.";
      document.getElementById("est-wa").href = "https://wa.me/" + TARANMOS.whatsapp + "?text=" + encodeURIComponent(est.getAttribute("data-ask") + (plan && !factory ? " (" + plan.name + ")" : "") + ". I need: " + (names.join(", ") || "not sure yet") + "." + est.getAttribute("data-tail"));
      if (!first && !calm) { slip.classList.remove("feed"); void slip.offsetWidth; slip.classList.add("feed"); } first = false;
    };
    est.addEventListener("change", calc); calc();
  }

  // Website chat assistant. Answers come from the site-chat edge function; prices and timelines always go to WhatsApp.
  if (TARANMOS.chatEnabled && TARANMOS.supabaseUrl && location.pathname.indexOf("/dash") !== 0) (function () {
    var KEY = "t_chat", store = {};
    try { store = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) {}
    if (!store.id) store.id = crypto.randomUUID ? crypto.randomUUID() : null;
    if (!store.id) return;
    store.log = store.log || [];
    function persist() { try { sessionStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
    function waLink(q) {
      var msg = "Hi Jusvin, I was chatting on the TARANMOS website." + (q ? " My question: " + q : "");
      return "https://wa.me/" + TARANMOS.whatsapp + "?text=" + encodeURIComponent(msg);
    }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

    var btn = el("button", "chat-launch"); btn.type = "button"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "chat-panel");
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>Ask a question</span>';
    var panel = el("section", "chat-panel"); panel.id = "chat-panel"; panel.hidden = true; panel.setAttribute("aria-label", "Ask TARANMOS");
    var head = el("div", "chat-head");
    var ht = el("div"); ht.appendChild(el("b", null, "Ask TARANMOS")); ht.appendChild(el("small", null, "AI assistant. It can be wrong; prices and timelines come from Jusvin."));
    var x = el("button", "chat-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close chat");
    head.appendChild(ht); head.appendChild(x);
    var list = el("div", "chat-log"); list.setAttribute("aria-live", "polite");
    var sugg = el("div", "chat-sugg");
    ["What do you build?", "Can you work with my Etsy or Instagram shop?", "How does pricing work?"].forEach(function (q) {
      var b = el("button", null, q); b.type = "button"; b.addEventListener("click", function () { send(q); }); sugg.appendChild(b);
    });
    var form = el("form", "chat-form");
    var inp = el("input"); inp.type = "text"; inp.maxLength = 600; inp.placeholder = "Type your question"; inp.setAttribute("aria-label", "Your question"); inp.autocomplete = "off";
    var go = el("button", null, "Send"); go.type = "submit";
    form.appendChild(inp); form.appendChild(go);
    var foot = el("a", "chat-foot", "Prefer a person? Talk to Jusvin on WhatsApp"); foot.href = waLink(""); foot.target = "_blank"; foot.rel = "noopener";
    [head, list, sugg, form, foot].forEach(function (n) { panel.appendChild(n); });
    var look = el("link"); look.rel = "stylesheet"; look.href = new URL("chat.css", HERE).href; look.onload = function () { document.body.appendChild(btn); document.body.appendChild(panel); }; document.head.appendChild(look);

    function bubble(m) {
      var b = el("div", "chat-msg " + (m.role === "user" ? "me" : "bot"), m.content);
      if (m.handoff) {
        var a = el("a", "btn btn-wa btn-sm chat-wa", "Continue on WhatsApp"); a.href = waLink(m.q || ""); a.target = "_blank"; a.rel = "noopener";
        b.appendChild(el("br")); b.appendChild(a);
      }
      list.appendChild(b); list.scrollTop = list.scrollHeight; return b;
    }
    if (!store.log.length) bubble({ role: "bot", content: "Hi! Ask me anything about what TARANMOS builds for online sellers. For prices and timelines, Jusvin answers on WhatsApp." });
    store.log.forEach(bubble);
    sugg.hidden = store.log.length > 0;

    var busy = false;
    function send(q) {
      q = (q || "").trim(); if (!q || busy) return;
      busy = true; go.disabled = true; sugg.hidden = true; inp.value = "";
      var mine = { role: "user", content: q }; store.log.push(mine); bubble(mine); persist();
      var wait = el("div", "chat-msg bot chat-wait", "Thinking…"); list.appendChild(wait); list.scrollTop = list.scrollHeight;
      track("chat_message");
      fetch(TARANMOS.supabaseUrl + "/functions/v1/site-chat", { method: "POST",
        headers: { "Content-Type": "application/json", "apikey": TARANMOS.supabaseKey },
        body: JSON.stringify({ session_id: store.id, message: q, path: location.pathname }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { return d && d.reply ? d : { reply: "Sorry, I couldn't answer that just now. Jusvin can help you directly on WhatsApp.", handoff: true }; })
        .catch(function () { return { reply: "Sorry, I couldn't reach the assistant. Jusvin can help you directly on WhatsApp.", handoff: true }; })
        .then(function (d) {
          wait.remove();
          var m = { role: "bot", content: d.reply, handoff: !!d.handoff, q: q }; store.log.push(m); bubble(m); persist();
          if (d.limited) { inp.disabled = true; go.disabled = true; } else { go.disabled = false; inp.focus(); }
          busy = false;
        });
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); send(inp.value); });
    function toggle(open) {
      panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); document.body.classList.toggle("chat-open", open);
      if (open) { inp.focus(); list.scrollTop = list.scrollHeight; track("chat_open"); } else btn.focus();
    }
    btn.addEventListener("click", function () { toggle(panel.hidden); });
    x.addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) toggle(false); });
  })();

  // Form: redirect to thanks page on this domain
  var rd = document.getElementById("redirect");
  if (rd) rd.value = location.origin + "/thanks/";
})();
