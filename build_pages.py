import os, sys, json, re, html as _html
OUT = sys.argv[1]
WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.03c-.25.69-1.440 1.32-1.99 1.37-.51.05-.99.24-3.33-.69-2.82-1.11-4.6-3.99-4.74-4.18-.14-.18-1.13-1.5-1.13-2.87 0-1.36.71-2.03.97-2.31.25-.28.55-.35.74-.35h.53c.17 0 .4-.06.62.48.25.6.83 2.06.9 2.21.07.15.12.32.02.51-.09.18-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.72 1.19 1.55 1.930 1.06.95 1.96 1.24 2.24 1.38.28.14.44.12.6-.07.17-.19.69-.81.88-1.09.18-.28.37-.23.62-.14.25.09 1.6.76 1.88.9.28.14.46.21.53.32.07.12.07.67-.18 1.36z"/></svg>'
WA_HI = "Hi Jusvin, I saw the TARANMOS website. I sell on Etsy/Instagram/WhatsApp and want to know more."
WA_CHECK = "Hi Jusvin, I'd like a free store check. My shop link is: "

import hashlib as _h, os as _os
_here = _os.path.dirname(_os.path.abspath(__file__))
def _hash(fn):
    try: return _h.sha1(open(_os.path.join(_here, "public", fn), "rb").read()).hexdigest()[:8]
    except OSError: return "0"
ASSET_V = _hash("styles.css") + _hash("site.js")[:4]

SOCIAL = (
  '<div class="social" aria-label="TARANMOS on social media">'
  '<a href="https://www.instagram.com/taranmos_solutions/" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg><span>Instagram</span></a>'
  '<a href="https://www.linkedin.com/company/145551635/" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.6 4.77 6v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z"/></svg><span>LinkedIn</span></a>'
  '<a href="https://www.threads.net/@taranmos_solutions" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M17.5 8.5C16.6 5.6 14.6 4 11.9 4 7.6 4 5 7.1 5 12s2.6 8 6.9 8c3.6 0 6.1-2 6.1-4.9 0-2.5-1.9-3.9-5-3.9-2.3 0-3.7 1-3.7 2.5 0 1.3 1.1 2.2 2.6 2.2 2.6 0 3.8-2 3.6-6.4"/></svg><span>Threads</span></a>'
  '</div>')

def page(path, title, desc, body, active="", noindex=False, ld=None):
    root = "../" * (path.count("/") + 1) if path else ""
    canon = (path + "/") if path else ""
    robots = '<meta name="robots" content="noindex, follow">\n' if noindex else ""
    ld = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>\n" for x in (ld or []))
    R = root
    def cur(name): return ' aria-current="page"' if name == active else ''
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}<link rel="canonical" href="https://taranmos.com/{canon}">
<meta property="og:site_name" content="TARANMOS SOLUTIONS">
<meta property="og:locale" content="en_IN">
<meta property="og:type" content="website">
<meta property="og:url" content="https://taranmos.com/{canon}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://taranmos.com/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="TARANMOS SOLUTIONS: You built the brand. We build the system it runs on.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://taranmos.com/og.png">
<meta name="theme-color" content="#F8F4EC">
{ld}<link rel="icon" href="{root}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{root}brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{root}brand/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}styles.css?v={ASSET_V}">
</head>
<body>
<a class="sr" href="#main">Skip to content</a>
<div class="thread"></div>
<header class="site">
  <div class="wrap">
    <a class="logo" href="{root}index.html"><img src="{root}brand/taranmos-logo.svg" alt="TARANMOS SOLUTIONS" width="186" height="36"></a>
    <nav class="top" aria-label="Main">
      <a class="link" href="{root}services/index.html"{cur("services")}>Services</a>
      <a class="link" href="{root}work/index.html"{cur("work")}>Work</a>
      <a class="link" href="{root}index.html#pricing">Pricing</a>
      <a class="link" href="{root}about/index.html"{cur("about")}>About</a>
      <a class="btn btn-wa btn-sm" data-wa="{WA_HI}">{WA}<span>WhatsApp us</span></a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu"><span></span><span></span></button>
    </nav>
  </div>
  <nav class="mnav" id="mnav" aria-label="Mobile">
    <a href="{root}services/index.html"{cur("services")}>Services</a>
    <a href="{root}work/index.html"{cur("work")}>Work &amp; demo</a>
    <a href="{root}factory/">Factory demo</a>
    <a href="{root}index.html#pricing">Pricing</a>
    <a href="{root}about/index.html"{cur("about")}>About</a>
    <a href="{root}free-store-check/index.html">Free store check</a>
  </nav>
</header>
<main id="main">
{body}
</main>
<footer class="site">
  <div class="wrap">
    <div class="cols">
      <div class="f-brand"><a class="logo" href="{root}index.html"><img src="{root}brand/taranmos-logo-white.svg" alt="TARANMOS SOLUTIONS" width="186" height="36"></a><p>We build the systems growing brands run on: store, WhatsApp, orders, dashboards and custom tools.</p><p class="f-meta">Founder-led · Delhi, India · Sellers worldwide</p></div>
      <div><b class="f-h">Company</b><ul><li><a href="{root}services/index.html">Services</a></li><li><a href="{root}work/index.html">Work &amp; demo</a></li><li><a href="{root}factory/">Factory demo</a></li><li><a href="{root}index.html#pricing">Pricing</a></li><li><a href="{root}about/index.html">About</a></li></ul></div>
      <div><b class="f-h">Get started</b><ul><li><a data-wa="{WA_CHECK}">WhatsApp us</a></li><li><a href="{root}free-store-check/index.html">Free store check</a></li><li><a href="https://www.fiverr.com/taranmos/automate-order-and-shipping-updates-by-email-sms-and-whatsapp" target="_blank" rel="noopener">Hire us on Fiverr ↗</a></li></ul></div>
      <div><b class="f-h">Follow</b>{SOCIAL}</div>
    </div>
    <div class="legal"><span>© <span data-year></span> TARANMOS SOLUTIONS · Made in India</span><span class="f-legal"><a href="{root}privacy/index.html">Privacy</a><a href="{root}terms/index.html">Terms</a></span></div>
  </div>
</footer>
<a class="wa-float" aria-label="Chat on WhatsApp" data-wa="{WA_HI}">{WA.replace('currentColor','#fff')}</a>
<script src="{root}site.js?v={ASSET_V}" defer></script>
</body>
</html>
'''
    full = os.path.join(OUT, path, "index.html") if path else os.path.join(OUT, "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    html = html.replace("ROOT__", root)
    open(full, "w").write(html)

PIPE = '''
<div class="pipe" aria-label="Demo: one order flows from store to dashboard to WhatsApp">
  <div class="node"><span class="badge-demo">Demo</span><h4>1 · Your store</h4><p>Customer buys, from India or abroad.</p>
    <div class="wcard"><div class="prod"><div class="swatch"></div><div><b>Chikan kurta</b><br><span class="mono">₹2,450</span><br><span style="color:#777;font-size:12px">Ships worldwide</span></div></div><div class="buy">Buy now</div></div>
    <span class="pipe-link"></span></div>
  <div class="node"><span class="badge-demo">Demo</span><h4>2 · Your dashboard</h4><p>Order lands in seconds. No notebook.</p>
    <div class="wcard"><span style="color:#777">Today's revenue</span><div class="big">₹38,450</div>
      <div class="mini fadein"><span>#1042 · Toronto</span><b style="color:#1F8A4C">New</b></div>
      <div class="mini"><span>#1041 · Pune</span><span>Shipped</span></div></div>
    <span class="pipe-link"></span></div>
  <div class="node"><span class="badge-demo">Demo</span><h4>3 · Customer's WhatsApp</h4><p>Updates go out by themselves. Once, never twice.</p>
    <div class="chat"><div class="bub">Hi Aisha 👋 Order <b>#1042</b> confirmed.</div><div class="bub">Your order has shipped 📦 <span style="color:#0a7cff">Track your parcel →</span></div></div></div>
</div>'''

HOME = f'''
<section class="hero" id="hero">
  <div class="wrap grid">
    <div>
      <p class="eyebrow">For sellers who already sell · India &amp; worldwide</p>
      <h1>You built the brand.<br>We build the <em>system</em> it runs on.</h1>
      <p class="lead">Your own online store, WhatsApp messages that keep every customer updated automatically, and one dashboard for orders and revenue. Built around how you sell. Live in 21 days.</p>
      <div class="ctas">
        <a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a>
        <a class="btn btn-ghost" href="#how-it-runs">See it working ↓</a>
      </div>
      <p class="hero-alt">Run a factory? <a href="ROOT__factory/">Try the 3D store room demo →</a></p>
      <div class="founder"><div class="av">J<!-- PHOTO: replace J with <img src="jusvin.jpg" alt="Jusvin"> --></div><div><b>Jusvin</b>, founder · answers every message personally<br>Replies within 24 hours, usually the same day</div></div>
      <div class="chips"><span class="chip">Online store</span><span class="chip">WhatsApp automation</span><span class="chip">Orders &amp; inventory</span><span class="chip">Dashboard</span><span class="chip">Custom tools</span></div>
    </div>
    <div class="stage" aria-label="Demo animation: an order arrives, the dashboard updates, and WhatsApp updates are sent">
      <div class="dash">
        <div class="top"><b style="color:var(--ink)">Today · Demo Textiles</b><span class="badge-demo">Demo</span></div>
        <div class="kpis">
          <div class="kpi"><small>Orders</small><div>14</div><span class="up">▲ live</span></div>
          <div class="kpi"><small>Revenue</small><div>₹38,450</div></div>
          <div class="kpi"><small>WA sent</small><div>27</div></div>
        </div>
        <div class="bars"><span style="height:35%"></span><span style="height:52%"></span><span style="height:44%"></span><span style="height:63%"></span><span style="height:58%"></span><span style="height:71%"></span><span></span></div>
        <div class="orders">
          <div class="orow new"><span><code>#1042</code> Chikan kurta · Toronto</span><span class="st">Shipped</span></div>
          <div class="orow"><span><code>#1041</code> Silk dupatta · Pune</span><span class="st">Delivered</span></div>
          <div class="orow"><span><code>#1040</code> Anarkali set · London</span><span class="st">Delivered</span></div>
        </div>
      </div>
      <div class="phone"><div class="screen"><div class="wnote"><b>WhatsApp</b> · Demo Textiles: Order #1042 confirmed</div><div class="wnote n2"><b>WhatsApp</b> · Demo Textiles: Your order has shipped 📦</div>
        <div class="wabar"><div class="pic">DT</div><div><b>Demo Textiles</b><br><span style="opacity:.8;font-size:11px">Business account</span></div></div>
        <div class="msgs"><div class="typing"><span></span><span></span><span></span></div>
          <div class="bub b1">Hi Aisha 👋 Order <b>#1042</b> is confirmed. We'll message you when it ships.<small>10:41</small></div>
          <div class="bub b2">Good news, your order has shipped 📦<span class="track">Track your parcel →</span><small>10:42</small></div>
        </div>
      </div></div>
      <div class="live-tag"><span class="dot"></span>Live demo · not a real customer</div>
    </div>
  </div>
</section>

<div class="proof"><div class="wrap">
  <span>Your store, on your own account</span><span>Official WhatsApp Business platform</span><span>Your customer data stays yours</span><span>Fixed price, in writing</span><span>Talk to the founder, not a call centre</span>
</div></div>

<section class="block dark" id="how-it-runs">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">How it runs</p>
      <h2>One order. Three places. <em>Zero typing.</em></h2>
      <p class="lead">This is the system running on our demo textile store. Yours would follow the same flow, shaped around your products.</p>
    </div>
    {PIPE}
    <div class="pipe-foot"><span>Demo store built by TARANMOS · not a real customer</span><a class="btn btn-light btn-sm" href="ROOT__demo/">Try the live demo →</a></div>
  </div>
</section>

<section class="block alt" id="factory">
  <div class="wrap fac">
    <a class="fac-shot reveal" href="ROOT__factory/"><img src="ROOT__img/factory-1200.webp" srcset="ROOT__img/factory-720.webp 720w, ROOT__img/factory-1200.webp 1200w" sizes="(max-width:900px) 92vw, 660px" width="1200" height="816" loading="lazy" alt="The 3D demo: a small factory with three racks of parts bins, power presses and a loading bay. One bin is yellow because it is running low."><span class="fac-go">Open the 3D demo</span></a>
    <div class="reveal">
      <p class="eyebrow">For factories</p>
      <h2>The register says one number. <em>The rack says another.</em></h2>
      <p class="lead">We also build barcode stock systems for small manufacturers. Walk into a 3D store room, issue a few bearings and watch the count change.</p>
      <ul class="ticks"><li>Two minutes, in English or Hinglish, with a voice</li><li>Works on your phone, nothing to install</li><li>The stock in it is made up</li></ul>
      <p class="fac-note">The same kind of tool runs every day at a parts manufacturer.</p>
      <div class="ctas"><a class="btn btn-fac" href="ROOT__factory/">Try the factory demo</a><a class="btn btn-ghost" data-wa="Hi Jusvin, I saw the factory demo on your website. I run a factory and want to know more.">Ask about my factory</a></div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">The problem</p>
      <h2>Your sales are real. The setup around them <em>isn't yours.</em></h2>
    </div>
    <div class="grid3">
      <div class="card reveal"><div class="num">01</div><h3>The marketplace owns your buyer</h3><p>Every sale pays fees, and the customer belongs to the platform. You can't freely bring past buyers back for a new collection.</p></div>
      <div class="card reveal"><div class="num">02</div><h3>Orders get lost in DMs</h3><p>Prices, UPI screenshots and addresses spread over a hundred chats. One slow reply and the buyer moves on.</p></div>
      <div class="card reveal"><div class="num">03</div><h3>"Where is my order?" all day</h3><p>Typing tracking numbers one customer at a time takes hours you could spend making product.</p></div>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">Before and after</p>
      <h2>Drag to see the difference.</h2>
    </div>
    <div class="ba reveal" style="--pos:50%">
      <span class="ba-label l">Before</span><span class="ba-label r">After</span>
      <div class="ba-pane ba-before">
        <div class="mess">
          <div>Hi, price of the blue kurta?</div><div>₹2,450 ma'am 🙏</div>
          <div>Size L available? Ship to Canada?</div><div>Yes, sending details…</div>
          <div>Paid. Screenshot attached</div><div>Which order was this? 😅</div>
          <div>Any update on my order??</div>
        </div>
        <div class="note">Order book<br>Riya – L – paid? ✔<br>Aisha – Toronto – ship Mon<br>??? – screenshot – check</div>
      </div>
      <div class="ba-pane ba-after">
        <div class="after-grid">
          <div class="row"><span>Today's orders</span><b>14</b></div>
          <div class="row"><span>#1042 · Aisha · Toronto</span><span class="pill-s ok">Paid · Shipped</span></div>
          <div class="row"><span>#1041 · Riya · Pune</span><span class="pill-s ok">Delivered</span></div>
          <div class="row"><span>WhatsApp updates sent</span><b>27 · auto</b></div>
          <div class="row"><span>Low stock: Blue kurta L</span><span class="pill-s warn">2 left</span></div>
        </div>
      </div>
      <div class="ba-handle"></div>
      <label class="sr" for="ba-range">Compare before and after</label>
      <input id="ba-range" type="range" min="0" max="100" value="50">
    </div>
  </div>
</section>

<section class="block" id="services">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">What we build</p>
      <h2>Start with the store. <em>Add what your business needs.</em></h2>
      <p class="lead">Every piece connects to the others, so information is typed once and shows up everywhere.</p>
    </div>
    <div class="bento">
      <div class="tile wide reveal"><span class="tag">Start here</span><h3>Your own online store</h3><p>A store on your own account with your products, payments that work in India and abroad, and shipping rates by country.</p>
        <div class="ui"><div class="ui-box"><div class="ui-row"><span>Checkout · UPI, cards, international</span><span class="pill-s ok">Live</span></div><div class="ui-row"><span>Shipping · India + international</span><span class="pill-s ok">Set</span></div></div></div></div>
      <div class="tile wide reveal"><span class="tag">Most asked</span><h3>WhatsApp automation</h3><p>Order confirmed, shipped, delivered: customers get updates on WhatsApp automatically, with their consent.</p>
        <div class="ui"><div class="ui-box"><div class="ui-row"><span>"Your order has shipped 📦"</span><span class="pill-s ok">Sent ✓✓</span></div><div class="ui-row"><span>Duplicate messages</span><b>0</b></div></div></div></div>
      <div class="tile reveal"><span class="tag">Operations</span><h3>Orders &amp; inventory</h3><p>Every order and stock level in one list. Low-stock alerts before you oversell.</p></div>
      <div class="tile reveal"><span class="tag">Clarity</span><h3>Business dashboard</h3><p>Today's orders, revenue and messages on one screen, on your phone.</p></div>
      <div class="tile reveal"><span class="tag">Made for you</span><h3>Custom tools</h3><p>Invoices and GST, customer records, wholesale price lists, whatever your business runs on.</p></div>
      <div class="tile reveal" style="grid-column:1/-1"><h3>Not sure what you need?</h3><p>Send your shop link. We'll tell you the one thing worth fixing first, free.</p><div style="margin-top:10px"><a class="btn btn-wa btn-sm" data-wa="{WA_CHECK}">{WA}Ask on WhatsApp</a></div></div>
    </div>
  </div>
</section>

<section class="block alt" id="examples">
  <div class="wrap" data-tabs>
    <div class="section-head reveal">
      <p class="eyebrow">Built around you</p>
      <h2>Same system. <em>Shaped to how you sell.</em></h2>
      <p class="lead">Three example sellers (illustrations, not clients) and what we'd build for each.</p>
    </div>
    <div class="tabs" role="tablist">
      <button class="tab" role="tab" aria-selected="true">Etsy jewellery seller</button>
      <button class="tab" role="tab" aria-selected="false">Instagram kurti brand</button>
      <button class="tab" role="tab" aria-selected="false">WhatsApp pickle seller</button>
    </div>
    <div class="ex on">
      <div class="who"><small>Example · Jaipur</small><h3>Sells silver jewellery on Etsy, mostly to the US</h3><ul><li>Pays marketplace fees on every sale</li><li>Can't freely contact repeat buyers</li><li>No store of their own</li></ul></div>
      <div class="sysflow">
        <div class="sys"><div class="ic">1</div><div><b>Own store with USD pricing</b><span>Etsy stays open; repeat buyers get a reason to order direct.</span></div></div>
        <div class="sys"><div class="ic">2</div><div><b>International shipping + tracking</b><span>Rates by country, tracking sent automatically.</span></div></div>
        <div class="sys"><div class="ic">3</div><div><b>Customer list you own</b><span>New-collection messages to past buyers who opted in.</span></div></div>
      </div>
    </div>
    <div class="ex">
      <div class="who"><small>Example · Lucknow</small><h3>Sells chikankari kurtis through Instagram DMs</h3><ul><li>Every order typed by hand in DMs</li><li>Payment screenshots get mixed up</li><li>"Is my order shipped?" all day</li></ul></div>
      <div class="sysflow">
        <div class="sys"><div class="ic">1</div><div><b>Store linked from Instagram bio</b><span>Followers order and pay in one go.</span></div></div>
        <div class="sys"><div class="ic">2</div><div><b>WhatsApp updates on every order</b><span>Confirmed, shipped, delivered: sent by themselves.</span></div></div>
        <div class="sys"><div class="ic">3</div><div><b>Size-wise stock tracking</b><span>No more selling a size that's out of stock.</span></div></div>
      </div>
    </div>
    <div class="ex">
      <div class="who"><small>Example · Andhra Pradesh</small><h3>Sells homemade pickles over WhatsApp</h3><ul><li>Orders and UPI on WhatsApp only</li><li>Some products can't be shipped to some countries</li><li>No record of who ordered what</li></ul></div>
      <div class="sysflow">
        <div class="sys"><div class="ic">1</div><div><b>Simple store with country rules</b><span>Products that can't go abroad are blocked at checkout.</span></div></div>
        <div class="sys"><div class="ic">2</div><div><b>Order list + invoices</b><span>Every order recorded, GST invoice made automatically.</span></div></div>
        <div class="sys"><div class="ic">3</div><div><b>WhatsApp order updates</b><span>Customers stop asking; you stop typing.</span></div></div>
      </div>
    </div>
  </div>
</section>

<section class="block" id="process">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">How we work</p>
      <h2>Live in 21 days. <em>You keep selling the whole time.</em></h2>
    </div>
    <div class="timeline"><span class="fill"></span>
      <div class="tstep"><div class="when">Day 0</div><h3>Free store check</h3><p>Send your link. Get a short video of what's costing you sales.</p></div>
      <div class="tstep"><div class="when">Day 1–3</div><h3>Plan &amp; fixed price</h3><p>A 15-minute call, then scope and price in writing.</p></div>
      <div class="tstep"><div class="when">Day 4–18</div><h3>We build</h3><p>Store, WhatsApp, orders, dashboard. You approve each part.</p></div>
      <div class="tstep"><div class="when">Day 19–21</div><h3>Test order, launch</h3><p>We place a real test order together, then you go live.</p></div>
      <div class="tstep"><div class="when">After</div><h3>Free fixes</h3><p>Report any defect within 7 days of handover and we fix it free. Revision rounds can be used for 14 days.</p></div>
    </div>
  </div>
</section>

<section class="block alt" id="pricing">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">Pricing</p>
      <h2>A fixed price, <em>written down before we start.</em></h2>
      <p class="lead">Your store platform's plan is paid by you directly, never through us.</p>
    </div>
    <div class="price-grid">
      <div class="plan reveal"><h3>Starter</h3><span class="from">one-time setup · up to 50 products</span><div class="amt amt-call">Priced on a 15-minute call</div><span class="usd">Fixed in writing before we start · India &amp; worldwide</span><p style="color:var(--muted);margin:0">Your own store, set up or cleaned up, with WhatsApp updates.</p>
        <ul class="ticks"><li>Store setup or cleanup, up to 50 products</li><li>Payments in India &amp; abroad</li><li>WhatsApp order notifications</li><li>1 revision round</li></ul>
        <a class="btn btn-ghost" data-wa="Hi Jusvin, I'm interested in the Starter package. My shop link is: ">Ask about Starter</a></div>
      <div class="plan featured reveal"><h3>Growth</h3><span class="from">one-time setup · up to 500 products</span><div class="amt amt-call">Priced on a 15-minute call</div><span class="usd">Fixed in writing before we start · India &amp; worldwide</span><p style="color:var(--muted);margin:0">A bigger store plus the system to run it.</p>
        <ul class="ticks"><li>Everything in Starter</li><li>Up to 500 products</li><li>Checkout &amp; speed fixes</li><li>Order status dashboard</li><li>Orders &amp; inventory set up</li><li>Shipping &amp; courier set up</li><li>WhatsApp automation</li><li>2 revision rounds</li></ul>
        <a class="btn btn-wa" data-wa="Hi Jusvin, I'm interested in the Growth package. My shop link is: ">{WA}Ask about Growth</a></div>
      <div class="plan reveal"><h3>Custom</h3><span class="from">custom build</span><div class="amt amt-call">Scoped on a call</div><span class="usd">Fixed in writing before we start · India &amp; worldwide</span><p style="color:var(--muted);margin:0">Tools built for your exact business. Fixed price after a call.</p>
        <ul class="ticks"><li>Invoices &amp; GST</li><li>Customer records (CRM)</li><li>Wholesale / B2B price lists</li><li>2 revision rounds</li></ul>
        <a class="btn btn-ghost" data-wa="Hi Jusvin, I need something custom for my business. Here's what I do: ">Describe what you need</a></div>
    </div>

    <form class="est reveal" id="estimator" onsubmit="return false">
      <fieldset>
        <legend>What do you need?</legend>
        <label class="opt"><input type="checkbox" value="store" data-label="Store, up to 50 products" checked> Online store, set up or cleaned up <small>up to 50 products</small></label>
        <label class="opt"><input type="checkbox" value="whatsapp" data-label="WhatsApp order notifications" checked> WhatsApp order notifications</label>
        <label class="opt"><input type="checkbox" value="big" data-label="Up to 500 products"> More than 50 products <small>up to 500</small></label>
        <label class="opt"><input type="checkbox" value="speed" data-label="Checkout and speed fixes"> Checkout &amp; speed fixes</label>
        <label class="opt"><input type="checkbox" value="dashboard" data-label="Order status dashboard"> Order status dashboard &amp; WhatsApp automation</label>
        <label class="opt"><input type="checkbox" value="custom" data-label="Custom tool"> A custom tool (invoices, CRM, wholesale…)</label>
      </fieldset>
      <div class="est-out" aria-live="polite">
        <small style="color:#C3C9E6" id="est-plan">Suggested package</small>
        <div class="range" id="est-range">–</div>
        <p id="est-list"></p>
        <p id="est-usd"></p>
        <p>Not a quote. Your scope and fixed price come in writing after the call.</p>
        <a class="btn btn-wa" id="est-wa" href="#" target="_blank" rel="noopener">{WA}Send this to Jusvin</a>
      </div>
    </form>

    <div class="promise reveal"><div class="seal">50</div><p><strong>Pay 50% to start. Pay the rest only when your store is live and a test order has gone through.</strong> We're a new agency, so we take the risk, not you.</p></div>
  </div>
</section>

<section class="block" id="founder">
  <div class="wrap founder-block">
    <div class="portrait reveal">J<!-- PHOTO: replace J with <img src="jusvin.jpg" alt="Jusvin, founder of TARANMOS"> --><span class="cap">Jusvin · founder · Delhi</span></div>
    <div class="reveal">
      <p class="eyebrow">Who you'll talk to</p>
      <blockquote>"I'll look at your shop myself and tell you what's costing you sales, in your language. If we're not the right fit, I'll say so."</blockquote>
      <p style="color:var(--muted)">TARANMOS is a four-person team based in Delhi, India, building for sellers in India and around the world. You deal with the founder from the first message to launch day, no account managers in between.</p>
      <div class="team"><span>Jusvin · founder &amp; your contact</span><span>+ a team of three builders</span></div>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap" style="max-width:820px">
    <div class="section-head center reveal"><p class="eyebrow">Questions</p><h2>Things sellers ask us</h2></div>
    <details><summary>Do I have to stop selling on Etsy or Instagram?</summary><p>No. Keep them running. Your own store is where repeat buyers and followers can order directly, without marketplace fees on every sale.</p></details>
    <details><summary>Will my own store get traffic?</summary><p>Honestly, not by magic. At first, traffic comes from people who already know you: followers, past buyers and WhatsApp contacts. We make it easy for them to order.</p></details>
    <details><summary>Who owns the store and the data?</summary><p>You do. It's on your own account with the store platform, in your name. If you stop working with us, the store, products and customer list stay with you.</p></details>
    <details><summary>Can customers abroad pay and get updates?</summary><p>Yes. We set up international payments and shipping rates, and WhatsApp updates reach customers in other countries too.</p></details>
    <details><summary>Will WhatsApp messages cost me money?</summary><p>Meta charges small per-message fees for some business messages. We show you the expected cost before launch, and you pay Meta directly.</p></details>
    <details><summary>I don't have time to learn software.</summary><p>That's the point. Orders arrive in one place and updates go out by themselves. We walk you through everything on a call, in your language.</p></details>
    <details><summary>Why trust a new agency?</summary><p>Fair question. You talk to the founder, the price is fixed in writing, and you pay the second half only after launch. Watch the demo to see the system working first.</p></details>
    <details><summary>What if I want changes later?</summary><p>Your package includes revision rounds (1 on Starter, 2 on Growth and custom builds), usable within 14 days of handover. Defects you report within 7 days of handover are fixed free. After that, small changes are charged by the task, and you always get the price before we start.</p></details>
  </div>
</section>

<section class="block" id="final-cta">
  <div class="wrap">
    <div class="final reveal">
      <h2>Send your shop link.<br><em>Get a free 60-second store check.</em></h2>
      <p class="lead" style="margin:0 auto;max-width:52ch">Store checks start on 1 January 2027. Send your link now to get a place in the queue: you'll get a short video of the three things we'd fix first. No pitch unless you ask.</p>
      <div class="ctas"><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a><a class="btn btn-ghost" href="ROOT__free-store-check/index.html">Prefer a form?</a></div>
    </div>
  </div>
</section>
'''

SERVICES = f'''
<section class="block">
  <div class="wrap">
    <div class="section-head"><p class="eyebrow">Services</p><h1>Everything your business runs on, <em>connected.</em></h1><p class="lead">Start with one piece. Add the rest when it makes sense. Every service connects to the others.</p></div>
    <div class="grid2">
      <div class="card" id="store"><span class="badge-demo" style="background:var(--indigo-soft);color:var(--indigo)">Start here</span><h3 style="margin-top:12px">Online store</h3><p>A store on your own account: product pages, size and colour options, payments in India and abroad, shipping rates by country, and a checkout that works on phones. Etsy and Instagram keep running alongside it.</p></div>
      <div class="card" id="whatsapp"><h3>WhatsApp automation</h3><p>Order confirmed, shipped with tracking, delivered: sent automatically through the official WhatsApp Business platform, only to customers who opted in. Built so the same message never goes out twice.</p></div>
      <div class="card" id="operations"><h3>Orders &amp; inventory</h3><p>Every order in one list, whatever channel it came from. Stock levels by size and colour, low-stock alerts, and no more overselling.</p></div>
      <div class="card" id="dashboard"><h3>Business dashboard</h3><p>Today's orders, revenue, messages sent and what's waiting to ship, on one screen that works on your phone.</p></div>
      <div class="card" id="custom" style="grid-column:1/-1"><h3>Custom tools</h3><p>Invoices and GST, customer records, wholesale price lists, export rules by country. If your business does it by hand today, we can probably build it.</p></div>
    </div>
    <div class="final" style="margin-top:48px"><h2>Not sure where to start?</h2><p class="lead" style="margin:0 auto">Send your shop link. We'll tell you the first thing worth fixing, free.</p><div class="ctas"><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a></div></div>
  </div>
</section>
'''

WORK = f'''
<section class="block">
  <div class="wrap fac">
    <div class="fac-shot" style="background:var(--indigo);padding:36px 36px 0"><img src="ROOT__img/stock-issue.webp" width="476" height="491" style="max-width:400px;margin:0 auto;border-radius:14px 14px 0 0" alt="Issue screen of the stock system: ring terminal 6mm, 2,500 pieces in store, 30 typed on the keypad to issue."></div>
    <div>
      <p class="eyebrow">In daily use</p>
      <h1 style="font-size:clamp(34px,4.2vw,54px)">A stock system a parts manufacturer uses every day.</h1>
      <p class="lead">Parts are scanned in, scanned out to production, and checked against what is on the rack each time.</p>
      <ul class="ticks"><li>Scan or type the item code, then the quantity</li><li>Every item has a rack address</li><li>Every issue is checked against the count in store</li></ul>
      <p class="fac-note">The screen shows sample data. We keep the company's name private.</p>
      <div class="ctas"><a class="btn btn-fac" href="ROOT__factory/">Try it in the 3D factory demo</a><a class="btn btn-ghost" data-wa="Hi Jusvin, I saw the stock system on your Work page. I want to know if it can work for my store room.">Ask about my store room</a></div>
    </div>
  </div>
</section>
<section class="block alt">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:0"><span class="badge-demo">Demo store, not a client</span><h2 style="margin-top:14px">The full online store system, running on a <em>demo textile store.</em></h2><p class="lead">We built a sample ethnic-wear store to show exactly how everything connects, and you can click through it. The brand, products and orders are test data.</p></div>
  </div>
</section>
<section class="block dark">
  <div class="wrap">
    <div style="max-width:900px;margin:0 auto 48px;border-radius:24px;border:1px solid rgba(255,255,255,.2);padding:36px 28px;text-align:center"><span class="badge-demo">Live demo</span><h2 style="color:#fff;margin:14px 0 8px">Try it yourself: place a test order.</h2><p style="color:#C3C9E6;max-width:56ch;margin:0 auto 20px">Shop as a buyer from London or Dubai, check out with a test card, then open the seller dashboard and send the WhatsApp updates. Flip <b style="color:#fff">Before / After</b> to see what changes. No money is taken.</p><a class="btn btn-light" href="ROOT__demo/">Open the demo store →</a></div>
    {PIPE}
  </div>
</section>
<section class="block">
  <div class="wrap" style="text-align:center"><h2>Want this for your shop?</h2><div class="ctas" style="justify-content:center"><a class="btn btn-wa" data-wa="Hi Jusvin, I saw the demo. Can this work for my shop? My link is: ">{WA}Can this work for my shop?</a></div></div>
</section>
'''

ABOUT = f'''
<section class="block">
  <div class="wrap founder-block">
    <div class="portrait">J<span class="cap">Jusvin · founder · Delhi</span></div>
    <div>
      <p class="eyebrow">About TARANMOS</p>
      <h1>Great sellers deserve <em>real systems</em>, not just Instagram pages.</h1>
      <p class="lead">We're a four-person team from Delhi, India. We started TARANMOS because we kept seeing talented makers with real sales running their whole business from a phone full of DMs.</p>
      <p style="color:var(--muted)">We build the store, the WhatsApp updates and the tools behind them, and we explain every step in plain words, wherever you are. You talk to the founder from the first message to launch day.</p>
      <h3 style="margin-top:28px">How we work</h3>
      <ul class="ticks"><li>Fixed price, written before we start</li><li>You own everything: store, data, customer list</li><li>Every demo is labelled; we never fake results</li><li>Second payment only after launch</li></ul>
      <a class="btn btn-wa" data-wa="{WA_HI}">{WA}Talk to Jusvin</a>
    </div>
  </div>
</section>
'''

FORM = f'''
<section class="block">
  <div class="wrap" style="max-width:660px">
    <p class="eyebrow">Free, no obligation</p>
    <h1>Free 60-second <em>store check</em></h1>
    <p class="lead">Tell us where you sell. Store checks start on 1 January 2027, and you'll get a short screen-recorded video of the three things we'd fix first. Rather chat? <a data-wa="{WA_CHECK}">Message us on WhatsApp</a>.</p>
    <form class="lead-form" style="margin-top:28px" action="https://api.web3forms.com/submit" method="POST">
      <input type="hidden" name="access_key" value="">
      <input type="hidden" name="subject" value="New free store check request · TARANMOS website">
      <input type="hidden" name="from_name" value="TARANMOS website">
      <input type="hidden" name="redirect" value="" id="redirect">
      <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off">
      <label>Your name <input name="name" required autocomplete="name"></label>
      <label>Shop or Instagram link <span class="hint">Etsy shop, Instagram page, or current website</span><input name="shop_link" type="text" required minlength="3" autocomplete="url" placeholder="etsy.com/shop/yourshop or @yourinstagram"></label>
      <label>WhatsApp number <input name="whatsapp" type="tel" required placeholder="+91" autocomplete="tel"></label>
      <label>Email <span class="hint">optional</span><input name="email" type="email" autocomplete="email"></label>
      <label>Roughly how many orders a month?<select name="monthly_orders" required><option value="">Choose one</option><option>Under 20</option><option>20–50</option><option>50–150</option><option>150+</option></select></label>
      <label>What would help most?<select name="interest"><option>Own online store</option><option>WhatsApp order updates</option><option>Orders &amp; inventory</option><option>Something custom</option><option>Not sure yet</option></select></label>
      <label class="consent"><input type="checkbox" name="consent" value="yes" required> <span>I agree that TARANMOS may contact me on WhatsApp or email about this request. I can ask for my details to be deleted at any time (see <a href="ROOT__privacy/index.html">Privacy</a>).</span></label>
      <button class="btn btn-wa" type="submit">Send my request</button>
    </form>
  </div>
</section>
'''

THANKS = '''
<section class="block"><div class="wrap" style="max-width:640px;text-align:center">
<h1>Got it. <em>Thank you.</em></h1><p class="lead" style="margin:0 auto">Jusvin will look at your shop and send your store check on WhatsApp once checks start on 1 January 2027.</p>
<div class="ctas" style="justify-content:center"><a class="btn btn-ghost" href="ROOT__demo/">Try the demo store meanwhile</a></div></div></section>
'''

PRIVACY = '''
<section class="block"><div class="wrap prose">
<h1>Privacy</h1>
<p>Last updated: 6 December 2026. This page explains, in plain language, what TARANMOS SOLUTIONS collects through this website and what we do with it.</p>
<h2>What we collect</h2><p>Only what you type into the free store check form: your name, shop or Instagram link, WhatsApp number, email (optional), rough monthly orders and what you need help with. If you message us on WhatsApp, we see your number and messages there.</p>
<p>We count visits with our own privacy-friendly analytics: which page was opened, which button was tapped, the type of device, the browser language and time zone, and the website you came from. We do not use cookies and do not store your name, phone number, email or IP address with these counts.</p>
<p>If we emailed your company a personal link to our store room demo, that link carries a short code made for your company. For that link we record when it was opened, how long the demo was used, how many times it was tapped, which step was reached and the type of device. We use this only to decide whether and how to follow up with your company. Anything you type into the demo stays in your browser. Ask us and we will delete the record.</p>
<h2>Why we collect it</h2><p>To prepare your free store check and reply to you. We don't sell or rent your details, and we don't add you to bulk marketing lists.</p>
<h2>Who handles it</h2><p>Form entries are delivered to our email by Web3Forms, a form service. The site is hosted on Cloudflare. Only the TARANMOS team sees your details.</p>
<h2>Your consent and your rights</h2><p>You give consent by ticking the box on the form. You can withdraw it at any time, just as easily: message us on WhatsApp or email and ask us to delete your details, and we will. You can also ask what we hold about you. This follows India's Digital Personal Data Protection Act, 2023.</p>
<h2>How long we keep it</h2><p>If we don't end up working together, we delete your form details within 12 months, or sooner if you ask.</p>
<h2>Contact</h2><p>Jusvin, TARANMOS SOLUTIONS · <a data-wa="Hi, I have a privacy request about my details.">WhatsApp</a> · <a href="mailto:contact@taranmos.com">contact@taranmos.com</a></p>
</div></section>
'''

TERMS = '''
<section class="block"><div class="wrap prose">
<h1>Terms</h1>
<p>Last updated: 7 December 2026. This page summarises how we work. Your project's written scope and price, agreed before work starts, is what counts. If the two ever differ, the written scope wins.</p>
<h2>Refunds and cancellations</h2>
<p><strong>Before work starts:</strong> if you cancel before we begin, we refund your first payment in full.</p>
<p><strong>After work starts:</strong> if you cancel part-way, we refund pro-rata for the work not yet delivered, measured against the written scope. We show you the breakdown in writing before anything is final.</p>
<p><strong>If we can't deliver:</strong> if something in the scope doesn't work and we can't fix it, we refund what you paid for that part.</p>
<p>Refunds go back to the account you paid from, once we've both agreed the amount in writing. Money you paid directly to other companies (see below) is refunded by them under their own rules, not by us.</p>
<h2>Scope and price</h2><p>Every project gets a written scope and a fixed price before we begin. Anything outside the scope is quoted separately, and we only do it after you say yes.</p>
<p>Our one-time setup packages: <strong>Starter</strong>, up to 50 products. <strong>Growth</strong>, up to 500 products. <strong>Custom builds</strong>, scoped after a call. The price for your project is the one in your written quote. GST extra where applicable.</p>
<h2>Payments</h2><p>You pay 50% when we start and 50% at launch, once your store is live and a test order has gone through.</p>
<h2>Timeline</h2><p>Most stores go live within 21 days of the first payment. The clock starts once we have your products, photos and the logins we need. Waiting on any of these moves the date by the same number of days.</p>
<h2>Revisions</h2><p>Starter includes 1 revision round. Growth and custom builds include 2. Use them within 14 days of handover, the day your store goes live and we hand over the accounts. New pages, features or tools are quoted separately.</p>
<h2>What you pay others directly</h2><p>Your store platform plan, payment gateway fees, courier charges, WhatsApp message fees from Meta, and any ad spend are paid by you directly to those companies.</p>
<h2>Your part</h2><p>You send accurate product details and only content you have the right to use. You keep your own accounts secure, and we ask you to change shared passwords after handover.</p>
<h2>Ownership</h2><p>Your store, products, content and customer data belong to you. Accounts are created in your name. We only show your store in our work with your written permission.</p>
<h2>Defects</h2><p>If something we built doesn't work as agreed, tell us within 7 days of handover and we fix it free. After that, fixes and small changes are charged by the task, and you get the price before we start.</p>
<h2>Limit of responsibility</h2><p>We're responsible for the work we agreed to do. Our total responsibility for a project is limited to the amount you paid us for it. We're not responsible for outages or rule changes at the store platform, Meta, payment gateways or couriers.</p>
<h2>Contact</h2><p>TARANMOS SOLUTIONS, Delhi, India · <a href="mailto:contact@taranmos.com">contact@taranmos.com</a></p>
</div></section>
'''

# ---- Structured data: only what the pages actually say ----
SITE = "https://taranmos.com/"
ORG = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": SITE + "#org",
  "name": "TARANMOS SOLUTIONS",
  "url": SITE,
  "logo": SITE + "brand/taranmos-icon-512.png",
  "image": SITE + "og.png",
  "description": "Founder-led team in Delhi, India building online stores, WhatsApp order updates, order and inventory tools, dashboards and custom tools for sellers in India and worldwide.",
  "email": "contact@taranmos.com",
  "address": {"@type": "PostalAddress", "addressLocality": "Delhi", "addressCountry": "IN"},
  "areaServed": [{"@type": "Country", "name": "India"}, "Worldwide"],
  "knowsAbout": ["Online stores", "WhatsApp Business automation", "Order and inventory management", "Business dashboards"],
  "sameAs": [
    "https://www.instagram.com/taranmos_solutions/",
    "https://www.linkedin.com/company/145551635/",
    "https://www.threads.net/@taranmos_solutions",
    "https://www.fiverr.com/taranmos/automate-order-and-shipping-updates-by-email-sms-and-whatsapp",
  ],
}
WEBSITE = {"@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "#website",
           "name": "TARANMOS SOLUTIONS", "url": SITE, "inLanguage": "en-IN", "publisher": {"@id": SITE + "#org"}}

def _text(h): return " ".join(_html.unescape(re.sub(r"<[^>]+>", "", h)).split())
# FAQ markup is read from the FAQ on the home page itself, so the two can never drift apart.
FAQ = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
  {"@type": "Question", "name": _text(q), "acceptedAnswer": {"@type": "Answer", "text": _text(a)}}
  for q, a in re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", HOME, re.S)]}
assert len(FAQ["mainEntity"]) >= 5, "FAQ markup lost its questions"

page("", "Online stores and WhatsApp order updates for sellers · TARANMOS", "Your own online store with automatic WhatsApp order updates, for Etsy, Instagram and WhatsApp sellers in India and worldwide. Fixed price, live in 21 days.", HOME, ld=[ORG, WEBSITE, FAQ])
page("services", "Online store, WhatsApp automation and dashboards · TARANMOS", "Online store, WhatsApp order automation, orders and inventory, business dashboards and custom tools for sellers in India and worldwide.", SERVICES, "services")
page("work", "Work: a stock system in daily use, and a demo store · TARANMOS", "A barcode stock system used every day at a parts manufacturer, and a demo textile store where you can place a test order and send the WhatsApp updates.", WORK, "work")
page("about", "About · Founder-led team in Delhi, India · TARANMOS", "A four-person, founder-led team based in Delhi, India, building online stores and WhatsApp order systems for sellers worldwide.", ABOUT, "about")
page("free-store-check", "Free store check for Etsy and Instagram sellers · TARANMOS", "Send your Etsy or Instagram link and get a free 60-second video of three things costing you sales.", FORM)
page("thanks", "Thank you · TARANMOS SOLUTIONS", "We got your request.", THANKS, noindex=True)
page("privacy", "Privacy · TARANMOS SOLUTIONS", "How TARANMOS SOLUTIONS handles your details.", PRIVACY)
page("terms", "Terms · TARANMOS SOLUTIONS", "How TARANMOS SOLUTIONS works: refunds, prices, payments, revisions, timeline and ownership.", TERMS)
open(os.path.join(OUT, "_redirects"), "w").write("")
print("built")
