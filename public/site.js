/* TARANMOS SOLUTIONS — the ONLY file to edit for contact details and prices. */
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
  // Packages (one-time setup). Set 7 Dec 2026. Standard prices, not introductory.
  plans: {
    starter: { name: "Starter", inr: "₹24,999", usd: "$349" },
    growth:  { name: "Growth",  inr: "₹59,999", usd: "$799" },
    custom:  { name: "Custom build", inr: "₹1,20,000 – ₹4,00,000", usd: "$1,500 – $5,000" }
  }
};

(function () {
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
    if (!TARANMOS.supabaseUrl || !TARANMOS.supabaseKey || location.protocol.indexOf("http") !== 0 || location.pathname.indexOf("/dash") === 0) return;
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

  // WhatsApp links
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    var msg = a.getAttribute("data-wa") || "Hi TARANMOS";
    a.href = "https://wa.me/" + TARANMOS.whatsapp + "?text=" + encodeURIComponent(msg);
    a.target = "_blank"; a.rel = "noopener";
  });
  document.querySelectorAll("input[name='access_key']").forEach(function (i) { i.value = TARANMOS.web3formsKey; });
  document.querySelectorAll("[data-year]").forEach(function (y) { y.textContent = new Date().getFullYear(); });

  // Header border on scroll
  var hdr = document.querySelector("header.site");
  if (hdr) addEventListener("scroll", function () { hdr.classList.toggle("scrolled", scrollY > 8); }, { passive: true });
  // Phone menu: one button, closes on link tap, Escape or a tap outside.
  var mb = document.querySelector(".menu-btn"), mnav = document.getElementById("mnav");
  if (mb && mnav && hdr) {
    var setMenu = function (open) { hdr.classList.toggle("menu-open", open); mb.setAttribute("aria-expanded", open); mb.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
    mb.addEventListener("click", function () { setMenu(!hdr.classList.contains("menu-open")); });
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && hdr.classList.contains("menu-open")) { setMenu(false); mb.focus(); } });
    document.addEventListener("click", function (e) { if (hdr.classList.contains("menu-open") && !hdr.contains(e.target)) setMenu(false); });
  }

  // Motion pass: count-up numbers, staggered reveals, hero tilt, scroll progress.
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm) {
    document.querySelectorAll(".hero .kpi > div").forEach(function (el) {
      var txt = el.textContent, m = txt.match(/^(\D*)([\d,]+)(\D*)$/);
      if (!m) return;
      var end = parseInt(m[2].replace(/,/g, ""), 10), t0 = null, dur = 1200;
      var fmt = function (n) { return m[2].indexOf(",") > -1 ? n.toLocaleString("en-IN") : String(n); };
      el.textContent = m[1] + "0" + m[3];
      var step = function (ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = m[1] + fmt(Math.round(end * e)) + m[3]; if (k < 1) requestAnimationFrame(step); };
      setTimeout(function () { requestAnimationFrame(step); }, 500);
    });
    var groups = new Map();
    document.querySelectorAll(".reveal").forEach(function (el) {
      var p = el.parentNode, i = groups.get(p) || 0; groups.set(p, i + 1);
      if (i) el.style.transitionDelay = Math.min(i, 5) * 80 + "ms";
      if (i) el.addEventListener("transitionend", function () { el.style.transitionDelay = ""; }, { once: true });
    });
    var stage = document.querySelector(".hero .stage");
    if (stage && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      var hero = document.querySelector(".hero");
      hero.addEventListener("mousemove", function (e) {
        var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        stage.style.transform = "perspective(1200px) rotateY(" + (x * 4).toFixed(2) + "deg) rotateX(" + (-y * 3).toFixed(2) + "deg)";
      });
      hero.addEventListener("mouseleave", function () { stage.style.transform = ""; });
      stage.addEventListener("animationend", function () { stage.style.animation = "none"; });
    }
    var bar = document.createElement("div"); bar.className = "scroll-prog"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
    var tick = false;
    addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; tick = false; }); }, { passive: true });
  }

  // Timeline line length: from the centre of the first dot to the centre of the last one.
  var sizeTimelines = function () {
    document.querySelectorAll(".timeline").forEach(function (tl) {
      var st = tl.querySelectorAll(".tstep"); if (st.length < 2) return;
      var a = st[0].getBoundingClientRect(), b = st[st.length - 1].getBoundingClientRect();
      var len = matchMedia("(max-width:900px)").matches ? b.top - a.top : b.left - a.left;
      tl.style.setProperty("--tl-len", Math.max(0, Math.round(len)) + "px");
      var t = tl.getBoundingClientRect(); tl.style.setProperty("--tl-start", Math.round(a.top - t.top) + "px");
    });
  };
  sizeTimelines(); addEventListener("resize", sizeTimelines); addEventListener("load", sizeTimelines);

  // Timeline: steps light up as the line reaches them, then a highlight walks through them.
  if (!calm && "IntersectionObserver" in window) document.querySelectorAll(".timeline").forEach(function (tl) {
    var steps = [].slice.call(tl.querySelectorAll(".tstep")); if (!steps.length) return;
    tl.classList.add("tl-anim");
    var cur = -1, paused = false, timer = null;
    var setCur = function (i) { steps.forEach(function (s, k) { s.classList.toggle("cur", k === i); }); cur = i; };
    tl.addEventListener("mouseenter", function () { paused = true; setCur(-1); });
    tl.addEventListener("mouseleave", function () { paused = false; });
    var ob = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; ob.disconnect();
      // One clock drives both the line and the dots: a dot fills the moment the line's head reaches its centre.
      var fill = tl.querySelector(".fill"), dur = 2600, t0 = null, n = steps.length;
      var ease = function (k) { return -(Math.cos(Math.PI * k) - 1) / 2; };
      tl.classList.add("in", "js-fill"); steps[0].classList.add("lit"); setCur(0);
      var frame = function (ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur), e = ease(k);
        var len = parseFloat(getComputedStyle(tl).getPropertyValue("--tl-len")) || 0;
        var vert = matchMedia("(max-width:900px)").matches;
        fill.style.width = vert ? "2px" : (len * e) + "px"; fill.style.height = vert ? (len * e) + "px" : "2px";
        for (var i = 1; i < n; i++) if (e >= i / (n - 1) - 0.002 && !steps[i].classList.contains("lit")) { steps[i].classList.add("lit"); setCur(i); }
        if (k < 1) { requestAnimationFrame(frame); return; }
        fill.style.width = ""; fill.style.height = ""; tl.classList.remove("js-fill");
        setTimeout(function () {
          tl.classList.add("done"); setCur(-1);
          timer = setInterval(function () { if (!paused && !document.hidden) setCur((cur + 1) % steps.length); }, 2200);
        }, 500);
      };
      requestAnimationFrame(frame);
    }, { threshold: .4 });
    ob.observe(tl);
  });

  // Reveal on scroll
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .15 }) : null;
  document.querySelectorAll(".reveal,.timeline:not(.tl-anim)").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });

  // Before / after slider
  document.querySelectorAll(".ba").forEach(function (ba) {
    var r = ba.querySelector("input[type=range]");
    var ll = ba.querySelector(".ba-label.l"), lr = ba.querySelector(".ba-label.r"), last = 50;
    function set() {
      var v = +r.value; ba.style.setProperty("--pos", v + "%");
      if (ll) ll.style.opacity = v < 14 ? 0 : 1; if (lr) lr.style.opacity = v > 86 ? 0 : 1;
      // A tiny tap of vibration when the line crosses the middle or hits an edge (Android phones only).
      if (ba.classList.contains("dragging") && navigator.vibrate && ((last - 50) * (v - 50) < 0 || ((v <= 2 || v >= 98) && last > 2 && last < 98))) navigator.vibrate(8);
      last = v;
    }
    r.addEventListener("input", set); set();
    var stopSweep = false;
    var grab = function () { stopSweep = true; ba.classList.add("touched", "dragging"); };
    var drop = function () { ba.classList.remove("dragging"); };
    r.addEventListener("pointerdown", grab); r.addEventListener("touchstart", grab, { passive: true }); r.addEventListener("keydown", function () { stopSweep = true; ba.classList.add("touched"); });
    addEventListener("pointerup", drop); addEventListener("touchend", drop); addEventListener("pointercancel", drop);
    var calmBA = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sweep = function () {
      // One gentle demo sweep so people see it can be dragged: 50 -> 78 -> 22 -> 50.
      var pts = [50, 78, 22, 50], seg = 700, t0 = null;
      var ease = function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
      var step = function (ts) {
        if (stopSweep) return; if (!t0) t0 = ts;
        var t = (ts - t0) / seg, i = Math.floor(t);
        if (i >= pts.length - 1) { r.value = 50; set(); return; }
        r.value = pts[i] + (pts[i + 1] - pts[i]) * ease(t - i); set(); requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var go = function () {
      ba.classList.add("live");
      ba.querySelectorAll(".mess div").forEach(function (d, i) { d.style.transitionDelay = i * 140 + "ms"; });
      ba.querySelectorAll(".after-grid .row").forEach(function (d, i) { d.style.transitionDelay = 300 + i * 110 + "ms"; });
      if (!calmBA) setTimeout(sweep, 1400);
      setTimeout(function () { ba.querySelectorAll(".mess div,.after-grid .row").forEach(function (d) { d.style.transitionDelay = ""; }); }, 2000);
    };
    if (calmBA || !("IntersectionObserver" in window)) { ba.classList.add("live"); }
    else { var bo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { bo.disconnect(); go(); } }, { threshold: .45 }); bo.observe(ba); }
  });

  // Example tabs
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = box.querySelectorAll(".tab"), panes = box.querySelectorAll(".ex");
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); });
        panes.forEach(function (p) { p.classList.remove("on"); });
        t.setAttribute("aria-selected", "true"); panes[i].classList.add("on");
      });
    });
  });

  // Until real prices are set: show "fixed quote" instead of placeholders, hide the estimator.
  if (!TARANMOS.pricesConfirmed) {
    document.querySelectorAll(".plan .amt .ph").forEach(function (el) { el.parentNode.textContent = "Fixed quote"; });
    document.querySelectorAll(".plan .from").forEach(function (el) { if (el.textContent.indexOf("from") > -1) el.textContent = "one-time setup, fixed in writing after a call"; });
    document.querySelectorAll(".ticks .ph").forEach(function (el) { el.parentNode.textContent = "Online store with your products"; });
    var e0 = document.getElementById("estimator"); if (e0) e0.style.display = "none";
  }

  // Estimator: maps what the seller ticks to a package price.
  var est = TARANMOS.pricesConfirmed ? document.getElementById("estimator") : null;
  if (est) {
    var out = document.getElementById("est-range"), list = document.getElementById("est-list"),
        planEl = document.getElementById("est-plan"), usdEl = document.getElementById("est-usd");
    function calc() {
      var picked = {}, names = [];
      est.querySelectorAll("input[type=checkbox]:checked").forEach(function (c) { picked[c.value] = true; names.push(c.dataset.label); });
      var P = TARANMOS.plans;
      var plan = !names.length ? null : picked.custom ? P.custom : (picked.big || picked.speed || picked.dashboard) ? P.growth : P.starter;
      out.textContent = plan ? plan.inr : "Pick what you need";
      if (planEl) planEl.textContent = plan ? plan.name + " · one-time setup" : "Estimated one-time setup";
      if (usdEl) usdEl.textContent = plan ? "GST extra where applicable · " + plan.usd + " outside India" : "";
      list.textContent = names.length ? names.join(" + ") : "Nothing selected yet";
      var wa = document.getElementById("est-wa");
      if (wa) {
        var msg = "Hi Jusvin, I used the estimator on your site" + (plan ? " (" + plan.name + ")" : "") + ". I need: " + (names.join(", ") || "not sure yet") + ". My shop link is: ";
        wa.href = "https://wa.me/" + TARANMOS.whatsapp + "?text=" + encodeURIComponent(msg);
      }
    }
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
    document.body.appendChild(btn); document.body.appendChild(panel);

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
