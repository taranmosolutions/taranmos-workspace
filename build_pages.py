"""Makes every page except /dash/, /demo/ and /factory/. Run: python3 build_pages.py public

The site has two modes. Store pages speak to online sellers, /for-factories/ speaks to factories, and a few pages (work, about, legal) belong to both:
those carry both menus and wear the mode the visitor chose last. What each colour means is written at the top of public/styles.css."""
import os, sys, json, re, html as _html
from urllib.parse import quote
OUT = sys.argv[1]
WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.03c-.25.69-1.440 1.32-1.99 1.37-.51.05-.99.24-3.33-.69-2.82-1.11-4.6-3.99-4.74-4.18-.14-.18-1.13-1.5-1.13-2.87 0-1.36.71-2.03.97-2.31.25-.28.55-.35.74-.35h.53c.17 0 .4-.06.62.48.25.6.83 2.06.9 2.21.07.15.12.32.02.51-.09.18-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.72 1.19 1.55 1.930 1.06.95 1.96 1.24 2.24 1.38.28.14.44.12.6-.07.17-.19.69-.81.88-1.09.18-.28.37-.23.62-.14.25.09 1.6.76 1.88.9.28.14.46.21.53.32.07.12.07.67-.18 1.36z"/></svg>'
WA_HI = "Hi Jusvin, I saw the TARANMOS website. I sell on Etsy/Instagram/WhatsApp and want to know more."
WA_CHECK = "Hi Jusvin, I'd like a free store check. My shop link is: "
WA_ROOM = "Hi Jusvin, I saw the factory side of your site. I want to know if it can work for my store room. We make: "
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
CSS_V = _hash("styles.css"); JS_V = _hash("site.js")
_PLAYER = ("room/night.js", "room/screens.js", "room/story.js")
ROOM_V = _hash(*_PLAYER, "room/store.js", "room/scene/room.bin", "room/scene/tiles.webp", "room/scene/prints.webp", "room/scene/sun.webp"); HALL_V = _hash(*_PLAYER, "room/factory.js", "room/factory/scene/room.bin", "room/factory/scene/tiles.webp", "room/factory/scene/prints.webp", "room/factory/scene/sun.webp")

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

# Runs before the first paint: which mode this page wears, and whether a shutter has to open.
EARLY = """(function(d,m){d.classList.add("js");try{if(d.hasAttribute("data-both")){if(localStorage.getItem("side")==="factory")d.setAttribute("data-mode","factory")}else if(d.hasAttribute("data-home"))localStorage.setItem("side",d.getAttribute("data-mode"));m=sessionStorage.getItem("shutter");if(m){sessionStorage.removeItem("shutter");d.classList.add("arriving")}}catch(e){}})(document.documentElement)"""
THEME = {"pink": "#FF2E88", "green": "#12B85F", "violet": "#6A1FD8", "red": "#E3112C", "pale": "#FFC2DC", "ink": "#2A0620"}   # the browser's own bar, on phones
LEGEND = [("pink", "In", "An order or a delivery arrives."), ("violet", "Counted", "The number changes."), ("red", "Out", "Goods leave."), ("green", "Told", "Somebody gets the message."), ("ink", "By hand", "The part people still do.")]
def legend(): return '<ul class="legend" aria-label="What the colours on this site mean">' + "".join(f'<li data-c="{c}"><b>{w}</b> {t}</li>' for c, w, t in LEGEND) + "</ul>"

def page(path, title, desc, body, active="", noindex=False, ld=None, c="pink", head="", tail="", mode="store", both=False, image="og.png", image_alt="A small store's back room at night, lit by one phone. The night shift for your online store. TARANMOS."):
    root = "../" * (path.count("/") + 1) if path else ""
    canon = (path + "/") if path else ""
    robots = '<meta name="robots" content="noindex, follow">\n' if noindex else ""
    ld = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>\n" for x in (ld or []))
    cur = lambda name: ' aria-current="page"' if name and name == active else ''
    home = path in ("", "for-factories"); hall = f"{root}for-factories/"
    # each mode has its own links; pages for both carry both sets, and the stylesheet shows one
    def sides(store, factory):
        if both: return "".join(re.sub(r"<(a|li)\b", lambda m: f'<{m.group(1)} data-side="{k}"', x) for k, x in (("store", store), ("factory", factory)))
        return factory if mode == "factory" else store
    link = lambda href, words, name="", k="link": f'<a class="{k}" href="{href}"{cur(name)}>{words}</a>' if k else f'<a href="{href}"{cur(name)}>{words}</a>'
    top = sides(link(f"{root}services/index.html", "Services", "services") + link(f"{root}work/index.html", "Work", "work") + link(f"{root}index.html#pricing", "Pricing"), link(f"{hall}#does", "What it does") + link(f"{root}factory/", "3D demo") + link(f"{hall}#start", "Start") + link(f"{hall}#price", "Price")) + link(f"{root}about/index.html", "About", "about")
    menu = sides(link(f"{root}services/index.html", "Services", "services", "") + link(f"{root}work/index.html", "Work and demos", "work", "") + link(f"{root}index.html#pricing", "Pricing", "", "") + link(f"{root}free-store-check/index.html", "Free store check", "check", ""), link(f"{hall}#does", "What it does", "", "") + link(f"{root}factory/", "Walk into the 3D demo", "", "") + link(f"{hall}#start", "Running in 7 working days", "", "") + link(f"{hall}#others", "Other software", "", "") + link(f"{hall}#price", "Price", "", "") + link(f"{root}work/index.html", "Work", "work", "")) + link(f"{root}about/index.html", "About", "about", "")
    li = lambda *a: "".join(f"<li>{x}</li>" for x in a)
    company = sides(li(f'<a href="{root}services/index.html">Services</a>', f'<a href="{root}work/index.html">Work and demos</a>', f'<a href="{root}index.html#pricing">Pricing</a>'), li(f'<a href="{hall}">For factories</a>', f'<a href="{root}factory/">3D factory demo</a>', f'<a href="{root}work/index.html">Work</a>')) + li(f'<a href="{root}about/index.html">About</a>')
    begin = sides(li(f'<a data-wa="{WA_CHECK}">WhatsApp us</a>', f'<a href="{root}free-store-check/index.html">Free store check</a>', '<a href="https://www.fiverr.com/taranmos/automate-order-and-shipping-updates-by-email-sms-and-whatsapp" target="_blank" rel="noopener">Hire us on Fiverr</a>'), li(f'<a data-wa="{WA_ROOM}">WhatsApp us</a>', f'<a href="{root}factory/">Try it in 3D</a>'))
    hi = WA_ROOM if mode == "factory" else WA_HI; two = f' data-wa-factory="{WA_ROOM}"' if both else ""
    here = lambda k: ' aria-current="true"' if mode == k else ""
    html = f"""<!DOCTYPE html>
<html lang="en" data-mode="{mode}"{' data-home' if home else ' data-both' if both else ''}>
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
<meta property="og:image" content="https://taranmos.com/{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{image_alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://taranmos.com/{image}">
<meta name="theme-color" content="{THEME[c]}">
{ld}<link rel="icon" href="{root}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{root}brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{root}brand/apple-touch-icon.png">
<script>{EARLY}</script>
<link rel="preload" href="{root}fonts/anek.woff2" as="font" type="font/woff2" crossorigin>
{head}{"<noscript><style>.wa-float.tuck { transform: none; opacity: 1; }</style></noscript>" if home else ""}<link rel="stylesheet" href="{root}styles.css?v={CSS_V}">
</head>
<body>
<a class="sr" href="#main">Skip to content</a>
<div class="shutter" data-to="{mode}" aria-hidden="true"><b>{mode.title()}</b></div>
<header class="site" data-c="{c}">
  {logo(root, True)}
  <nav class="modes" aria-label="Two sides of this site"><a href="{root or './'}" data-to="store"{here("store")}>Store</a><a href="{hall if path != 'for-factories' else './'}" data-to="factory"{here("factory")}>Factory</a></nav>
  <nav class="top" aria-label="Main">
    {top}
    <a class="btn btn-wa btn-sm" data-wa="{hi}"{two}>{WA}<span>WhatsApp us</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu"><span></span><span></span></button>
  </nav>
  <nav class="mnav" id="mnav" aria-label="Mobile">
    {menu}
    <a class="btn btn-wa" data-wa="{hi}"{two}>{WA}<span>WhatsApp us</span></a>
  </nav>
</header>
<main id="main">
{body}
</main>
<footer class="site" data-c="ink">
  {legend()}
  <div class="cols">
    <div class="f-brand">{logo(root)}<p>Automations and websites for small online stores, and stock systems for small factories. Founder-led, from Delhi, for owners in India and worldwide.</p></div>
    <div><b class="f-h">Company</b><ul>{company}</ul></div>
    <div><b class="f-h">Get started</b><ul>{begin}</ul></div>
    <div><b class="f-h">Follow</b>{SOCIAL}</div>
  </div>
  <div class="legal"><span>© <span data-year>2026</span> TARANMOS SOLUTIONS. Made in India.</span><span class="f-legal"><a href="{root}privacy/index.html">Privacy</a><a href="{root}terms/index.html">Terms</a></span></div>
</footer>
<a class="wa-float{" tuck" if home else ""}" aria-label="Chat on WhatsApp" data-wa="{hi}"{two}>{WA}</a>
<script src="{root}site.js?v={JS_V}" defer></script>
{tail}</body>
</html>
"""
    full = os.path.join(OUT, path, "index.html") if path else os.path.join(OUT, "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    html = re.sub(r'data-wa="([^"]*)"', lambda m: f'{m.group(0)} href="{wa(m.group(1))}" target="_blank" rel="noopener"', html)
    html = html.replace('id="est-wa" href="#"', f'id="est-wa" href="{wa("Hi Jusvin, I am looking at the slip on your site. I need: ")}"')
    open(full, "w").write(html.replace("ROOT__", root))

def arrow(): return '<svg class="go" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
CHECK_WHEN = '<span data-until="2027-01-01" data-then="You get a short video of the three things we would fix first.">Store checks start on 1 January 2027. Message now to hold a place.</span>'

def word(w): return f'<span class="word">{w}</span>'
def lamp(k): return f'<div class="lamp" aria-hidden="true"><img src="ROOT__room/bay-{k}-off.webp" width="900" height="1100" loading="lazy" alt=""><img class="lit" src="ROOT__room/bay-{k}.webp" width="900" height="1100" loading="lazy" alt=""></div>'
def room(): return '<img class="far" src="ROOT__room/still-1w.webp" width="1420" height="1000" loading="lazy" alt="">'

CLOTHS = [("ajrakh", "Ajrakh dupatta", "₹1,290"), ("buti", "Buti-print kurta", "₹1,850"), ("jaal", "Jaal-print stole", "₹990")]
DOWN = '<svg viewBox="0 0 24 24"><path d="M12 4v15M5.5 12.5 12 19l6.5-6.5"/></svg>'
def rail(label, clock, half, words): # the strip under the picture: (stops, colour, word) for each block
    return f'<nav class="rail" aria-label="{label}"><span class="now" aria-hidden="true"><b>{clock}</b> <i>{half}</i></span><ol>' + "".join(f'<li data-c="{c}" data-of="{of}"{" class=on" if i == 0 else ""}><a href="#s{of.split()[0]}">{w}</a></li>' for i, (of, c, w) in enumerate(words)) + "</ol></nav>"
def stop(i, c, w, t, body, wide=False, cls=""): # one step of the story: its colour, the colour's word, the time
    return f'<div class="stop{" wide" if wide else ""}{cls}" id="s{i}" data-c="{c}"><div class="say">' + (f'<p class="t">{word(w)}{t}</p>' if t else "") + body + "</div></div>"
def bands(rows): return '<ol class="bands">' + "".join(f'<li data-c="{c}"{" class=yours" if w == "By hand" else ""}>{word(w)}<time>{t}</time>' + (f"<b>{j}</b>" if w == "By hand" else f"<s>{j}</s>") + f"<i>{who}</i></li>" for c, w, t, j, who in rows) + "</ol>"
def packs(rows): return '<div class="packs">' + "".join(f'<div data-c="{c}"><h3>{n}</h3><p class="for">{f}</p><ul class="ticks">' + "".join(f"<li>{x}</li>" for x in xs) + f'</ul><a class="ask" data-wa="{w}">{ask} {arrow()}</a></div>' for c, n, f, xs, w, ask in rows) + "</div>"
def faq(rows): return "\n".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in rows)
MADE_UP = '<p class="made-up">Example order. The store, the buyer and the numbers are made up.</p>'

HOME = f"""
<section class="story" id="hero" data-c="pink" aria-label="One order, from night to morning">
  <div class="stage" data-c="pink">
    <picture class="poster"><source media="(max-width: 860px)" srcset="ROOT__room/still-0-s.webp"><img src="ROOT__room/still-0.webp" width="1420" height="1000" fetchpriority="high" alt="The back room of a small clothes store at night, cut open like a model: pink walls, a violet rack of folded block-print cloth, a packing table with a phone, laptop and label printer, a clock at 11:46 and a closed green shutter."></picture>
    <canvas data-room="ROOT__room/" aria-hidden="true"></canvas>
    <div class="pin" aria-hidden="true"><p><b>12</b><span class="a">on the shelf</span><span class="b">left, and one kept for Riya</span></p></div>
    <p class="cue" aria-hidden="true">Scroll to run the night {DOWN}</p>
    {rail("The night, step by step", "11:46", "pm", [("0 1", "pink", "In"), ("2", "violet", "Counted"), ("3", "red", "Out"), ("4", "green", "Told"), ("5 6", "ink", "By hand"), ("7", "red", "Out")])}
    <button class="ask3d" type="button" hidden>Load the 3D room (1 MB)</button>
  </div>
  <div class="stop first wide" id="s0" data-c="pink">
    <div class="say">
      <h1><span class="l">The night shift</span> <span class="l">for your</span> <span class="l">online store.</span></h1>
      <p class="lead">TARANMOS builds the automations and websites that small online stores run on. Orders get taken, counted, labelled and answered while you sleep.</p>
      <a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a>
      <p class="fine">{CHECK_WHEN}</p>
      <div class="try"><p>Or be the customer. Pick a cloth and order it.</p>
        <div class="cloths">{"".join(f'<button class="cloth" type="button" data-cloth="{k}" aria-pressed="{"true" if i == 0 else "false"}" style="--c:url(ROOT__room/cloth-{k}.webp)"><i></i><span>{n}<b>{p}</b></span></button>' for i, (k, n, p) in enumerate(CLOTHS))}</div></div>
    </div>
  </div>
  {stop(1, "pink", "In", "11:47 pm", '<h2>An order lands.</h2><p>Riya in Pune buys the <span data-item>Ajrakh dupatta</span> and pays <span data-price>₹1,290</span> by UPI. You are asleep. The store takes the order and the money without you.</p>' + MADE_UP)}
  {stop(2, "violet", "Counted", "11:47 pm", '<h2>The stock counts itself.</h2><p><span data-had>Twelve</span> on shelf <span data-shelf>B2</span> become <span data-left>eleven</span>, on the site and in your list, in the same second. Nobody can buy a piece you no longer have.</p>')}
  {stop(3, "red", "Out", "11:48 pm", '<h2>The label prints.</h2><p>Name, address and PIN code go from the order to the label. Nobody copies them out of a chat at midnight.</p>')}
  {stop(4, "green", "Told", "11:48 pm", '<h2>Riya already knows.</h2><p>She gets the confirmation on WhatsApp, then the tracking link when it ships. Each message goes once, so she never has to ask where her order is.</p>')}
  {stop(5, "pale", "By hand", "9:30 am", '<h2>You open the shutter.</h2><p>Fourteen orders came in yesterday. This much is done.</p><ul class="bars"><li data-c="pink">Paid <b>14</b></li><li data-c="violet">Counted <b>14</b></li><li data-c="red">Labelled <b>14</b></li><li data-c="green">Answered <b>14</b></li><li data-c="ink">Waiting for you to pack <b>3</b></li></ul>', wide=True)}
  {stop(6, "ink", "By hand", "9:40 am", '<h2>You pack one box.</h2><p>Cloth from shelf <span data-shelf>B2</span>, label from the printer, tape. No software can do this part, and we won&#8217;t tell you it can.</p>')}
  {stop(7, "red", "Out", "10:15 am", '<h2>The courier takes it.</h2><p>That was one order, from a sleeping owner to a parcel at the door.</p>', wide=True)}
</section>

<section class="jobs" id="how-it-runs" data-c="pale">
  <h2>One order. Ten&nbsp;jobs. You&nbsp;did&nbsp;one.</h2>
  <p>This night is close to our Growth package. You can also start with one job, the one that eats most of your day. <a href="#pricing">See the packages</a></p>
  {bands([("violet", "Counted", "11:46 pm", "Show the right stock", "the store"), ("pink", "In", "11:47 pm", "Take the money", "the store"), ("pink", "In", "11:47 pm", "Write the order down", "the order list"), ("violet", "Counted", "11:47 pm", "Take one off the count", "the stock list"), ("red", "Out", "11:48 pm", "Copy out the address", "the courier link"), ("red", "Out", "11:48 pm", "Print the label", "the printer"), ("green", "Told", "11:48 pm", "Thank the customer", "WhatsApp"), ("violet", "Counted", "9:30 am", "Add up yesterday", "the dashboard"), ("ink", "By hand", "9:40 am", "Pack the box", "you"), ("green", "Told", "10:15 am", "Send the tracking link", "WhatsApp")])}
</section>

<section class="build" id="services" data-c="ink">
  <div class="head"><h2>Five things we build.</h2><p>Each one works alone. Together they share one list, so nothing gets typed twice.</p></div>
  <div class="bays">{"".join(f"""
    <article class="bay{' on' if i == 0 else ''}" data-c="{c}"><div class="pic" aria-hidden="true"><img src="ROOT__room/bay-{k}-off.webp" width="900" height="1100" loading="lazy" alt=""><img class="lit" src="ROOT__room/bay-{k}.webp" width="900" height="1100" loading="lazy" alt=""></div><div class="txt"><div class="words">{"".join(word(w) for w in ws)}</div><h3><button type="button" aria-expanded="{'true' if i == 0 else 'false'}">{n}</button></h3><p>{d}</p></div></article>""" for i, (k, c, ws, n, d) in enumerate([
      ("store", "pink", ["In"], "Online store", "Your own store on your own account. UPI, cards and buyers abroad. Etsy and Instagram keep running beside it."),
      ("whatsapp", "green", ["Told"], "WhatsApp updates", "Confirmed, shipped, delivered. Sent through the official WhatsApp Business platform, once, to people who said yes."),
      ("stock", "violet", ["Counted", "Out"], "Orders and stock", "Every order in one list, stock by size and colour, and a warning before you sell what you don't have."),
      ("numbers", "pale", ["All of it"], "Your day in numbers", "Orders, money taken and boxes still to pack, on one screen that fits your phone."),
      ("custom", "red", ["By hand today"], "Custom tools", "GST invoices, wholesale price lists, customer records. If you do it by hand today, we can probably build it.")]))}
  </div>
  <p class="more"><a href="ROOT__services/index.html">What each one includes {arrow()}</a></p>
</section>

<section class="proof" id="examples" data-c="pale">
  <div class="head"><h2>We have no famous logos to show you. So touch the work.</h2></div>
  <div class="two">
    <a class="demo" href="ROOT__demo/" data-c="pink"><img src="ROOT__img/demo-store.webp" width="1200" height="816" loading="lazy" alt="The demo store: hand block-printed clothes on sale, with prices in rupees."><div><h3>Order from a demo store {arrow()}</h3><p>Shop as a buyer, pay with a test card, then open the owner's side and send the WhatsApp updates.</p></div></a>
    <a class="demo" id="factory" href="ROOT__for-factories/" data-to="factory" data-c="green"><img src="ROOT__room/factory/card.webp" width="1200" height="816" loading="lazy" alt="A factory's store room in 3D: green walls, a red floor, and a violet rack with 24 coloured bins, each with a barcode label."><div><h3>Run a factory? Switch sides {arrow()}</h3><p>Parts instead of parcels: a label on every bin, and a count that matches the rack.</p></div></a>
  </div>
  <div class="real" data-c="violet" style="margin: 14px 0 0">
    <div><h3>A stock system in daily use</h3><p>We built it for a parts manufacturer. Parts are scanned in, scanned out to production, and checked against what is on the rack, every day. The screen shows sample data, and the company's name stays private.</p><a class="btn btn-line" href="ROOT__work/index.html">See how it works</a></div>
    <img src="ROOT__img/stock-issue.webp" width="476" height="491" loading="lazy" alt="Issue screen of the stock system: ring terminal 6mm, 2,500 pieces in store, 30 typed on the keypad to issue.">
  </div>
</section>

<section class="days" id="process" data-c="green">
  <div class="head"><h2>Live in 21 days.</h2><p>You keep selling the whole time. The days start once we have your products, photos and logins.</p></div>
  <ol class="cal" aria-hidden="true">{"".join(f'<li class="{"plan" if d < 4 else "make" if d < 19 else "live"}"><b>{d}</b></li>' for d in range(1, 22))}</ol>
  <dl class="steps">
    <div><dt>Before</dt><dd><b>Free store check</b>Send your link. Get a short video of what is costing you sales.</dd></div>
    <div><dt>Day 1 to 3</dt><dd><b>Plan and fixed price</b>A 15-minute call, then the scope and the price in writing.</dd></div>
    <div><dt>Day 4 to 18</dt><dd><b>We build</b>Store, WhatsApp, orders, dashboard. You approve each part.</dd></div>
    <div><dt>Day 19 to 21</dt><dd><b>Test order, then launch</b>We place a real test order together, then you go live.</dd></div>
    <div><dt>After</dt><dd><b>Free fixes</b>Report a defect within 7 days of handover and we fix it free. Revision rounds can be used for 14 days.</dd></div>
  </dl>
  <p class="risk"><b>Pay 50% to start. Pay the rest only when your store is live and a test order has gone through.</b> We are a new agency, so we take the risk, not you.</p>
</section>

<section class="price" id="pricing" data-c="pale">
  <div class="head"><h2>Tick what you need. The price comes in writing.</h2><p>One fixed price before we start. Your store platform's own plan is paid by you directly, never through us.</p></div>
  <form class="est" id="estimator" data-ask="Hi Jusvin, I filled in the order slip on your site" data-tail=" My shop link is: " onsubmit="return false">
    <fieldset><legend class="sr">What do you need?</legend>
      <label class="opt" style="--k:var(--pink);--on:var(--ink)"><input type="checkbox" value="store" data-label="Store, up to 50 products" checked><span>Online store, set up or cleaned up<small>up to 50 products</small></span></label>
      <label class="opt" style="--k:var(--green);--on:var(--ink)"><input type="checkbox" value="whatsapp" data-label="WhatsApp order notifications" checked><span>WhatsApp order messages</span></label>
      <label class="opt" style="--k:var(--pink);--on:var(--ink)"><input type="checkbox" value="big" data-label="Up to 500 products"><span>More than 50 products<small>up to 500</small></span></label>
      <label class="opt" style="--k:var(--pink);--on:var(--ink)"><input type="checkbox" value="speed" data-label="Checkout and speed fixes"><span>Checkout and speed fixes</span></label>
      <label class="opt" style="--k:var(--violet)"><input type="checkbox" value="dashboard" data-label="Order status dashboard"><span>Order dashboard and WhatsApp automation</span></label>
      <label class="opt" style="--k:var(--red)"><input type="checkbox" value="custom" data-label="Custom tool"><span>A custom tool<small>invoices, customer records, wholesale</small></span></label>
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
  {packs([
    ("pink", "Starter", "Your own store, set up or cleaned up, with WhatsApp updates.", ["Store setup or cleanup, up to 50 products", "Payments in India and abroad", "WhatsApp order notifications", "1 revision round"], "Hi Jusvin, I'm interested in the Starter package. My shop link is: ", "Ask about Starter"),
    ("violet", "Growth", "A bigger store plus the system to run it.", ["Everything in Starter", "Up to 500 products", "Checkout and speed fixes", "Orders, inventory and status dashboard", "Shipping and courier set up", "WhatsApp automation", "2 revision rounds"], "Hi Jusvin, I'm interested in the Growth package. My shop link is: ", "Ask about Growth"),
    ("red", "Custom", "Tools built for the way your business works.", ["Invoices and GST", "Customer records", "Wholesale and B2B price lists", "2 revision rounds"], "Hi Jusvin, I need something custom for my business. Here's what I do: ", "Describe what you need")])}
  <p class="fine" data-c="ink">Every package is a one-time setup, priced on a 15-minute call and fixed in writing before we start.</p>
</section>

<section class="who" id="founder" data-c="red">
  <!-- PHOTO: when Jusvin sends one, save it as public/jusvin.jpg and put <img src="ROOT__jusvin.jpg" alt="Jusvin, founder of TARANMOS"> above the name -->
  <blockquote>I'll look at your shop myself and tell you what's costing you sales, in your language. If we're not the right fit, I'll say so.</blockquote>
  <div class="by"><p><b>Jusvin</b>Founder, Delhi</p><p>TARANMOS is a four-person team. You deal with the founder from the first message to launch day, with no account managers in between. Replies come within 24 hours, usually the same day.</p><a class="btn btn-wa" data-wa="{WA_HI}">{WA}Message Jusvin</a></div>
</section>

<section class="faq" data-c="violet">
  <h2>Things sellers ask us</h2>
  <div>
{faq([
  ("Do I have to stop selling on Etsy or Instagram?", "No. Keep them running. Your own store is where repeat buyers and followers can order directly, without marketplace fees on every sale."),
  ("Will my own store get traffic?", "Honestly, not by magic. At first, traffic comes from people who already know you: followers, past buyers and WhatsApp contacts. We make it easy for them to order."),
  ("Who owns the store and the data?", "You do. It's on your own account with the store platform, in your name. If you stop working with us, the store, products and customer list stay with you."),
  ("Can customers abroad pay and get updates?", "Yes. We set up international payments and shipping rates, and WhatsApp updates reach customers in other countries too."),
  ("Will WhatsApp messages cost me money?", "Meta charges small per-message fees for some business messages. We show you the expected cost before launch, and you pay Meta directly."),
  ("I don't have time to learn software.", "That's the point. Orders arrive in one place and updates go out by themselves. We walk you through everything on a call, in your language."),
  ("Why trust a new agency?", "Fair question. You talk to the founder, the price is fixed in writing, and you pay the second half only after launch. Watch the demo to see the system working first."),
  ("What if I want changes later?", "Your package includes revision rounds (1 on Starter, 2 on Growth and custom builds), usable within 14 days of handover. Defects you report within 7 days of handover are fixed free. After that, small changes are charged by the task, and you always get the price before we start.")])}
  </div>
</section>

<section class="last" id="final-cta" data-c="pink">
  <div class="say">
    <h2><span data-clock-line>It is night again somewhere.</span> Who is looking after your orders?</h2>
    <p>Send your shop link and get a free 60-second store check. No pitch unless you ask. {CHECK_WHEN}</p>
    <div class="ctas"><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a><a class="btn btn-line" href="ROOT__free-store-check/index.html">Use a form instead</a></div>
  </div>
  <div class="room"><img src="ROOT__room/still-1w.webp" width="1420" height="1000" loading="lazy" alt="The same back room at night. The phone on the table is lit by a new order."></div>
</section>
"""

# ---- the factory side. Its facts, questions and other software are the ones in the 3D demo (public/factory/app.js); change both together.
FACTORY = f"""
<section class="story" id="hero" data-c="green" aria-label="One store room, before and after">
  <div class="stage" data-c="green">
    <picture class="poster"><source media="(max-width: 860px)" srcset="ROOT__room/factory/still-0-s.webp"><img src="ROOT__room/factory/still-0.webp" width="1420" height="1000" fetchpriority="high" alt="A factory's store room in the afternoon, cut open like a model: green walls, a red floor, a violet rack with 24 coloured bins of bearings, bolts and nuts, and a table with an open paper register, a phone and a label printer."></picture>
    <canvas data-room="ROOT__room/factory/" aria-hidden="true"></canvas>
    <div class="pin low" aria-hidden="true"><p><b>500</b><span class="a">in the register</span></p></div>
    <div class="pin out" aria-hidden="true"><p><b>410</b><span class="a">in bin B2</span><span class="b">left in bin B2</span></p></div>
    {'<div class="pin each" aria-hidden="true"><p><b></b></p></div>' * 8}
    <p class="cue" aria-hidden="true">Scroll to see why {DOWN}</p>
    {rail("The story, step by step", "3:30", "pm", [("0 1", "ink", "By hand"), ("2", "pink", "In"), ("3", "violet", "Counted"), ("4", "red", "Out"), ("5 6", "green", "Told"), ("7", "ink", "By hand")])}
    <button class="ask3d" type="button" hidden>Load the 3D room (1 MB)</button>
  </div>
  <div class="stop first wide" id="s0" data-c="green">
    <div class="say">
      <h1><span class="l">Register says <b data-reg>500</b>.</span> <span class="l">Rack says <b data-rack>410</b>.</span></h1>
      <p class="lead">TARANMOS puts a label on every bin in your store room. Staff scan it with a phone when something comes in or goes out, so the count changes on the spot, not in the evening.</p>
      <div class="ctas"><a class="btn btn-wa" data-wa="{WA_ROOM}">{WA}Ask about my store room</a><a class="btn btn-line" href="ROOT__factory/">Walk into the 3D demo</a></div>
      <div class="try"><p>Be the busy storekeeper. Take some, and don't write it down.</p>
        <div class="takes"><button type="button" data-take="10">Take 10</button><button type="button" data-take="50">Take 50</button><button type="button" class="write" data-take="0">Write it down</button></div>
        <p aria-live="polite" data-gone>90 pieces gone, and the register doesn't know.</p></div>
    </div>
  </div>
  {stop(1, "ink", "By hand", "3:32 pm", '<h2><span data-out>90</span> went out. Nobody wrote it.</h2><p>The storekeeper was busy and meant to write it in the evening. You promised 450 because the register said 500. The truck is at your gate.</p><p class="made-up">Example factory. The people and the numbers are made up.</p>')}
  {stop(2, "pink", "In", "7 working days later", '<h2>A delivery comes in.</h2><p>Two hundred bearings. Type the delivery once, and it keeps the vendor, the invoice and the rate, and prints a label for that lot. The count goes from 300 to 500.</p>')}
  {stop(3, "violet", "Counted", "10:15 am", '<h2>Every bin has a number.</h2><p>Scan a label or search a name, and your phone shows how many there are and in which bin. Items running low make their own list.</p>')}
  {stop(4, "red", "Out", "11:20 am", '<h2><span data-out>90</span> go to the line.</h2><p>Scan the bin, type <span data-out>90</span>, press one button. The count changes now. And nobody can issue more than the bin holds.</p>')}
  {stop(5, "green", "Told", "11:21 am", '<h2>You already know.</h2><p><span data-left>410</span> left in bin B2. The log shows what went out, when, and the name set on the phone that scanned it.</p>')}
  {stop(6, "pale", "Told", "3:30 pm", '<h2>The truck asks for 450.</h2><p>You told the customer <span data-left>410</span> in the morning, before the truck left. Nobody is waiting at your gate.</p>', wide=True)}
  {stop(7, "ink", "By hand", "7:30 pm", '<h2>You lock up. Nothing left to write.</h2><p>If a number is ever off, count that one bin. The correction is saved with the time.</p>', wide=True)}
</section>

<section class="jobs" id="day" data-c="pale">
  <h2>One day. Ten&nbsp;entries. Your storekeeper makes&nbsp;two.</h2>
  {bands([("violet", "Counted", "9:30 am", "Show the count, bin by bin", "your phone"), ("ink", "By hand", "10:10 am", "Type in the delivery", "storekeeper"), ("pink", "In", "10:10 am", "Keep vendor, invoice and rate", "the stock list"), ("pink", "In", "10:11 am", "Print a label for the lot", "the printer"), ("violet", "Counted", "10:11 am", "Add 200 to the count", "the stock list"), ("ink", "By hand", "11:20 am", "Scan the bin, type 90", "storekeeper"), ("red", "Out", "11:20 am", "Point to the oldest lot first", "the stock list"), ("red", "Out", "11:20 am", "Take 90 off the count", "the stock list"), ("green", "Told", "11:21 am", "Show you 410", "your phone"), ("green", "Told", "6:00 pm", "List what is running low", "copy it to WhatsApp")])}
</section>

<a class="walk" href="ROOT__factory/" data-c="violet">
  <div><h2>Don't believe us. Issue a bearing yourself.</h2><p>Walk through a 3D factory, scan a few bins and put your own part on the rack. Two minutes, in English or Hinglish, with nothing to install.</p><span class="btn btn-line">Walk into the 3D demo {arrow()}</span></div>
  <img src="ROOT__img/factory-1200.webp" srcset="ROOT__img/factory-720.webp 720w, ROOT__img/factory-1200.webp 1200w" sizes="(max-width: 860px) 100vw, 58vw" width="1200" height="816" loading="lazy" alt="The 3D factory demo: a small factory with three racks of parts bins, power presses and a loading bay.">
</a>

<section class="does" id="does" data-c="pale" style="padding-bottom: 0">
  <div class="head"><h2>What it does, and what it won't.</h2><p>The same kind of tool runs every day at a parts manufacturer. We keep the company's name private.</p></div>
  <div class="plain">
    <div data-c="green"><h3>It does this</h3><ul><li>Receive, issue, count and look up, all from a phone</li><li>Keep vendor, invoice, rate and expiry with every delivery</li><li>Give each lot its own label, and point to the oldest lot first</li><li>Save every correction with the time. Undo adds a line, and nothing is erased</li><li>Keep working when the internet is down</li><li>Show the value of your stock, and download everything for Excel</li></ul></div>
    <div data-c="red"><h3>It won't do this</h3><ul><li>Stop theft by itself. Regular counts show the gap and which days to check</li><li>Know about a part nobody scanned. That item is wrong until its bin is counted again</li><li>Make GST bills. Those stay in Tally, or wherever you make them now</li><li>Need you to leave Tally. It works beside it</li></ul></div>
  </div>
</section>

<section class="start" id="start" data-c="ink">
  <div class="head"><h2>One store room, running in 7 working days.</h2><p>The days start when we get your item list. Every item goes in, whether that is 300 or 2,000.</p></div>
  <dl class="steps four">
    <div style="--k:var(--pink)"><dt>List</dt><dd><b>You send your items</b>Everything in one store room, from Excel, Tally or a typed list.</dd></div>
    <div style="--k:var(--violet)"><dt>Load</dt><dd><b>We put them in</b>And prepare a barcode label for each item.</dd></div>
    <div style="--k:var(--red)"><dt>Stick</dt><dd><b>The labels go up</b>On your bins and racks. The factory does not stop for it.</dd></div>
    <div style="--k:var(--green)"><dt>Train</dt><dd><b>Your staff learn it</b>We stay with them until they can do it alone.</dd></div>
  </dl>
</section>

<section class="others" id="others" data-c="pale" style="padding-bottom: 0">
  <div class="head"><h2>Something else slows you down?</h2><p>The first one is already used at a parts manufacturer. The others would be made for you, after we see how you work today.</p></div>
  <ul class="sorts">{"".join(f'<li data-c="{c}">' + (word("In use today") + "<br><br>" if i == 0 else "") + f"<h3>{n}</h3><p>{d}</p></li>" for i, (c, n, d) in enumerate([
    ("violet", "Factory ledger", "Pieces at each stage from cutting to packing, who did the work, and what is with outside job workers and owed to them."),
    ("pink", "Quotation and costing", "Material, labour and margin go in. A clean PDF quote comes out, and old quotes stay easy to find."),
    ("red", "Order and dispatch tracker", "Which order is due, what is ready, and an answer when a customer asks where it is."),
    ("ink", "Die and tool register", "Where each die is, how many pieces it has made, and when it needs sharpening."),
    ("green", "Machine service reminders", "What is due for service, what broke down, and how long each machine stood idle."),
    ("violet", "Quality check record", "Readings and photos for each batch, ready when a customer complains or asks for a report."),
    ("pink", "Ordering page for your dealers", "Dealers see your parts and place orders on their phone, instead of calling."),
    ("red", "Attendance and piece-rate pay", "Days worked and pieces made, added up into what each person is owed."),
    ("ink", "Payment follow-up", "Who owes you, for how many days, with a polite WhatsApp reminder ready to send."),
    ("green", "Owner's daily screen", "Stock, production, dispatch and money due, on one page you can open from anywhere.")]))}</ul>
</section>

<section class="price" id="price" data-c="pink">
  <div class="head"><h2>Tick what you need. The price comes in writing.</h2><p>One fixed price for the setup, agreed before we start. Hosting and the database are a small subscription you pay directly.</p></div>
  <form class="est" id="estimator" data-kind="factory" data-ask="Hi Jusvin, I filled in the slip on the factory side of your site" data-tail=" We make: " onsubmit="return false" style="margin-bottom: var(--gap)">
    <fieldset><legend class="sr">What do you need?</legend>
      <label class="opt" style="--k:var(--violet)"><input type="checkbox" value="stock" data-label="Stock system, one store room" checked><span>Stock system for one store room<small>every item in it, labels prepared, staff trained</small></span></label>
      <label class="opt" style="--k:var(--violet)"><input type="checkbox" value="more" data-label="Second plant or godown"><span>A second plant or godown<small>its own count, one total for you</small></span></label>
      <label class="opt" style="--k:var(--green);--on:var(--ink)"><input type="checkbox" value="tell" data-label="Low-stock and evening messages"><span>Low-stock and evening messages<small>sent to your WhatsApp</small></span></label>
      <label class="opt" style="--k:var(--red)"><input type="checkbox" value="order" data-label="Purchase orders as PDF"><span>Purchase orders as PDF<small>made from the low-stock list</small></span></label>
      <label class="opt" style="--k:var(--red)"><input type="checkbox" value="scrap" data-label="Rejects and scrap"><span>Rejects and scrap<small>with a reason each time</small></span></label>
      <label class="opt"><input type="checkbox" value="other" data-label="Other software"><span>Other software from the list above</span></label>
    </fieldset>
    <div class="slip-out"><div class="slot" aria-hidden="true"></div>
      <div class="slip" aria-live="polite">
        <p class="s-top"><b>Your slip</b><span id="est-plan">One store room</span></p>
        <ul id="est-list"></ul>
        <p class="s-plan" id="est-range">Stock system</p>
        <p class="s-note" id="est-usd">Priced on a 15-minute call.</p>
        <a class="btn btn-wa" id="est-wa" href="#" target="_blank" rel="noopener">{WA}Send this slip to Jusvin</a>
        <p class="s-note">Not a quote. Add-ons are built for your factory and agreed separately, once the first store room runs well.</p>
      </div>
    </div>
  </form>
</section>

<section class="who" id="founder" data-c="violet">
  <blockquote>I'll look at your store room myself and tell you where the count goes wrong. If this won't fix it, I'll say so.</blockquote>
  <div class="by"><p><b>Jusvin</b>Founder, Delhi</p><p>TARANMOS is a four-person team. You deal with the founder from the first message until your staff can run it alone. Replies come within 24 hours, usually the same day.</p><a class="btn btn-wa" data-wa="{WA_ROOM}">{WA}Message Jusvin</a></div>
</section>

<section class="faq" data-c="pale">
  <h2>Things factory owners ask us</h2>
  <div>
{faq([
  ("Do I have to leave Tally?", "No. This works beside Tally. Your billing and accounts stay as they are."),
  ("What do I need to buy?", "Staff can scan with a phone. You need a printer for the labels, and a USB scanner if you prefer one. We don't supply printers or scanners."),
  ("Are there running costs?", "Yes. Your stock data lives in an online database. You pay its hosting and database subscription, separate from the setup."),
  ("My staff don't use computers.", "They scan, enter a number and press one button. You can try the same thing in the 3D demo."),
  ("What if someone forgets to scan?", "That item will be wrong until the bin is counted again. The log helps you find where it went wrong."),
  ("Will this stop theft?", "Not by itself. Nothing can record a part that leaves without a scan. Regular counts show the gap and which days to check."),
  ("Does every single piece need a label?", "No. The label goes on the bin or the pack. Staff scan it once and enter how many."),
  ("Must the factory stop for counting?", "No. You can count one rack at a time. An item is right from the moment its bin is counted."),
  ("Can I take my data out?", "Yes. Download the stock and the log for Excel, or one backup file with everything."),
  ("Can stock go into Tally by itself?", "Perhaps. We would need to see your Tally version and how your items are named before promising it.")])}
  </div>
</section>

<section class="last" id="final-cta" data-c="green">
  <div class="say">
    <h2><span data-clock-line>The shutter is down.</span> Do you know what is on the rack?</h2>
    <p>Send one photo of your store room and tell us what you make. Jusvin replies within 24 hours.</p>
    <div class="ctas"><a class="btn btn-wa" data-wa="{WA_ROOM}">{WA}Ask about my store room</a><a class="btn btn-line" href="ROOT__factory/">Walk into the 3D demo</a></div>
  </div>
  <div class="room"><img src="ROOT__room/factory/still-1w.webp" width="1420" height="1000" loading="lazy" alt="The same store room at night, with the shutter down."></div>
</section>
"""

def article(id_, c, ws, h, body, extra="", k="h2"): return f'<article{f" id={chr(34)}{id_}{chr(34)}" if id_ else ""} data-c="{c}"><div><h2>{h}</h2>{"".join(word(w) + " " for w in ws)}</div><div>{body}</div>{extra}</article>'
SERVICES = f"""
<section class="top" data-c="violet">
  <div class="say"><h1>Everything your store runs on, connected.</h1><p class="lead">Start with one piece. Add the rest when it makes sense. An order is typed once and shows up everywhere.</p><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a></div>
  <div class="view"><img src="ROOT__room/view-rack.webp" width="1400" height="1000" fetchpriority="high" alt="Three shelves of folded block-print cloth on a violet rack, each pile with its own shelf label."></div>
</section>
<section class="lines">
  {article("store", "pink", ["In"], "Online store", '<p>A store on your own account: product pages, size and colour options, payments in India and abroad, shipping rates by country, and a checkout that works on phones. Etsy and Instagram keep running alongside it.</p><p class="fits">Start here if you only sell through a marketplace or in DMs.</p>', lamp("store"))}
  {article("whatsapp", "green", ["Told"], "WhatsApp automation", '<p>Order confirmed, shipped with tracking, delivered: sent automatically through the official WhatsApp Business platform, only to customers who opted in. Built so the same message never goes out twice.</p><p class="fits">Start here if "where is my order?" fills your day.</p>', lamp("whatsapp"))}
  {article("operations", "violet", ["Counted", "Out"], "Orders and inventory", '<p>Every order in one list, whatever channel it came from. Stock levels by size and colour, low-stock alerts, and no more overselling.</p><p class="fits">Start here if you have sold something you no longer had.</p>', lamp("stock"))}
  {article("dashboard", "pale", ["All of it"], "Business dashboard", "<p>Today's orders, revenue, messages sent and what is waiting to ship, on one screen that works on your phone.</p><p class=" + '"fits">Start here if you find out how the week went on Sunday night.</p>', lamp("numbers"))}
  {article("custom", "red", ["By hand today"], "Custom tools", '<p>Invoices and GST, customer records, wholesale price lists, export rules by country. If your business does it by hand today, we can probably build it.</p><p class="fits">Start here if no ready-made app fits. For a factory store room, <a href="ROOT__for-factories/" data-to="factory">switch to the factory side</a>.</p>', lamp("custom"))}
</section>
<section class="close" data-c="ink"><div><h2>Not sure where to start?</h2><p>Send your shop link. We'll tell you the first thing worth fixing, free.</p><a class="btn btn-wa" data-wa="{WA_CHECK}">{WA}Free store check on WhatsApp</a></div>{room()}</section>
"""

WORK = f"""
<section class="top work" data-c="green">
  <div class="say"><h1>A stock system a parts manufacturer uses every day.</h1><p class="lead">Parts are scanned in, scanned out to production, and checked against what is on the rack each time.</p>
    <ul class="ticks"><li>Scan or type the item code, then the quantity</li><li>Every item has a rack address</li><li>Every issue is checked against the count in store</li></ul>
    <div class="ctas"><a class="btn btn-wa" data-wa="Hi Jusvin, I saw the stock system on your Work page. I want to know if it can work for my store room.">{WA}Ask about my store room</a><a class="btn btn-line" href="ROOT__factory/">Try it in 3D</a></div>
    <p class="fine">The screen shows sample data. We keep the company's name private.</p></div>
  <div class="view screen"><img src="ROOT__img/stock-issue.webp" width="476" height="491" fetchpriority="high" alt="Issue screen of the stock system: ring terminal 6mm, 2,500 pieces in store, 30 typed on the keypad to issue."></div>
</section>
<section class="proof" data-c="pale">
  <div class="head"><h2>Two demos you can use yourself.</h2><p>Both are samples we built, not clients. The brand, products, orders and stock in them are made up.</p></div>
  <div class="two">
    <a class="demo" href="ROOT__demo/" data-c="pink"><img src="ROOT__img/demo-store.webp" width="1200" height="816" alt="The demo store: hand block-printed clothes on sale, with prices in rupees."><div><h3>The demo store {arrow()}</h3><p>Shop as a buyer from London or Dubai, check out with a test card, then open the seller dashboard and send the WhatsApp updates. No money is taken.</p></div></a>
    <a class="demo" href="ROOT__factory/" data-c="violet"><img src="ROOT__img/factory-1200.webp" srcset="ROOT__img/factory-720.webp 720w, ROOT__img/factory-1200.webp 1200w" sizes="(max-width: 860px) 92vw, 46vw" width="1200" height="816" alt="The 3D factory demo: a small factory with three racks of parts bins, power presses and a loading bay."><div><h3>The 3D store room {arrow()}</h3><p>Issue a few bearings and watch the count change, in English or Hinglish, with a voice. It works on your phone, with nothing to install.</p></div></a>
  </div>
</section>
<section class="close" data-c="ink"><div><h2>Want this for your business?</h2><p>Tell us what you sell or make, and where. We'll say honestly if it fits.</p><a class="btn btn-wa" data-wa="Hi Jusvin, I saw the demo. Can this work for my business? I sell or make: ">{WA}Can this work for us?</a></div>{room()}</section>
"""

ABOUT = f"""
<section class="top" data-c="red">
  <div class="say"><h1><span data-side="store">Good sellers deserve real systems.</span><span data-side="factory">Good factories deserve a true count.</span></h1><p class="lead" data-side="store">We're a four-person team from Delhi. We started TARANMOS because we kept seeing talented makers with real sales running their whole business from a phone full of DMs.</p><p class="lead" data-side="factory">We're a four-person team from Delhi. We build stock systems for store rooms that still run on a paper register. One like it is used every day at a parts manufacturer.</p><a class="btn btn-wa" data-wa="{WA_HI}" data-wa-factory="{WA_ROOM}">{WA}Talk to Jusvin</a></div>
  <div class="view"><img src="ROOT__room/view-phone.webp" width="1400" height="1000" fetchpriority="high" alt="A phone on a packing table at night, showing a new order." data-side="store"><img src="ROOT__room/factory/still-1.webp" width="1200" height="900" loading="lazy" alt="A paper stock register open on a store room table. The last line says 500." data-side="factory"></div>
</section>
<section class="lines">
  {article("", "pale", [], "What we do", "<p>We build the store, the WhatsApp updates and the tools behind them, and we explain every step in plain words, wherever you are. For factories we build the stock system for the store room. You talk to the founder from the first message to launch day.</p>")}
  {article("", "violet", [], "How we work", '<ul class="ticks"><li>Fixed price, written before we start</li><li>You own everything: store, data, customer list</li><li>Every demo is labelled, and we never fake results</li><li>Second payment only after launch</li></ul>')}
  {article("", "green", [], "Who you talk to", "<p>Jusvin, founder. Replies come within 24 hours, usually the same day.</p>")}
</section>
<section class="close" data-c="ink"><div><h2>Tell us what you run.</h2><p>A shop link or a photo of your store room is enough to start.</p><a class="btn btn-wa" data-wa="{WA_HI}" data-wa-factory="{WA_ROOM}">{WA}Message Jusvin</a></div>{room()}</section>
"""

FORM = f'''
<section class="formpage" data-c="pink">
  <div class="say"><h1>Free 60-second store check</h1>
    <p class="lead">Tell us where you sell. You'll get a short screen-recorded video of the three things we'd fix first.</p>
    <p class="fine">{CHECK_WHEN}</p>
    <p>Rather chat? <a data-wa="{WA_CHECK}">Message us on WhatsApp</a>.</p></div>
  <form class="lead-form" data-c="pale" action="https://api.web3forms.com/submit" method="POST">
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
<section class="top" data-c="green">
  <div class="say"><h1>Got it. Thank you.</h1><p class="lead">Jusvin will look at your shop and send your store check on WhatsApp. {CHECK_WHEN}</p><a class="btn btn-line" href="ROOT__demo/">Try the demo store meanwhile</a></div>
  <div class="view"><img src="ROOT__room/view-phone.webp" width="1400" height="1000" alt="A phone on a packing table at night, showing a new order."></div>
</section>
'''

PRIVACY = '''
<section class="prose" data-c="pale">
<h1>Privacy</h1>
<p>Last updated: 28 December 2026. This page explains, in plain language, what TARANMOS SOLUTIONS collects through this website and what we do with it.</p>
<h2>What we collect</h2><p>Only what you type into the free store check form: your name, shop or Instagram link, WhatsApp number, email (optional), rough monthly orders and what you need help with. If you message us on WhatsApp, we see your number and messages there.</p>
<p>We count visits with our own privacy-friendly analytics: which page was opened, which button was tapped, the type of device, the browser language and time zone, and the website you came from. We do not use cookies and do not store your name, phone number, email or IP address with these counts.</p>
<p>The site has a store side and a factory side. Your own browser remembers which one you opened last, so shared pages match it. That note stays on your device and is not sent to us.</p>
<p>If we emailed your company a personal link to our store room demo, that link carries a short code made for your company. For that link we record when it was opened, how long the demo was used, how many times it was tapped, which step was reached and the type of device. We use this only to decide whether and how to follow up with your company. Anything you type into the demo stays in your browser. Ask us and we will delete the record.</p>
<h2>Why we collect it</h2><p>To prepare your free store check and reply to you. We don't sell or rent your details, and we don't add you to bulk marketing lists.</p>
<h2>Who handles it</h2><p>Form entries are delivered to our email by Web3Forms, a form service. The site is hosted on Cloudflare. Only the TARANMOS team sees your details.</p>
<h2>Your consent and your rights</h2><p>You give consent by ticking the box on the form. You can withdraw it at any time, just as easily: message us on WhatsApp or email and ask us to delete your details, and we will. You can also ask what we hold about you. This follows India's Digital Personal Data Protection Act, 2023.</p>
<h2>How long we keep it</h2><p>If we don't end up working together, we delete your form details within 12 months, or sooner if you ask.</p>
<h2>Contact</h2><p>Jusvin, TARANMOS SOLUTIONS · <a data-wa="Hi, I have a privacy request about my details.">WhatsApp</a> · <a href="mailto:contact@taranmos.com">contact@taranmos.com</a></p>
</section>
'''

TERMS = '''
<section class="prose" data-c="pale">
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
def faq_data(body): return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
  {"@type": "Question", "name": _text(q), "acceptedAnswer": {"@type": "Answer", "text": _text(a)}}
  for q, a in re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", body, re.S)]}
assert min(len(faq_data(x)["mainEntity"]) for x in (HOME, FACTORY)) >= 5, "FAQ markup lost its questions"

def player(root, side, v): return "".join(f'<script src="{root}room/{f}.js?v={v}" defer></script>\n' for f in ("screens", "night", "story", side))
page("", "Automations and websites for small online stores · TARANMOS", "Your online store takes the order, counts the stock, prints the label and messages the customer while you sleep. Fixed price, live in 21 days.", HOME, ld=[ORG, WEBSITE, faq_data(HOME)], tail=player("", "store", ROOM_V))
page("for-factories", "Barcode stock system for factory store rooms · TARANMOS", "Register says 500, rack says 410. A label on every bin and a scan on any phone keep one correct count. One store room running in 7 working days.", FACTORY, ld=[ORG, faq_data(FACTORY)], c="green", mode="factory", tail=player("../", "factory", HALL_V), image="og-factory.png", image_alt="A factory's store room: green walls, a violet rack with 24 coloured bins. Register says 500. Rack says 410. TARANMOS.")
page("services", "Online store, WhatsApp automation and dashboards · TARANMOS", "Online store, WhatsApp order automation, orders and inventory, business dashboards and custom tools for sellers in India and worldwide.", SERVICES, "services", c="violet")
page("work", "Work: a stock system in daily use, and a demo store · TARANMOS", "A barcode stock system used every day at a parts manufacturer, and a demo textile store where you can place a test order and send the WhatsApp updates.", WORK, "work", c="green", both=True)
page("about", "About · Founder-led team in Delhi, India · TARANMOS", "A four-person, founder-led team based in Delhi, India, building online stores and WhatsApp order systems for sellers worldwide.", ABOUT, "about", c="red", both=True)
page("free-store-check", "Free store check for Etsy and Instagram sellers · TARANMOS", "Send your Etsy or Instagram link and get a free 60-second video of three things costing you sales.", FORM, "check")
page("thanks", "Thank you · TARANMOS SOLUTIONS", "We got your request.", THANKS, noindex=True, c="green")
page("privacy", "Privacy · TARANMOS SOLUTIONS", "How TARANMOS SOLUTIONS handles your details.", PRIVACY, c="pale", both=True)
page("terms", "Terms · TARANMOS SOLUTIONS", "How TARANMOS SOLUTIONS works: refunds, prices, payments, revisions, timeline and ownership.", TERMS, c="pale", both=True)
print("built")
