/* TARANMOS SOLUTIONS — the ONLY file to edit for contact details and prices. */
var TARANMOS = {
  whatsapp: "919582730900",              // Jusvin, confirmed 6 Dec 2026
  web3formsKey: "64da632f-df97-4db2-9256-adad0ff85abd", // Web3Forms public access key (safe to be public)
  // Own analytics (Supabase). Fill both to switch tracking on. The publishable key is safe to be public.
  supabaseUrl: "https://tefldidcwjfeigevanvs.supabase.co",
  supabaseKey: "sb_publishable_ZqnI5Ux0OQmqIXSRqQunGA_2Qu6RJC0",
  pricesConfirmed: false,                 // set true once Jusvin has set real prices below
  // Estimator: one-time setup ranges in ₹ [low, high]. Fill in real numbers, then set pricesConfirmed: true.
  modules: {
    store:     [0, 0],
    whatsapp:  [0, 0],
    orders:    [0, 0],
    dashboard: [0, 0],
    custom:    [0, 0]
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

  // Reveal on scroll
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .15 }) : null;
  document.querySelectorAll(".reveal,.timeline").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });

  // Before / after slider
  document.querySelectorAll(".ba").forEach(function (ba) {
    var r = ba.querySelector("input[type=range]");
    function set() { ba.style.setProperty("--pos", r.value + "%"); }
    r.addEventListener("input", set); set();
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
    document.querySelectorAll(".ticks .ph").forEach(function (el) { el.parentNode.textContent = "Shopify store with your products"; });
    var e0 = document.getElementById("estimator"); if (e0) e0.style.display = "none";
  }

  // Estimator
  var est = TARANMOS.pricesConfirmed ? document.getElementById("estimator") : null;
  if (est) {
    var out = document.getElementById("est-range"), list = document.getElementById("est-list");
    var fmt = function (n) { return "₹" + n.toLocaleString("en-IN"); };
    function calc() {
      var lo = 0, hi = 0, names = [];
      est.querySelectorAll("input[type=checkbox]:checked").forEach(function (c) {
        var m = TARANMOS.modules[c.value]; lo += m[0]; hi += m[1]; names.push(c.dataset.label);
      });
      out.textContent = !names.length ? "Pick what you need" : (TARANMOS.pricesConfirmed ? fmt(lo) + " – " + fmt(hi) : "₹[price range]");
      out.classList.toggle("ph", !TARANMOS.pricesConfirmed);
      list.textContent = names.length ? names.join(" + ") : "Nothing selected yet";
      var wa = document.getElementById("est-wa");
      if (wa) {
        var msg = "Hi Jusvin, I used the estimator on your site. I need: " + (names.join(", ") || "not sure yet") + ". My shop link is: ";
        wa.href = "https://wa.me/" + TARANMOS.whatsapp + "?text=" + encodeURIComponent(msg);
      }
    }
    est.addEventListener("change", calc); calc();
  }

  // Form: redirect to thanks page on this domain
  var rd = document.getElementById("redirect");
  if (rd) rd.value = location.origin + "/thanks/";
})();
