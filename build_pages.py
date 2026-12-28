"""Makes every page except /dash/, /demo/ and /factory/. Run: python3 build_pages.py public"""
import os, sys, json, re, html as _html
from urllib.parse import quote
OUT = sys.argv[1]
WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.03c-.25.69-1.440 1.32-1.99 1.37-.51.05-.99.24-3.33-.69-2.82-1.11-4.6-3.99-4.74-4.18-.14-.18-1.13-1.5-1.13-2.87 0-1.36.71-2.03.97-2.31.25-.28.55-.35.74-.35h.53c.17 0 .4-.06.62.48.25.6.83 2.06.9 2.21.07.15.12.32.02.51-.09.18-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.72 1.19 1.55 1.930 1.06.95 1.96 1.24 2.24 1.38.28.14.44.12.6-.07.17-.19.69-.81.88-1.09.18-.28.37-.23.62-.14.25.09 1.6.76 1.88.9.28.14.46.21.53.32.07.12.07.67-.18 1.36z"/></svg>'
WA_HI = "Hi Jusvin, I saw the TARANMOS website. I sell on Etsy/Instagram/WhatsApp and want to know more."
WA_CHECK = "Hi Jusvin, I'd like a free store check. My shop link is: "
LOGO = ("M68.87890625 16.0546875H77.70703125V40.0H83.72265625V16.0546875H92.53125V10.8984375H68.87890625ZM97.5859375 40.0H104.0703125L106.1796875 33.65234375H117.05859375L119.08984375 40.0H125.75L115.53515625 10.8984375H107.80078125ZM107.80078125 28.84765625 108.796875 25.83984375C109.734375 22.87109375 110.6328125 19.90234375 111.6875 16.2890625C112.72265625 19.90234375 113.62109375 22.87109375 114.51953125 25.83984375L115.49609375 28.84765625ZM132.11328125 40.0H138.12890625V29.82421875H143.40234375C143.421875 29.82421875 143.44140625 29.82421875 143.4609375 29.82421875L148.6171875 40.0H155.0625L149.22265625 28.69140625C152.484375 27.1875 154.41796875 24.296875 154.41796875 20.44921875C154.41796875 14.58984375 150.31640625 10.8984375 143.75390625 10.8984375H132.11328125ZM138.12890625 25.0V15.8984375H143.3828125C146.56640625 15.8984375 148.5390625 17.67578125 148.5390625 20.44921875C148.5390625 23.22265625 146.56640625 25.0 143.40234375 25.0ZM160.13671875 40.0H166.62109375L168.73046875 33.65234375H179.609375L181.640625 40.0H188.30078125L178.0859375 10.8984375H170.3515625ZM170.3515625 28.84765625 171.34765625 25.83984375C172.28515625 22.87109375 173.18359375 19.90234375 174.23828125 16.2890625C175.2734375 19.90234375 176.171875 22.87109375 177.0703125 25.83984375L178.046875 28.84765625ZM194.6640625 40.0H200.6796875V26.50390625C200.6796875 25.25390625 200.66015625 22.7734375 200.54296875 19.7265625C202.18359375 22.67578125 203.66796875 25.1953125 204.5078125 26.5234375L212.984375 40.0H219.33203125V10.8984375H213.3359375V25.29296875C213.3359375 26.5234375 213.35546875 28.92578125 213.43359375 31.171875C212.28125 29.08203125 211.03125 26.875 210.34765625 25.78125L200.9921875 10.8984375H194.6640625ZM227.66796875 40.0H233.56640625V26.171875C233.56640625 24.23828125 233.46875 20.9765625 233.390625 17.890625C234.38671875 21.15234375 235.36328125 24.375 235.96875 26.171875L240.94921875 40.0H245.83203125L250.75390625 26.171875C251.37890625 24.31640625 252.39453125 20.87890625 253.390625 17.48046875C253.3125 20.68359375 253.1953125 24.140625 253.1953125 26.171875V40.0H259.07421875V10.8984375H250.3046875L245.55859375 24.453125C245.03125 26.171875 244.11328125 29.23828125 243.41015625 31.73828125C242.70703125 29.23828125 241.7890625 26.171875 241.2421875 24.453125L236.4375 10.8984375H227.66796875ZM280.203125 40.46875C288.03515625 40.46875 293.93359375 34.7265625 293.93359375 25.46875C293.93359375 16.19140625 288.03515625 10.4296875 280.203125 10.4296875C272.37109375 10.4296875 266.4921875 16.19140625 266.4921875 25.46875C266.4921875 34.6875 272.37109375 40.46875 280.203125 40.46875ZM280.203125 35.15625C275.7109375 35.15625 272.546875 31.640625 272.546875 25.46875C272.546875 19.2578125 275.7109375 15.7421875 280.203125 15.7421875C284.6953125 15.7421875 287.87890625 19.2578125 287.87890625 25.46875C287.87890625 31.640625 284.6953125 35.15625 280.203125 35.15625ZM312.34765625 40.46875C319.515625 40.46875 323.890625 37.01171875 323.890625 31.40625C323.890625 27.03125 321.13671875 24.47265625 314.92578125 23.1640625L312.1328125 22.55859375C308.55859375 21.77734375 307.11328125 20.78125 307.11328125 18.984375C307.11328125 16.85546875 309.203125 15.37109375 312.171875 15.37109375C315.296875 15.37109375 317.34765625 17.0703125 317.5625 19.82421875H323.1875C323.01171875 13.96484375 318.8515625 10.4296875 312.15234375 10.4296875C305.53125 10.4296875 301.09765625 13.984375 301.09765625 19.27734375C301.09765625 23.4375 303.890625 26.11328125 309.65234375 27.36328125L312.71875 28.02734375C316.41015625 28.828125 317.93359375 29.921875 317.93359375 31.796875C317.93359375 34.0625 315.7265625 35.52734375 312.38671875 35.52734375C308.65625 35.52734375 306.41015625 33.65234375 306.33203125 30.44921875H300.53125C300.53125 36.77734375 304.88671875 40.46875 312.34765625 40.46875Z",
        "M73.279052734375 60.129150390625C75.278076171875 60.129150390625 76.446044921875 59.1240234375 76.446044921875 57.65283203125C76.446044921875 56.19287109375 75.2275390625 55.547119140625 73.986572265625 55.24951171875L73.2060546875 55.04736328125C72.526611328125 54.87890625 71.77978515625 54.59814453125 71.77978515625 53.896240234375C71.77978515625 53.26171875 72.3525390625 52.795654296875 73.2958984375 52.795654296875C74.199951171875 52.795654296875 74.806396484375 53.211181640625 74.87939453125 53.92431640625H76.333740234375C76.29443359375 52.526123046875 75.10400390625 51.52099609375 73.318359375 51.52099609375C71.56640625 51.52099609375 70.263671875 52.50927734375 70.263671875 53.986083984375C70.263671875 55.165283203125 71.089111328125 55.872802734375 72.4873046875 56.232177734375L73.436279296875 56.479248046875C74.34033203125 56.715087890625 74.94677734375 56.990234375 74.94677734375 57.6416015625C74.94677734375 58.3603515625 74.256103515625 58.848876953125 73.267822265625 58.848876953125C72.324462890625 58.848876953125 71.57763671875 58.422119140625 71.51025390625 57.54052734375H70.033447265625C70.100830078125 59.19140625 71.33056640625 60.129150390625 73.279052734375 60.129150390625ZM86.234296875 60.1123046875C88.42423828125 60.1123046875 90.069501953125 58.523193359375 90.069501953125 55.822265625C90.069501953125 53.11572265625 88.42423828125 51.52099609375 86.234296875 51.52099609375C84.038740234375 51.52099609375 82.387861328125 53.11572265625 82.387861328125 55.822265625C82.387861328125 58.517578125 84.038740234375 60.1123046875 86.234296875 60.1123046875ZM86.234296875 58.770263671875C84.8641796875 58.770263671875 83.892744140625 57.725830078125 83.892744140625 55.822265625C83.892744140625 53.907470703125 84.8641796875 52.863037109375 86.234296875 52.863037109375C87.59318359375 52.863037109375 88.55900390625 53.90185546875 88.55900390625 55.822265625C88.55900390625 57.7314453125 87.59318359375 58.770263671875 86.234296875 58.770263671875ZM96.32015625 60.0H101.514248046875V58.736572265625H97.819423828125V51.63330078125H96.32015625ZM111.04419921875 60.12353515625C113.082529296875 60.12353515625 114.43580078125 58.88818359375 114.43580078125 57.096923828125V51.63330078125H112.936533203125V56.973388671875C112.936533203125 58.0234375 112.2009375 58.781494140625 111.04419921875 58.781494140625C109.8874609375 58.781494140625 109.151865234375 58.0234375 109.151865234375 56.973388671875V51.63330078125H107.65259765625V57.096923828125C107.65259765625 58.88818359375 108.994638671875 60.12353515625 111.04419921875 60.12353515625ZM120.56853515625 52.896728515625H123.15154296875V60.0H124.650810546875V52.896728515625H127.228203125V51.63330078125H120.56853515625ZM134.8658203125 51.63330078125H133.366552734375V60.0H134.8658203125ZM144.96291015625002 60.1123046875C147.15285156250002 60.1123046875 148.79811523437502 58.523193359375 148.79811523437502 55.822265625C148.79811523437502 53.11572265625 147.15285156250002 51.52099609375 144.96291015625002 51.52099609375C142.76735351562502 51.52099609375 141.11647460937502 53.11572265625 141.11647460937502 55.822265625C141.11647460937502 58.517578125 142.76735351562502 60.1123046875 144.96291015625002 60.1123046875ZM144.96291015625002 58.770263671875C143.59279296875002 58.770263671875 142.62135742187502 57.725830078125 142.62135742187502 55.822265625C142.62135742187502 53.907470703125 143.59279296875002 52.863037109375 144.96291015625002 52.863037109375C146.32179687500002 52.863037109375 147.28761718750002 53.90185546875 147.28761718750002 55.822265625C147.28761718750002 57.7314453125 146.32179687500002 58.770263671875 144.96291015625002 58.770263671875ZM155.04876953125003 60.0H156.57611328125003V55.8447265625C156.57611328125003 55.378662109375 156.52557617187503 54.4970703125 156.46942382812503 53.4638671875C157.03094726562503 54.55322265625 157.34540039062503 55.1484375 157.78338867187503 55.850341796875L160.39447265625003 60.0H162.09588867187503V51.63330078125H160.57416015625003V56.0244140625C160.57416015625003 56.535400390625 160.60785156250003 57.38330078125 160.66400390625003 58.19189453125C160.29901367187503 57.355224609375 159.93402343750003 56.720703125 159.63641601562503 56.243408203125L156.74457031250003 51.63330078125H155.04876953125003ZM171.54722656250004 60.129150390625C173.54625000000004 60.129150390625 174.71421875000004 59.1240234375 174.71421875000004 57.65283203125C174.71421875000004 56.19287109375 173.49571289062504 55.547119140625 172.25474609375004 55.24951171875L171.47422851562504 55.04736328125C170.79478515625004 54.87890625 170.04795898437504 54.59814453125 170.04795898437504 53.896240234375C170.04795898437504 53.26171875 170.62071289062504 52.795654296875 171.56407226562504 52.795654296875C172.46812500000004 52.795654296875 173.07457031250004 53.211181640625 173.14756835937504 53.92431640625H174.60191406250004C174.56260742187504 52.526123046875 173.37217773437504 51.52099609375 171.58653320312504 51.52099609375C169.83458007812504 51.52099609375 168.53184570312504 52.50927734375 168.53184570312504 53.986083984375C168.53184570312504 55.165283203125 169.35728515625004 55.872802734375 170.75547851562504 56.232177734375L171.70445312500004 56.479248046875C172.60850585937504 56.715087890625 173.21495117187504 56.990234375 173.21495117187504 57.6416015625C173.21495117187504 58.3603515625 172.52427734375004 58.848876953125 171.53599609375004 58.848876953125C170.59263671875004 58.848876953125 169.84581054687504 58.422119140625 169.77842773437504 57.54052734375H168.30162109375004C168.36900390625004 59.19140625 169.59874023437504 60.129150390625 171.54722656250004 60.129150390625Z")

import hashlib as _h, os as _os
_here = _os.path.dirname(_os.path.abspath(__file__))
def _hash(*fns):
    h = _h.sha1()
    for fn in fns:
        try: h.update(open(_os.path.join(_here, "public", fn), "rb").read())
        except OSError: pass
    return h.hexdigest()[:8]
CSS_V = _hash("styles.css"); JS_V = _hash("site.js"); ROOM_V = _hash("room/night.js", "room/screens.js", "room/home.js", "room/scene/room.bin", "room/scene/tiles.webp", "room/scene/sun.webp")

SOCIAL = (
  '<div class="social" aria-label="TARANMOS on social media">'
  '<a href="https://www.instagram.com/taranmos_solutions/" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg><span>Instagram</span></a>'
  '<a href="https://www.linkedin.com/company/145551635/" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.6 4.77 6v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z"/></svg><span>LinkedIn</span></a>'
  '<a href="https://www.threads.net/@taranmos_solutions" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M17.5 8.5C16.6 5.6 14.6 4 11.9 4 7.6 4 5 7.1 5 12s2.6 8 6.9 8c3.6 0 6.1-2 6.1-4.9 0-2.5-1.9-3.9-5-3.9-2.3 0-3.7 1-3.7 2.5 0 1.3 1.1 2.2 2.6 2.2 2.6 0 3.8-2 3.6-6.4"/></svg><span>Threads</span></a>'
  '</div>')

def logo(root, first=False):
    # The mark is written into the page once; the footer points back at it.
    art = (f'<symbol id="logo" viewBox="0 0 331 64"><path d="M13 15 30 32 13 49M31 15 48 32 31 49" fill="none" stroke="currentColor" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><path d="{LOGO[0]}" fill="currentColor"/><path d="{LOGO[1]}" fill="currentColor" opacity=".72"/></symbol>') if first else ""
    return f'<a class="logo" href="{root}index.html" aria-label="TARANMOS SOLUTIONS, home"><svg width="186" height="36" viewBox="0 0 331 64" aria-hidden="true">{art}<use href="#logo"/></svg></a>'

# WhatsApp links are written into the pages, so they work before site.js has loaded and without it. One number, kept in site.js.
WHATSAPP = re.search(r'whatsapp:\s*"(\d+)"', open(os.path.join(_here, "public", "site.js")).read()).group(1)
def wa(text): return "https://wa.me/" + WHATSAPP + "?text=" + quote(_html.unescape(text), safe="!~*'()")

def page(path, title, desc, body, active="", noindex=False, ld=None, tone="day", head="", tail=""):
    root = "../" * (path.count("/") + 1) if path else ""
    canon = (path + "/") if path else ""
    robots = '<meta name="robots" content="noindex, follow">\n' if noindex else ""
    ld = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>\n" for x in (ld or []))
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
<meta property="og:image:alt" content="A small store's back room at night, lit by one phone. The night shift for your online store. TARANMOS.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://taranmos.com/og.png">
<meta name="theme-color" content="{'#0B1230' if tone == 'night' else '#DCE5F0'}">
{ld}<link rel="icon" href="{root}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{root}brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{root}brand/apple-touch-icon.png">
<link rel="preload" href="{root}fonts/anek.woff2" as="font" type="font/woff2" crossorigin>
{head}{"" if path else "<noscript><style>.wa-float.tuck { transform: none; opacity: 1; }</style></noscript>"}<link rel="stylesheet" href="{root}styles.css?v={CSS_V}">
<script>document.documentElement.classList.add("js")</script>
</head>
<body class="{tone}">
<a class="sr" href="#main">Skip to content</a>
<header class="site" data-tone="{tone}">
  {logo(root, True)}
  <nav class="top" aria-label="Main">
    <a class="link" href="{root}services/index.html"{cur("services")}>Services</a>
    <a class="link" href="{root}work/index.html"{cur("work")}>Work</a>
    <a class="link" href="{root}index.html#pricing">Pricing</a>
    <a class="link" href="{root}about/index.html"{cur("about")}>About</a>
    <a class="btn btn-wa btn-sm" data-wa="{WA_HI}">{WA}<span>WhatsApp us</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu"><span></span><span></span></button>
  </nav>
  <nav class="mnav" id="mnav" aria-label="Mobile">
    <a href="{root}services/index.html"{cur("services")}>Services</a>
    <a href="{root}work/index.html"{cur("work")}>Work and demos</a>
    <a href="{root}factory/">Factory demo</a>
    <a href="{root}index.html#pricing">Pricing</a>
    <a href="{root}about/index.html"{cur("about")}>About</a>
    <a href="{root}free-store-check/index.html">Free store check</a>
    <a class="btn btn-wa" data-wa="{WA_HI}">{WA}<span>WhatsApp us</span></a>
  </nav>
</header>
<main id="main">
{body}
</main>
<footer class="site" data-tone="night">
  <div class="cols">
    <div class="f-brand">{logo(root)}<p>Automations and websites for small online stores. Founder-led, from Delhi, for sellers in India and worldwide.</p></div>
    <div><b class="f-h">Company</b><ul><li><a href="{root}services/index.html">Services</a></li><li><a href="{root}work/index.html">Work and demos</a></li><li><a href="{root}factory/">Factory demo</a></li><li><a href="{root}index.html#pricing">Pricing</a></li><li><a href="{root}about/index.html">About</a></li></ul></div>
    <div><b class="f-h">Get started</b><ul><li><a data-wa="{WA_CHECK}">WhatsApp us</a></li><li><a href="{root}free-store-check/index.html">Free store check</a></li><li><a href="https://www.fiverr.com/taranmos/automate-order-and-shipping-updates-by-email-sms-and-whatsapp" target="_blank" rel="noopener">Hire us on Fiverr</a></li></ul></div>
    <div><b class="f-h">Follow</b>{SOCIAL}</div>
  </div>
  <div class="legal"><span>© <span data-year>2026</span> TARANMOS SOLUTIONS. Made in India.</span><span class="f-legal"><a href="{root}privacy/index.html">Privacy</a><a href="{root}terms/index.html">Terms</a></span></div>
</footer>
<a class="wa-float{"" if path else " tuck"}" aria-label="Chat on WhatsApp" data-wa="{WA_HI}">{WA}</a>
<script src="{root}site.js?v={JS_V}" defer></script>
{tail}</body>
</html>
'''
    full = os.path.join(OUT, path, "index.html") if path else os.path.join(OUT, "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    html = re.sub(r'data-wa="([^"]*)"', lambda m: f'{m.group(0)} href="{wa(m.group(1))}" target="_blank" rel="noopener"', html)
    html = html.replace('id="est-wa" href="#"', f'id="est-wa" href="{wa("Hi Jusvin, I am looking at the order slip on your site. I need: ")}"')
    open(full, "w").write(html.replace("ROOT__", root))

def arrow(): return '<svg class="go" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
CHECK_WHEN = '<span data-until="2027-01-01" data-then="You get a short video of the three things we would fix first.">Store checks start on 1 January 2027. Message now to hold a place.</span>'

def lamp(k): return f'<div class="lamp" aria-hidden="true"><img src="ROOT__room/bay-{k}-off.webp" width="900" height="1100" loading="lazy" alt=""><img class="lit" src="ROOT__room/bay-{k}.webp" width="900" height="1100" loading="lazy" alt=""></div>'
def room(): return '<img class="far" src="ROOT__room/still-1w.webp" width="1420" height="1000" loading="lazy" alt="">'

STOPS = ["11:46 pm", "11:47 pm", "11:47 pm", "11:48 pm", "11:48 pm", "9:30 am", "9:40 am", "10:15 am"]
CLOTHS = [("ajrakh", "Ajrakh dupatta", "₹1,290"), ("buti", "Buti-print kurta", "₹1,850"), ("jaal", "Jaal-print stole", "₹990")]

HOME = f'''
<section class="story" id="hero" data-tone="night" aria-label="One order, from night to morning">
  <div class="stage">
    <picture class="poster"><source media="(max-width: 860px)" srcset="ROOT__room/still-0-s.webp"><img src="ROOT__room/still-0.webp" width="1420" height="1000" fetchpriority="high" alt="The back room of a small clothes store at night, cut open like a model: a rack of folded block-print cloth, a packing table with a phone, laptop and label printer, a clock at 11:46 and a closed shutter."></picture>
    <canvas data-room="ROOT__room/" aria-hidden="true"></canvas>
    <div class="pin" aria-hidden="true"><p><b>12</b><span class="a">on the shelf</span><span class="b">left, and one kept for Riya</span></p></div>
    <nav class="rail" aria-label="The night, stop by stop"><span class="now" aria-hidden="true"><b>11:46</b> <i>pm</i></span><span class="cue" aria-hidden="true">Scroll to run the night <svg viewBox="0 0 24 24"><path d="M12 4v15M5.5 12.5 12 19l6.5-6.5"/></svg></span><ol>{"".join(f'<li><a href="#s{i}" aria-label="Go to {t}"></a></li>' for i, t in enumerate(STOPS))}</ol></nav>
    <p class="made-up">Example order. The store, the buyer and the numbers are made up.</p>
    <button class="ask3d" type="button" hidden>Load the 3D room (1 MB)</button>
  </div>
  <div class="stop first" id="s0">
    <div class="say">
      <h1><span>The night shift</span> <span>for your</span> <span>online store.</span></h1>
      <p class="lead">TARANMOS builds the automations and websites that small online stores run on. Orders get taken, counted, labelled and answered while you sleep.</p>
      <a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a>
      <p class="fine">{CHECK_WHEN}</p>
      <div class="try"><p>Or be the customer. Pick a cloth and order it.</p>
        <div class="cloths">{"".join(f'<button class="cloth" type="button" data-cloth="{k}" aria-pressed="{"true" if i == 0 else "false"}" style="--c:url(ROOT__room/cloth-{k}.webp)"><i></i><span>{n}<b>{p}</b></span></button>' for i, (k, n, p) in enumerate(CLOTHS))}</div></div>
    </div>
  </div>
  <div class="stop" id="s1"><div class="say"><p class="t">11:47 pm</p><h2>An order lands.</h2><p>Riya in Pune buys the <span data-item>Ajrakh dupatta</span> and pays <span data-price>₹1,290</span> by UPI. You are asleep. The store takes the order and the money without you.</p><p class="made-up">Example order. The store, the buyer and the numbers are made up.</p></div></div>
  <div class="stop" id="s2"><div class="say"><p class="t">11:47 pm</p><h2>The stock counts itself.</h2><p><span data-had>Twelve</span> on shelf <span data-shelf>B2</span> become <span data-left>eleven</span>, on the site and in your list, in the same second. Nobody can buy a piece you no longer have.</p></div></div>
  <div class="stop" id="s3"><div class="say"><p class="t">11:48 pm</p><h2>The label prints.</h2><p>Name, address and PIN code go from the order to the label. Nobody copies them out of a chat at midnight.</p></div></div>
  <div class="stop" id="s4"><div class="say"><p class="t">11:48 pm</p><h2>Riya already knows.</h2><p>She gets the confirmation on WhatsApp, then the tracking link when it ships. Each message goes once, so she never has to ask where her order is.</p></div></div>
  <div class="stop day" id="s5"><div class="say"><p class="t">9:30 am</p><h2>You open the shutter.</h2><p>Fourteen orders came in yesterday. They are paid, counted, labelled and answered. Three are waiting to be packed.</p></div></div>
  <div class="stop pack" id="s6"><div class="say"><p class="t">9:40 am</p><h2>You pack one box.</h2><p>Cloth from shelf <span data-shelf>B2</span>, label from the printer, tape. No software can do this part, and we won't tell you it can.</p></div></div>
  <div class="stop day" id="s7"><div class="say"><p class="t">10:15 am</p><h2>The courier takes it.</h2><p>That was one order, from a sleeping owner to a parcel at the door.</p></div></div>
</section>

<section class="jobs" id="how-it-runs" data-tone="day">
  <h2>One order. Ten&nbsp;jobs. You&nbsp;did&nbsp;one.</h2>
  <ol>
    <li><time>11:46 pm</time><s>Show the right stock</s><i>the store</i></li>
    <li><time>11:47 pm</time><s>Take the money</s><i>the store</i></li>
    <li><time>11:47 pm</time><s>Write the order down</s><i>the order list</i></li>
    <li><time>11:47 pm</time><s>Take one off the count</s><i>the stock list</i></li>
    <li><time>11:48 pm</time><s>Copy out the address</s><i>the courier link</i></li>
    <li><time>11:48 pm</time><s>Print the label</s><i>the printer</i></li>
    <li><time>11:48 pm</time><s>Thank the customer</s><i>WhatsApp</i></li>
    <li><time>9:30 am</time><s>Add up yesterday</s><i>the dashboard</i></li>
    <li class="yours"><time>9:40 am</time><b>Pack the box</b><i>you</i></li>
    <li><time>10:15 am</time><s>Send the tracking link</s><i>WhatsApp</i></li>
  </ol>
  <p class="after">This night is close to our Growth package. You can also start with one job, the one that eats most of your day. <a href="#pricing">See the packages</a></p>
</section>

<section class="build" id="services" data-tone="night">
  <div class="head"><h2>Five things we build.</h2><p>Each one works alone. Together they share one list, so nothing gets typed twice.</p></div>
  <div class="bays">{"".join(f"""
    <article class="bay{' on' if i == 0 else ''}"><div class="pic" aria-hidden="true"><img src="ROOT__room/bay-{k}-off.webp" width="900" height="1100" loading="lazy" alt=""><img class="lit" src="ROOT__room/bay-{k}.webp" width="900" height="1100" loading="lazy" alt=""></div><h3><button type="button" aria-expanded="{'true' if i == 0 else 'false'}">{n}</button></h3><p>{d}</p></article>""" for i, (k, n, d) in enumerate([
      ("store", "Online store", "Your own store on your own account. UPI, cards and buyers abroad. Etsy and Instagram keep running beside it."),
      ("whatsapp", "WhatsApp updates", "Confirmed, shipped, delivered. Sent through the official WhatsApp Business platform, once, to people who said yes."),
      ("stock", "Orders and stock", "Every order in one list, stock by size and colour, and a warning before you sell what you don't have."),
      ("numbers", "Your day in numbers", "Orders, money taken and boxes still to pack, on one screen that fits your phone."),
      ("custom", "Custom tools", "GST invoices, wholesale price lists, customer records. If you do it by hand today, we can probably build it.")]))}
  </div>
  <p class="more"><a href="ROOT__services/index.html">What each one includes {arrow()}</a></p>
</section>

<section class="proof" id="examples" data-tone="day">
  <div class="head"><h2>We have no famous logos to show you. So touch the work.</h2></div>
  <div class="real">
    <div><h3>A stock system in daily use</h3><p>We built it for a parts manufacturer. Parts are scanned in, scanned out to production, and checked against what is on the rack, every day. The screen shows sample data, and the company's name stays private.</p><a class="btn btn-line" href="ROOT__work/index.html">See how it works</a></div>
    <img src="ROOT__img/stock-issue.webp" width="476" height="491" loading="lazy" alt="Issue screen of the stock system: ring terminal 6mm, 2,500 pieces in store, 30 typed on the keypad to issue.">
  </div>
  <div class="two">
    <a class="demo" href="ROOT__demo/"><img src="ROOT__img/demo-store.webp" width="1200" height="816" loading="lazy" alt="The demo store: hand block-printed clothes on sale, with prices in rupees."><h3>Order from a demo store {arrow()}</h3><p>Shop as a buyer, pay with a test card, then open the owner's side and send the WhatsApp updates.</p></a>
    <a class="demo" id="factory" href="ROOT__factory/"><img src="ROOT__img/factory-1200.webp" srcset="ROOT__img/factory-720.webp 720w, ROOT__img/factory-1200.webp 1200w" sizes="(max-width: 860px) 92vw, 46vw" width="1200" height="816" loading="lazy" alt="The 3D factory demo: a small factory with three racks of parts bins, power presses and a loading bay."><h3>Walk into a 3D store room {arrow()}</h3><p>For factories. Issue a few bearings and watch the count change. Two minutes, in English or Hinglish.</p></a>
  </div>
</section>

<section class="days" id="process" data-tone="day">
  <div class="head"><h2>Live in 21 days.</h2><p>You keep selling the whole time. The days start once we have your products, photos and logins.</p></div>
  <ol class="cal" aria-hidden="true">{"".join(f'<li class="{"plan" if d < 4 else "make" if d < 19 else "live"}"><b>{d}</b></li>' for d in range(1, 22))}</ol>
  <dl>
    <div><dt>Before</dt><dd><b>Free store check</b>Send your link. Get a short video of what is costing you sales.</dd></div>
    <div><dt>Day 1 to 3</dt><dd><b>Plan and fixed price</b>A 15-minute call, then the scope and the price in writing.</dd></div>
    <div><dt>Day 4 to 18</dt><dd><b>We build</b>Store, WhatsApp, orders, dashboard. You approve each part.</dd></div>
    <div><dt>Day 19 to 21</dt><dd><b>Test order, then launch</b>We place a real test order together, then you go live.</dd></div>
    <div><dt>After</dt><dd><b>Free fixes</b>Report a defect within 7 days of handover and we fix it free. Revision rounds can be used for 14 days.</dd></div>
  </dl>
  <p class="risk"><b>Pay 50% to start. Pay the rest only when your store is live and a test order has gone through.</b> We are a new agency, so we take the risk, not you.</p>
</section>

<section class="price" id="pricing" data-tone="day">
  <div class="head"><h2>Tick what you need. The price comes in writing.</h2><p>One fixed price before we start. Your store platform's own plan is paid by you directly, never through us.</p></div>
  <form class="est" id="estimator" onsubmit="return false">
    <fieldset><legend class="sr">What do you need?</legend>
      <label class="opt"><input type="checkbox" value="store" data-label="Store, up to 50 products" checked><span>Online store, set up or cleaned up<small>up to 50 products</small></span></label>
      <label class="opt"><input type="checkbox" value="whatsapp" data-label="WhatsApp order notifications" checked><span>WhatsApp order messages</span></label>
      <label class="opt"><input type="checkbox" value="big" data-label="Up to 500 products"><span>More than 50 products<small>up to 500</small></span></label>
      <label class="opt"><input type="checkbox" value="speed" data-label="Checkout and speed fixes"><span>Checkout and speed fixes</span></label>
      <label class="opt"><input type="checkbox" value="dashboard" data-label="Order status dashboard"><span>Order dashboard and WhatsApp automation</span></label>
      <label class="opt"><input type="checkbox" value="custom" data-label="Custom tool"><span>A custom tool<small>invoices, customer records, wholesale</small></span></label>
    </fieldset>
    <div class="slip-out"><div class="slot" aria-hidden="true"></div>
      <div class="slip" aria-live="polite">
        <p class="s-top"><b>Your order slip</b><span id="est-plan">Suggested package</span></p>
        <ul id="est-list"></ul>
        <p class="s-plan" id="est-range">Starter</p>
        <p class="s-note" id="est-usd">Priced on a 15-minute call.</p>
        <a class="btn btn-wa" id="est-wa" href="#" target="_blank" rel="noopener">{WA}Send this slip to Jusvin</a>
        <p class="s-note">Not a quote. Your scope and fixed price come in writing after the call.</p>
      </div>
    </div>
  </form>
  <div class="packs">
    <div><h3>Starter</h3><p class="for">Your own store, set up or cleaned up, with WhatsApp updates.</p><ul class="ticks"><li>Store setup or cleanup, up to 50 products</li><li>Payments in India and abroad</li><li>WhatsApp order notifications</li><li>1 revision round</li></ul><a class="ask" data-wa="Hi Jusvin, I'm interested in the Starter package. My shop link is: ">Ask about Starter {arrow()}</a></div>
    <div><h3>Growth</h3><p class="for">A bigger store plus the system to run it.</p><ul class="ticks"><li>Everything in Starter</li><li>Up to 500 products</li><li>Checkout and speed fixes</li><li>Orders, inventory and status dashboard</li><li>Shipping and courier set up</li><li>WhatsApp automation</li><li>2 revision rounds</li></ul><a class="ask" data-wa="Hi Jusvin, I'm interested in the Growth package. My shop link is: ">Ask about Growth {arrow()}</a></div>
    <div><h3>Custom</h3><p class="for">Tools built for the way your business works.</p><ul class="ticks"><li>Invoices and GST</li><li>Customer records</li><li>Wholesale and B2B price lists</li><li>2 revision rounds</li></ul><a class="ask" data-wa="Hi Jusvin, I need something custom for my business. Here's what I do: ">Describe what you need {arrow()}</a></div>
  </div>
  <p class="fine">Every package is a one-time setup, priced on a 15-minute call and fixed in writing before we start.</p>
</section>

<section class="who" id="founder" data-tone="day">
  <!-- PHOTO: when Jusvin sends one, save it as public/jusvin.jpg and put <img src="ROOT__jusvin.jpg" alt="Jusvin, founder of TARANMOS"> above the name -->
  <blockquote>I'll look at your shop myself and tell you what's costing you sales, in your language. If we're not the right fit, I'll say so.</blockquote>
  <div class="by"><p><b>Jusvin</b>Founder, Delhi</p><p>TARANMOS is a four-person team. You deal with the founder from the first message to launch day, with no account managers in between. Replies come within 24 hours, usually the same day.</p><a class="btn btn-wa" data-wa="{WA_HI}">{WA}Message Jusvin</a></div>
</section>

<section class="faq" data-tone="day">
  <h2>Things sellers ask us</h2>
  <div>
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

<section class="last" id="final-cta" data-tone="night">
  <div class="say">
    <h2><span data-clock-line>It is night again somewhere.</span> Who is looking after your orders?</h2>
    <p>Send your shop link and get a free 60-second store check. No pitch unless you ask. {CHECK_WHEN}</p>
    <div class="ctas"><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a><a class="btn btn-line" href="ROOT__free-store-check/index.html">Use a form instead</a></div>
  </div>
  <div class="room"><img src="ROOT__room/still-1w.webp" width="1420" height="1000" loading="lazy" alt="The same back room at night. The phone on the table is lit by a new order."></div>
</section>
'''

SERVICES = f'''
<section class="top" data-tone="night">
  <div class="say"><h1>Everything your store runs on, connected.</h1><p class="lead">Start with one piece. Add the rest when it makes sense. An order is typed once and shows up everywhere.</p><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a></div>
  <div class="view"><img src="ROOT__room/view-rack.webp" width="1400" height="1000" fetchpriority="high" alt="Three shelves of folded block-print cloth under strip lights, each pile with its own shelf label."></div>
</section>
<section class="lines" data-tone="day">
  <article id="store"><h2>Online store</h2><div><p>A store on your own account: product pages, size and colour options, payments in India and abroad, shipping rates by country, and a checkout that works on phones. Etsy and Instagram keep running alongside it.</p><p class="fits">Start here if you only sell through a marketplace or in DMs.</p></div>{lamp("store")}</article>
  <article id="whatsapp"><h2>WhatsApp automation</h2><div><p>Order confirmed, shipped with tracking, delivered: sent automatically through the official WhatsApp Business platform, only to customers who opted in. Built so the same message never goes out twice.</p><p class="fits">Start here if "where is my order?" fills your day.</p></div>{lamp("whatsapp")}</article>
  <article id="operations"><h2>Orders and inventory</h2><div><p>Every order in one list, whatever channel it came from. Stock levels by size and colour, low-stock alerts, and no more overselling.</p><p class="fits">Start here if you have sold something you no longer had.</p></div>{lamp("stock")}</article>
  <article id="dashboard"><h2>Business dashboard</h2><div><p>Today's orders, revenue, messages sent and what is waiting to ship, on one screen that works on your phone.</p><p class="fits">Start here if you find out how the week went on Sunday night.</p></div>{lamp("numbers")}</article>
  <article id="custom"><h2>Custom tools</h2><div><p>Invoices and GST, customer records, wholesale price lists, export rules by country. If your business does it by hand today, we can probably build it.</p><p class="fits">Start here if no ready-made app fits. For a factory store room, <a href="ROOT__factory/">try the 3D demo</a>.</p></div>{lamp("custom")}</article>
</section>
<section class="close" data-tone="night"><div><h2>Not sure where to start?</h2><p>Send your shop link. We'll tell you the first thing worth fixing, free.</p><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a></div>{room()}</section>
'''

WORK = f'''
<section class="top work" data-tone="night">
  <div class="say"><h1>A stock system a parts manufacturer uses every day.</h1><p class="lead">Parts are scanned in, scanned out to production, and checked against what is on the rack each time.</p>
    <ul class="ticks"><li>Scan or type the item code, then the quantity</li><li>Every item has a rack address</li><li>Every issue is checked against the count in store</li></ul>
    <div class="ctas"><a class="btn btn-wa" data-wa="Hi Jusvin, I saw the stock system on your Work page. I want to know if it can work for my store room.">{WA}Ask about my store room</a><a class="btn btn-line" href="ROOT__factory/">Try it in 3D</a></div>
    <p class="fine">The screen shows sample data. We keep the company's name private.</p></div>
  <div class="view screen"><img src="ROOT__img/stock-issue.webp" width="476" height="491" fetchpriority="high" alt="Issue screen of the stock system: ring terminal 6mm, 2,500 pieces in store, 30 typed on the keypad to issue."></div>
</section>
<section class="proof" data-tone="day">
  <div class="head"><h2>Two demos you can use yourself.</h2><p>Both are samples we built, not clients. The brand, products, orders and stock in them are made up.</p></div>
  <div class="two">
    <a class="demo" href="ROOT__demo/"><img src="ROOT__img/demo-store.webp" width="1200" height="816" alt="The demo store: hand block-printed clothes on sale, with prices in rupees."><h3>The demo store {arrow()}</h3><p>Shop as a buyer from London or Dubai, check out with a test card, then open the seller dashboard and send the WhatsApp updates. No money is taken.</p></a>
    <a class="demo" href="ROOT__factory/"><img src="ROOT__img/factory-1200.webp" srcset="ROOT__img/factory-720.webp 720w, ROOT__img/factory-1200.webp 1200w" sizes="(max-width: 860px) 92vw, 46vw" width="1200" height="816" alt="The 3D factory demo: a small factory with three racks of parts bins, power presses and a loading bay."><h3>The 3D store room {arrow()}</h3><p>Issue a few bearings and watch the count change, in English or Hinglish, with a voice. It works on your phone, with nothing to install.</p></a>
  </div>
</section>
<section class="close" data-tone="night"><div><h2>Want this for your shop?</h2><p>Tell us what you sell and where. We'll say honestly if it fits.</p><a class="btn btn-wa" data-wa="Hi Jusvin, I saw the demo. Can this work for my shop? My link is: ">{WA}Can this work for my shop?</a></div>{room()}</section>
'''

ABOUT = f'''
<section class="top" data-tone="night">
  <div class="say"><h1>Good sellers deserve real systems.</h1><p class="lead">We're a four-person team from Delhi. We started TARANMOS because we kept seeing talented makers with real sales running their whole business from a phone full of DMs.</p><a class="btn btn-wa" data-wa="{WA_HI}">{WA}Talk to Jusvin</a></div>
  <div class="view"><img src="ROOT__room/view-phone.webp" width="1400" height="1000" fetchpriority="high" alt="A phone on a packing table at night, showing a new order."></div>
</section>
<section class="lines" data-tone="day">
  <article><h2>What we do</h2><div><p>We build the store, the WhatsApp updates and the tools behind them, and we explain every step in plain words, wherever you are. You talk to the founder from the first message to launch day.</p></div></article>
  <article><h2>How we work</h2><div><ul class="ticks"><li>Fixed price, written before we start</li><li>You own everything: store, data, customer list</li><li>Every demo is labelled, and we never fake results</li><li>Second payment only after launch</li></ul></div></article>
  <article><h2>Who you talk to</h2><div><p>Jusvin, founder. Replies come within 24 hours, usually the same day.</p></div></article>
</section>
<section class="close" data-tone="night"><div><h2>Send your shop link.</h2><p>{CHECK_WHEN}</p><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a></div>{room()}</section>
'''

FORM = f'''
<section class="formpage" data-tone="day">
  <div class="say"><h1>Free 60-second store check</h1>
    <p class="lead">Tell us where you sell. You'll get a short screen-recorded video of the three things we'd fix first.</p>
    <p class="fine">{CHECK_WHEN}</p>
    <p>Rather chat? <a data-wa="{WA_CHECK}">Message us on WhatsApp</a>.</p></div>
  <form class="lead-form" action="https://api.web3forms.com/submit" method="POST">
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
    <button class="btn btn-main" type="submit">Send my request</button>
  </form>
</section>
'''

THANKS = f'''
<section class="top" data-tone="night">
  <div class="say"><h1>Got it. Thank you.</h1><p class="lead">Jusvin will look at your shop and send your store check on WhatsApp. {CHECK_WHEN}</p><a class="btn btn-line" href="ROOT__demo/">Try the demo store meanwhile</a></div>
  <div class="view"><img src="ROOT__room/view-phone.webp" width="1400" height="1000" alt="A phone on a packing table at night, showing a new order."></div>
</section>
'''

PRIVACY = '''
<section class="prose" data-tone="day">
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
</section>
'''

TERMS = '''
<section class="prose" data-tone="day">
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
</section>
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

ROOM = f'''<script src="room/screens.js?v={ROOM_V}" defer></script>
<script src="room/night.js?v={ROOM_V}" defer></script>
<script src="room/home.js?v={ROOM_V}" defer></script>
'''
page("", "Automations and websites for small online stores · TARANMOS", "Your online store takes the order, counts the stock, prints the label and messages the customer while you sleep. Fixed price, live in 21 days.", HOME, ld=[ORG, WEBSITE, FAQ], tone="night", tail=ROOM)
page("services", "Online store, WhatsApp automation and dashboards · TARANMOS", "Online store, WhatsApp order automation, orders and inventory, business dashboards and custom tools for sellers in India and worldwide.", SERVICES, "services", tone="night")
page("work", "Work: a stock system in daily use, and a demo store · TARANMOS", "A barcode stock system used every day at a parts manufacturer, and a demo textile store where you can place a test order and send the WhatsApp updates.", WORK, "work", tone="night")
page("about", "About · Founder-led team in Delhi, India · TARANMOS", "A four-person, founder-led team based in Delhi, India, building online stores and WhatsApp order systems for sellers worldwide.", ABOUT, "about", tone="night")
page("free-store-check", "Free store check for Etsy and Instagram sellers · TARANMOS", "Send your Etsy or Instagram link and get a free 60-second video of three things costing you sales.", FORM)
page("thanks", "Thank you · TARANMOS SOLUTIONS", "We got your request.", THANKS, noindex=True, tone="night")
page("privacy", "Privacy · TARANMOS SOLUTIONS", "How TARANMOS SOLUTIONS handles your details.", PRIVACY)
page("terms", "Terms · TARANMOS SOLUTIONS", "How TARANMOS SOLUTIONS works: refunds, prices, payments, revisions, timeline and ownership.", TERMS)
print("built")

