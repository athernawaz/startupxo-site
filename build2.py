#!/usr/bin/env python3
"""Startupxo site . Usage: build2.py SITE_DIR PREVIEW_HTML"""
import os, re, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from content import PAGES, SERVICES, TESTI, NAME, LINE, BOOKING_URL, SCORECARD, REPORT, XO_EVAL, XO_PROOF, XO_ROLE, XO_PRODUCTS, XO_PHOTOS, XO_WORK, XO_CONTROL, XO_ASK, FINANCE, INDUSTRY_CASES, GAMES

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
DRAFTS = "--drafts" in sys.argv  # include draft posts (for review builds only, never for the live site)
SITE, PREVIEW = ARGS[0], ARGS[1]
import blog
blog.POSTS[:] = blog.load(include_drafts=DRAFTS)
BLOG_KEYS = blog.register(PAGES)
if blog.POSTS:
    PAGES["home"]["sections"].append({"t": "latest"})
SVC_KEYS = {k for k, _ in SERVICES}
import danish
DA = [False]  # True while a Danish page is rendered
E = html.escape

def phx(s):
    """[text] -> highlighted placeholder"""
    return re.sub(r"\[([^\]]+)\]", r'<span class="ph">\1</span>', s)

GA = """<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
window.sxoConsent=(function(){var K='sxo-consent',loaded=false;function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function load(){if(loaded)return;loaded=true;gtag('consent','update',{analytics_storage:'granted'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-8323PX4S91';document.head.appendChild(s);gtag('js',new Date());gtag('config','G-8323PX4S91',{anonymize_ip:true});}
function set(v){try{localStorage.setItem(K,v)}catch(e){}hide();if(v==='yes')load();}
function hide(){var b=document.getElementById('cookie-bar');if(b)b.hidden=true}
function open(){var b=document.getElementById('cookie-bar');if(b)b.hidden=false}
if(get()==='yes')load();
document.addEventListener('DOMContentLoaded',function(){if(!get())open();});
return {set:set,open:open};})();</script>"""
COOKIE_BAR = """<div id="cookie-bar" class="cookie-bar" role="dialog" aria-label="Cookie choice" hidden><p>We use Google Analytics cookies to understand how visitors use our site, but only if you allow it. <a href="/privacy/">Read more</a></p><div class="actions"><button class="btn ghost plain" type="button" onclick="sxoConsent.set('no')">Decline</button><button class="btn plain" type="button" onclick="sxoConsent.set('yes')">Accept</button></div></div>"""
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap"><link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2"><meta name="theme-color" content="#FFFFFF">'
CSS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "style.css")).read() + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "blog.css")).read()
import hashlib
CSSV = hashlib.md5(CSS.encode()).hexdigest()[:8]

# Logo: the X-with-an-O mark (same shape as SVG in make_assets.py) and the name. Colours come from style.css.
MARK = '<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64"/><path d="M10 10 54 54M10 54 32 32"/><circle cx="45.7" cy="18.3" r="8.25"/></svg>'
LOGO = f'<span class="logo">{MARK}<span class="l1">startup</span><span class="l2">xo</span></span>'

def book_attrs(link, where):
    """href + tracking for every 'book a call' button. Uses BOOKING_URL when set, else the contact page."""
    ev = f"if(window.gtag)gtag('event','book_call_click',{{location:'{where}'}})"
    if BOOKING_URL:
        return f'href="{BOOKING_URL}" target="_blank" rel="noopener" onclick="{ev}"'
    return f'href="{link("contact")}" onclick="{ev}"'

def btn_href(link, k, where):
    return book_attrs(link, where) if k == "book" else f'href="{link(k)}"'

def demo_attrs(where, app="eval"):
    """href + tracking for the buttons that open a clickable example. app: eval, proof, control, ask or finance-reporting."""
    slug = app if "-" in app else "xo-" + app
    return f"""href="/{slug}/example/" onclick="if(window.gtag)gtag('event','{slug.replace("-", "_")}_example_open',{{location:'{where}'}})\""""

# Escape closes the open menu: the burger menu on small screens, a dropdown on wide ones (it opens again on the next hover or focus)
MENU_JS = """<script>(function(){var t=document.querySelector('.top'),b=t.querySelector('.burger');
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;
if(t.classList.contains('open')){t.classList.remove('open');b.setAttribute('aria-expanded',false);b.focus();return}
t.querySelectorAll('.has-sub').forEach(function(l){if(!l.matches(':hover,:focus-within'))return;var a=l.firstElementChild;if(l.contains(document.activeElement)&&document.activeElement!==a)a.focus();l.classList.add('shut')})});
t.querySelectorAll('.sub a[href*="#"]').forEach(function(a){a.addEventListener('click',function(){t.classList.remove('open');b.setAttribute('aria-expanded',false);setTimeout(function(){a.blur();a.closest('.has-sub').classList.add('shut')},50)})});
t.querySelectorAll('.has-sub').forEach(function(l){function o(){l.classList.remove('shut')}l.addEventListener('mouseenter',o);l.addEventListener('focusout',function(e){if(!l.contains(e.relatedTarget))o()})})})();</script>"""

def managed(link): return link("services") + "#managed-services"   # a section of the services page

def nav(link, cur):
    def here(k): return ' aria-current="page"' if cur == k else ""
    svc_sub = "".join(f'<li><a href="{link(k)}"{here(k)}>{E(v)}</a></li>' for k, v in SERVICES[:3]) + f'<li><a href="{managed(link)}">Managed services</a></li><li><a href="{link("services")}"{here("services")}>All services</a></li>'
    prod_sub = "".join((f'<li class="subh">{"Agents that do the work" if k in XO_WORK else "Tools for the owner"}</li>' if k in ("xo-role", XO_WORK[0]) else "") + f'<li><a class="xoitem" href="{link(k)}"{here(k)}>{xo_logo(k)}{E(n)}</a></li>' for k, n, *_ in XO_PRODUCTS) + f'<li><a href="{link("products")}"{here("products")}>All products</a></li>'
    def ac(k): return here(k) or (' aria-current="true"' if (k == "services" and cur in SVC_KEYS) or (k == "products" and cur in [x[0] for x in XO_PRODUCTS]) else "")
    # language switch: always in the header, outside the phone menu. English-only pages lead to the Danish home page and say so.
    now, only_en = ("da" if DA[0] else "en"), cur not in danish.PATHS
    def lang(code, short, name, href, note=""):
        return f'<a href="{href}" lang="{code}" hreflang="{code}" aria-label="{short}, {name}"{note}{" aria-current=" + chr(34) + "true" + chr(34) if code == now else ""}>{short}</a>'
    langs = '<div class="langs" role="group" aria-label="Language">' + lang("en", "EN", "English", path_of(cur) if cur in PAGES else "/") + lang("da", "DA", "Dansk", danish.PATHS.get(cur, danish.PATHS["home"]), ' title="Denne side findes kun på engelsk. Gå til den danske forside."' if only_en else "") + "</div>"
    return f'''<header class="top"><div class="wrap">
<a class="brand" href="{link("home")}" aria-label="{NAME} home">{LOGO}</a>
{langs}
<button class="burger" type="button" aria-label="Menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded',this.closest('.top').classList.toggle('open'))"><i></i></button>
<nav class="nav" aria-label="Main"><ul class="menu">
<li class="has-sub"><a href="{link("services")}"{ac("services")}>Services</a><ul class="sub">{svc_sub}</ul></li>
<li class="has-sub"><a href="{link("products")}"{ac("products")}>Products</a><ul class="sub">{prod_sub}</ul></li>
<li><a href="{link("about-us")}"{ac("about-us")}>About us</a></li>
{f'<li><a href="{link("blog")}"' + (' aria-current="page"' if cur.startswith("blog") else "") + '>Insights</a></li>' if blog.POSTS else ""}
<li><a class="btn" {book_attrs(link, "nav")}>Let's talk</a></li>
</ul></nav></div></header>{MENU_JS}'''

def footer(link):
    return f'''<section class="fcta"><div class="wrap"><div class="say"><span class="eyebrow">Your next chapter</span><h2>Good change starts with a conversation.</h2><p>Tell us where you are. Let's work out what comes next.</p></div><div class="go"><a class="btn" {book_attrs(link, "footer")}>Book a free intro call</a><p>30 minutes. No slides. No obligation.</p></div></div></section>
<footer><div class="wrap">
<div class="cols">
<div><a class="brand" href="{link("home")}" aria-label="{NAME} home">{LOGO}</a><p style="margin-top:14px;max-width:32ch">{LINE}.<br>Copenhagen, Denmark<br>CVR 39585227</p><p style="margin-top:10px"><a href="mailto:info@startupxo.dk">info@startupxo.dk</a><br><a href="mailto:sales@startupxo.dk">sales@startupxo.dk</a></p></div>
<div><h2>Products</h2><ul>{"".join(f'<li><a href="{link(k)}">{E(n)}</a></li>' for k, n, *_ in XO_PRODUCTS)}<li><a href="{link("products")}">All products</a></li></ul></div>
<div><h2>Explore</h2><ul><li><a href="{link("services")}">Services</a></li><li><a href="{managed(link)}">Managed Services</a></li><li><a href="{link("scorecard")}">AI Readiness Scorecard</a></li><li><a href="{link("sample-report")}">Sample report</a></li>{f'<li><a href="{link("blog")}">Insights</a></li>' if blog.POSTS else ""}<li><a href="{link("games")}">Games</a></li></ul></div>
<div><h2>Company</h2><ul><li><a href="{link("about-us")}">About us</a></li><li><a href="{link("software-and-systems")}">Platforms</a></li></ul></div>
<div><h2>General</h2><ul><li><a href="{link("privacy")}">Privacy &amp; cookies</a></li><li><a href="#" onclick="sxoConsent.open();return false">Cookie settings</a></li><li><a href="{link("contact")}">Contact us</a></li></ul></div>
</div>
<div class="base"><span>© 2026 {NAME}</span><span class="social"><a href="https://x.com/StartupXo" target="_blank" rel="noopener" aria-label="Startupxo on X">X</a> <a href="https://www.linkedin.com/company/9352452/" target="_blank" rel="noopener">LinkedIn</a></span></div>
</div></footer>'''

FIG = [0]
CUR = ["home"]
U = "https://images.unsplash.com/"
PHOTOS = {
 1: ("photo-1522071820081-009f0129c71c", "Annie Spratt", "Team collaborating around a laptop"),
 2: ("photo-1758873269108-7c03a92f7586", "Vitaly Gariev", "Woman presenting to colleagues at a whiteboard"),
 3: ("photo-1763128516808-785e80c1dd68", "Esten Erbol", "Developer working across several monitors"),
 4: ("photo-1763038311036-6d18805537e5", "Apex Virtual Education", "Analyst working with charts and graphs"),
 5: ("photo-1785682117028-6fcf2c0b515b", "Valentin Lacoste", "Technician working on server equipment"),
 6: ("photo-1600880292089-90a7e086ee0c", "krakenimages", "Team members joining hands"),
 7: ("photo-1556745753-b2904692b3cd", "Patrick Tomasso", "Retail worker at a checkout counter"),
 8: ("photo-1581094480465-4e6c25fb4a52", "ThisisEngineering", "Engineer wearing a hard hat"),
 9: ("photo-1758762641372-e3b52bf061d4", "tommao wang", "People working at computers in a modern office"),
 11: ("photo-1758521541324-d304c5303fe5", "Vitaly Gariev", "Woman on a video call"),
 12: ("photo-1787647561979-da6797612e4d", "Vitaly Gariev", "Team collaborating in a design workspace"),
}
PAGE_IMGS = {
 "home": [8, 1, 3, 4, 5, 9],
 "digital-transformation": [2, 7], "data-and-ai": [4, 12], "cloud-computing": [5, 11],
 "business-application-services": [9, 1], "it-outsourcing-consulting": [11, 9, 6],
 "custom-development": [3, 12], "software-and-systems": [4, 2], "about-us": [1, 6],
}
def visual(kind, scene_spec=None):
    FIG[0] += 1
    if scene_spec:
        VIS_I[0] += 1  # keeps the photo order of the other sections
        return scene(scene_spec)
    lst = PAGE_IMGS.get(CUR[0], [])
    i = sum(1 for _ in range(0)) 
    idx = VIS_I[0]; VIS_I[0] += 1
    pid = lst[idx] if idx < len(lst) else 1
    ph, who, alt = PHOTOS[pid]
    src = f"{U}{ph}?w=1200&q=70&fm=jpg&fit=crop"
    return (f'<figure><div class="visual"><img src="{src}" alt="{E(alt)}" data-credit="Photo: {E(who)} / Unsplash" loading="lazy" decoding="async" onerror="this.remove()"></div>'
            f'</figure>')
VIS_I = [0]
# Silent 12-second loop in static/ (copenhagen.*), joined from three Pexels clips (free licence):
# cyclists 17232825 (Alexis B), evening harbour 39312668 (Selim Karadayı), canal boat 31121635 (Damir K).
# Starts by itself unless the visitor asked for less motion or less data; the button always pauses or plays it.
HERO_VIDEO = ('''<div class="hero-video"><video muted loop playsinline preload="none" poster="/copenhagen.webp" width="960" height="720" aria-label="Copenhagen: cyclists on a street, people walking by the harbour and a canal boat" data-credit="Videos: Alexis B, Selim Karadayı, Damir K / Pexels"><source src="/copenhagen.mp4" type="video/mp4"></video>'''
              '''<button type="button" class="vbtn" aria-label="Play video"></button></div>'''
              '''<script>(function(){var b=document.querySelector(".vbtn"),v=b.previousElementSibling,c=navigator.connection;'''
              '''function s(){b.classList.toggle("on",!v.paused);b.setAttribute("aria-label",v.paused?"Play video":"Pause video")}'''
              '''function go(){var p=v.play();if(p)p.catch(function(){})}v.addEventListener("play",s);v.addEventListener("pause",s);'''
              '''b.addEventListener("click",function(){v.paused?go():v.pause()});'''
              '''if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(c&&c.saveData))go()})();</script>''')
PRIVACY = '''<section class="head"><div class="wrap"><span class="eyebrow">Privacy</span><h1>Privacy &amp; cookies</h1><p class="lead">Last updated 31 December 2026</p></div></section>
<section><div class="wrap"><article class="prose">
<h2>Who we are</h2><p>Startupxo (CVR 39585227), Copenhagen, Denmark, is responsible for the personal data processed on startupxo.dk.</p>
<h2>What we collect</h2><p>If you ask for the detailed report of our AI Readiness Scorecard, we store your name, work email, and, if you give them, your company and job title, together with your answers and score. We use them to follow up on your result, to offer you a call about it, and to tell you about our services if you agreed to that. The data is stored with Cloudflare in the EU, kept for up to two years after our last contact, and deleted sooner if you ask. The legal basis is your consent, which you can withdraw at any time.</p><p>If you email us at info@startupxo.dk or sales@startupxo.dk, we receive your name, email address and message, and we use them only to answer you. Our email is delivered through Cloudflare (Email Routing) and stored in Gmail (Google). If you contact us on LinkedIn or X, those platforms process your messages under their own privacy policies, and we use your details only to answer you.</p>
<h2>Cookies and analytics</h2><p>We use Google Analytics 4 to understand how visitors use the site, for example which pages are read. Google Analytics only runs, and only sets cookies, if you click "Accept" in the cookie banner. If you decline, no analytics cookies are set. We store your choice in your browser's local storage.</p>
<p>Google Analytics is provided by Google Ireland Ltd. Data may be transferred to Google LLC in the USA under the EU-US Data Privacy Framework. We have enabled IP anonymisation and do not use the data for advertising.</p>
<p>You can change your choice at any time: <a href="#" onclick="sxoConsent.open();return false">open cookie settings</a>.</p>
<h2>Friend rooms in Bandar Killa</h2><p>If you play our game Bandar Killa with friends, the players' devices connect straight to each other. For that, the other devices in the room receive your IP address, as in most online games, along with the player name you typed and your moves. We do not receive the name, the moves or the scores. To help the devices find each other, we store the room code and the technical connection details, which can include IP addresses, with Cloudflare. We remove these details when the devices have found each other or the room closes, and anything left over the next time someone uses a room. Your device also asks a Cloudflare server for its own public address. To stop people from guessing room codes, we count attempts per connection with a scrambled value, which is removed in the same way. There is no chat, and no account.</p>
<h2>Photos and embedded content</h2><p>Some images are loaded from Unsplash and X (Twitter) servers. When your browser loads them, those services receive your IP address, as with any website.</p>
<h2>Your rights</h2><p>You have the right to access, correct and delete your personal data, and to object to processing. Email <a href="mailto:info@startupxo.dk">info@startupxo.dk</a> to use your rights. You can also complain to the Danish Data Protection Agency (Datatilsynet), datatilsynet.dk.</p>
</article></div></section>'''

RECORD = '''<figure><div class="record" role="img" aria-label="Example: AI drafts, the team reviews, a named owner decides">
<div class="record-head"><span>Transformation board · TX-014</span><span class="tag">In progress</span></div>
<div class="row"><span class="who">AI</span><span>Analyse last quarter's order data and draft three automation options</span><span class="tag done">Drafted</span></div>
<div class="row"><span class="who">Team</span><span>Validate with operations and pilot the strongest option</span><span class="tag">Testing</span></div>
<div class="row"><span class="who">Owner</span><span>Approve rollout and own the outcome</span><span class="tag person">Decides</span></div>
</div></figure>'''

def logo_svg(name):
    """Brand mark from logos/, inlined; decorative because the name is printed next to it."""
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "logos", name + ".svg")) as f:
        return f.read().strip().replace("<svg ", '<svg aria-hidden="true" ', 1)

# Motion illustrations (illustrations/): at most two different scenes per page. content.py picks one with scene="key" or "key obsidian".
ILLU = os.path.join(os.path.dirname(os.path.abspath(__file__)), "illustrations")
sys.path.insert(0, ILLU)
import scenes
SCENES = {sc.key: sc for sc in (fn() for fn in scenes.ALL)}
SCENE_ALT = {
    "reviewer": "Illustration: a hand stamps its approval on the top one of three drafts that came out of a machine",
    "architect": "Illustration: a person holds a ruler level across a large board, and every row of data lines up with it",
    "keeper": "Illustration: a person turns their own key in a cloud, and every drawer inside is closed",
    "workshop": "Illustration: two colleagues at a priority board, with the most valuable note circled",
    "watch": "Illustration: a person at a desk watches three lines on a screen. One dropped and runs level again after they stepped in",
}
# XO product loops (illustrations/products.py): 8 seconds, they start and end on the finished sheet. One per page, with a pause button.
import products
import industries
LOOPS = {L.key: L for L in (fn() for fn in products.ALL)}
LOOP_ALT = {
    "role": "Animation: routine tasks pass straight through a role sheet for a support agent. A refund stops at a gate until a person approves it, and that person signs the sheet.",
    "eval": "Animation: four cases pass under a magnifying glass. Three pass. One is lifted out because the agent made up a number, and a person sets the switch to pause and signs the test report.",
    "proof": "Animation: words in three company documents are linked to the answers in a customer's questionnaire. A person signs it when every answer has its source.",
    "control": "Animation: three agents work on their own. One reaches a limit and stops. A person approves the next step, the log records it, and the person signs the week.",
    "ask": "Animation: someone asks why an invoice was stopped. The answer points to the words in the order, and a person approves the email to the supplier.",
    "finance": "Animation: an agent compares orders, deliveries and invoices. One matches, one waits for a person because the price is too high, and one is stopped because of a new bank account.",
}
def loop(k):
    rd = lambda f: open(os.path.join(ILLU, f)).read().strip()
    css = re.sub(r"\s*\n\s*", "", re.sub(r"/\*.*?\*/", "", rd("products.css"), flags=re.S))
    return (f'<style>{css}{"".join(LOOPS[k].css)}</style><figure><div class="xop xop-{k}"><svg viewBox="0 0 800 600" role="img" aria-label="{E(LOOP_ALT[k])}">{LOOPS[k].svg}</svg>'
            f'</div><figcaption>Example, case company<button type="button" class="vbtn" aria-label="Pause animation" hidden></button></figcaption><script>{rd("loop.js")}</script></figure>')
SCENES_ON_PAGE = []
def scene(spec):
    """Plays once in view and rests. Without JavaScript, or with reduced motion on, visitors see the final frame."""
    k, _, tone = spec.partition(" ")
    assert k not in SCENES_ON_PAGE and len(SCENES_ON_PAGE) < 2, f"{CUR[0]}: use at most two different scenes per page"
    rd = lambda f: open(os.path.join(ILLU, f)).read().strip()
    squash = lambda c: re.sub(r"\s*\n\s*", "", re.sub(r"/\*.*?\*/", "", c, flags=re.S)).strip()
    base = "" if SCENES_ON_PAGE else squash(rd("scene.css"))
    SCENES_ON_PAGE.append(k)
    return (f'<style>{base}{"".join(SCENES[k].css)}{squash(rd("tail.css"))}</style>'
            f'<figure><div class="visual scene {tone}"><div class="sxo-icon sxo-scene sxo-{k}" role="img" aria-label="{E(SCENE_ALT[k])}">'
            f'<svg viewBox="0 0 480 360" aria-hidden="true" focusable="false">{SCENES[k].svg}</svg></div></div></figure><script>{rd("player.js")}</script>')

XO_KEYS = [x[0] for x in XO_PRODUCTS]
def xo_logo(k):
    """Black product icon from logos/xo-*.svg. It takes the text colour, so it turns white on dark. Decorative: the name is printed next to it."""
    return f'<span class="xologo">{logo_svg(k)}</span>'
def xo_head(k, s, buttons, card, note=""):
    """Top of a product page: icon and name, headline, photo of people, and a small example on the photo's lower edge."""
    ph = XO_PHOTOS[k]
    return (f'<section class="head xohead"><div class="wrap"><div class="txt"><p class="xoname">{xo_logo(k)}{E(s["eyebrow"])}</p><h1>{E(s["h"])}</h1><p class="lead">{E(s["p"])}</p>'
            f'<div class="actions">{buttons}</div>{note}</div>'
            f'<div class="xofig"><img src="/{k}-people.webp" width="1600" height="900" alt="{E(ph["alt"])}" data-credit="{E(ph["credit"])}" fetchpriority="high">{card}</div></div></section>')

NEW = "<p>This is new, and we are looking for the first companies to try it with.</p>"
def ticks(items):
    out = []
    for it in items:
        if isinstance(it, tuple):
            t, d = it
            out.append(f"<li><b>{E(t)}</b>{(': ' + E(d)) if d else ''}</li>")
        else:
            out.append(f"<li>{E(it)}</li>")
    return f'<ul class="ticks">{"".join(out)}</ul>'

def render(s, link, idx):
    t = s["t"]
    # section tone: obsidian band when content.py sets dark=True ("glow" adds the one radial glow a page may have), else canvas / white in turn
    tone = {True: "dark-section", "glow": "dark-section glow"}.get(s.get("dark"), "alt" if idx % 2 == 1 else "")
    alt = f' class="{tone}"' if tone else ""; tone = " " + tone if tone else ""
    if t == "hero":
        (l1, k1, _), (l2, k2, _) = s["buttons"]
        return (f'<section class="hero"><div class="wrap"><div class="hero-meta"><span>{E(s["eyebrow"])}</span><span>{E(s["place"])}</span></div>'
                f'<div class="hero-main"><h1>{E(s["h"]).replace(chr(10), "<br>")} <em>{E(s["accent"])}</em></h1>{HERO_VIDEO}</div>'
                f'<div class="hero-foot"><p class="lead">{E(s["p"])}</p>'
                f'<div class="go"><a class="btn" {btn_href(link, k1, "hero")}>{E(l1)}</a><a class="small" {btn_href(link, k2, "hero")}>{E(l2)}</a></div></div></div></section>')
    if t == "head":
        extra = ""
        if s.get("p2"): extra += f'<p class="lead">{E(s["p2"])}</p>'
        if s.get("button"): extra += f'<div class="actions"><a class="btn" {btn_href(link, s["button"][1], "head")}>{E(s["button"][0])}</a></div>'
        if s.get("social"): extra += '<div class="social"><span>Follow us</span><a href="https://x.com/StartupXo" target="_blank" rel="noopener">X</a><a href="https://www.linkedin.com/company/9352452/" target="_blank" rel="noopener">LinkedIn</a></div>'
        p = f'<p class="lead">{E(s["p"])}</p>' if s.get("p") else ""
        copy = f'<span class="eyebrow">{E(s["eyebrow"])}</span><h1>{E(s["h"])}</h1>{p}{extra}'
        if s.get("scene"): return f'<section class="head"><div class="wrap with-scene"><div>{copy}</div>{scene(s["scene"])}</div></section>'
        return f'<section class="head"><div class="wrap">{copy}</div></section>'
    if t == "split":
        eb = f'<span class="eyebrow">{E(s["eyebrow"])}</span>' if s.get("eyebrow") and s.get("eyebrow") != s.get("h") else ""
        ps = "".join(f"<p>{E(x)}</p>" for x in s["p"])
        bl = ticks(s["bullets"]) if s.get("bullets") else ""
        bt = f'<div class="actions"><a class="btn" href="{link(s["button"][1])}">{E(s["button"][0])}</a></div>' if s.get("button") else ""
        if s.get("textlink"): bt = f'<div class="actions"><a class="textlink" href="{link(s["textlink"][1])}">{E(s["textlink"][0])}</a></div>'
        ps += "".join(f'<p class="fact">{E(f)} {", ".join(f"""<a href="{u}" target="_blank" rel="noopener">{E(l)}</a>""" for l, u in src)}</p>' for f, src in s.get("facts") or [])
        sid = f' id="{s["id"]}"' if s.get("id") else ""
        return f'<section{alt}{sid}><div class="wrap split{" flip" if s.get("flip") else ""}"><div class="txt">{eb}<h2>{E(s["h"])}</h2>{ps}{bl}{bt}</div>{visual(s.get("visual"), s.get("scene"))}</div></section>'
    if t == "motion":
        return f'<section{alt}><div class="wrap split motion"><div class="txt"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p>{ticks(s["bullets"])}</div>{loop(s["loop"])}</div></section>'
    if t == "bullets_split":
        intro = f'<p>{E(s["intro"])}</p>' if s.get("intro") else ""
        bl = ticks(s["bullets"]) if s["bullets"] else ""
        bt = f'<div class="actions"><a class="btn" {btn_href(link, s["button"][1], "section")}>{E(s["button"][0])}</a></div>' if s.get("button") else ""
        return f'<section{alt}><div class="wrap split"><div class="txt"><h2>{E(s["h"])}</h2>{intro}{bl}{bt}</div>{visual("shape")}</div></section>'
    if t == "phases":
        items = "".join(f'<div class="phase"><h3>{E(h)}</h3>{ticks(l)}</div>' for h, l in s["items"])
        lk = f'<div class="actions" style="margin-top:44px"><a class="btn ghost" href="{link(s["link"][1])}">{E(s["link"][0])}</a></div>' if s.get("link") else ""
        return f'<section class="dark-section"><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"]).replace(chr(10), "<br>")}</h2><p>{E(s["intro"])}</p></div><div class="phases">{items}</div>{lk}</div></section>'
    if t == "routines":   # routine work: what the agent does, and what its owner decides. On phones each row becomes a block, labelled by data-l.
        rows = "".join(f'<tr><th scope="row"><a href="{link(k)}">{E(h)}</a></th><td data-l="The agent">{E(a)}</td><td data-l="The owner" class="own">{E(o)}</td></tr>' for h, a, o, k in s["items"])
        more = f'<div class="actions after"><a class="textlink" href="{link(s["textlink"][1])}#{s["textlink"][2]}">{E(s["textlink"][0])}</a></div>' if s.get("textlink") else ""
        return (f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2></div>'
                f'<table class="duty"><thead><tr><th scope="col">The work</th><th scope="col">The agent</th><th scope="col" class="own">The owner</th></tr></thead><tbody>{rows}</tbody></table>{more}</div></section>')
    if t == "cases":   # one example case per industry, or a single one with only="key". Without JavaScript all of them show, one after the other; cases.js turns them into tabs.
        tabs = "".join(f'<a href="#{c["key"]}" id="tab-{c["key"]}">{industries.svg(c["key"])}<span>{E(c["name"])}</span></a>' for c in INDUSTRY_CASES)
        H = "h3" if s.get("h") else "h2"
        who = {"agent": "The agent", "owner": "A person"}
        def case(c):
            steps = "".join(f'<li class="{w}"><b>{who[w]}</b><span>{E(x)}</span></li>' for w, x in c["steps"])
            more = "" if not s.get("only") else f'<dt>Other tasks that fit</dt><dd>{E(", ".join([c["more"][0]] + [m[0].lower() + m[1:] for m in c["more"][1:]]))}</dd>'   # not on the front page, which stays short
            tr = f'<a class="textlink" href="{link(c["try_"][1])}">{E(c["try_"][0])}</a>' if c.get("try_") else ""
            return (f'<article class="case" id="{c["key"]}"><div class="about"><span class="eyebrow">Example · {E(c["name"])}</span><{H} class="task">{E(c["task"])}</{H}><p>{E(c["today"])}</p></div>'
                    f'<ol class="flow">{steps}</ol>'
                    f'<div class="facts"><dl><dt class="own">The owner</dt><dd>{E(c["owner"])}</dd><dt>Not the agent\'s job</dt><dd>{E(c["never"])}</dd>{more}</dl>{tr}</div></article>')
        if s.get("only"):
            c = next(c for c in INDUSTRY_CASES if c["key"] == s["only"])
            return f'<section{alt}><div class="wrap cases single">{case(c)}<div class="casefoot"><p>This is an example of what we could build, not work we have done for a client.</p><a class="textlink" href="{link("home")}#industry-cases">See examples from other industries</a></div></div></section>'
        js = open(os.path.join(ILLU, "cases.js")).read().strip()
        return (f'<section{alt} id="industry-cases"><div class="wrap cases"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["intro"])}</p></div><nav class="picker" aria-label="Choose an industry">{tabs}</nav>{"".join(map(case, INDUSTRY_CASES))}'
                f'<div class="casefoot"><p>These are examples of what we could build, not client work.</p><a class="btn" {book_attrs(link, "industry_case")}>Talk about your task</a></div></div></section><script>{js}</script>')
    if t == "steps":   # the three ways to start, short. The full version is "offers" on the services page.
        items = "".join(f'<li><h3>{E(h)}</h3><span class="meta">{E(m)}</span><p>{E(d)}</p></li>' for h, m, d in s["items"])
        l, k, anchor = s["button"]
        return (f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2></div>'
                f'<ol class="steps3">{items}</ol><div class="actions after"><a class="btn ghost" href="{link(k)}#{anchor}">{E(l)}</a></div></div></section>')
    if t == "line":   # one sentence and a link
        return f'<section class="line{tone}"><div class="wrap"><p>{E(s["text"])}</p><a class="btn ghost" href="{link(s["button"][1])}">{E(s["button"][0])}</a></div></section>'
    if t == "meaning":   # what the name and the logo mean
        return f'<section{alt}><div class="wrap split"><div class="txt"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2>{"".join(f"<p>{E(p)}</p>" for p in s["p"])}</div><figure class="bigmark">{MARK}</figure></div></section>'
    if t == "ownagent":   # the agent that prepares the weekly article: our own rule, applied to us
        return (f'<section{alt}><div class="wrap split top-aligned"><div class="txt"><span class="eyebrow">An agent we run ourselves</span><h2>An agent prepares our weekly article. A person publishes it.</h2>'
                f'<p>We do not build an agent without an owner, and that goes for our own. From 29 December 2026, no article goes live before a person at {NAME} has read and approved it.</p></div>'
                f'<dl class="who sheet"><dt>On its own</dt><dd>Finds the week\'s news, opens every source and writes a draft with links.</dd><dt>Asks first</dt><dd>Publishing. The draft waits until a person says yes.</dd>'
                f'<dt>Not its job</dt><dd>Changing the rules it works by.</dd><dt class="own">The owner</dt><dd>Our editor, who approves, changes or stops each article.</dd></dl></div></section>')
    if t == "statement":
        return f'<section class="statement{tone}"><div class="wrap"><p class="big">{E(s["text"])}</p><a class="btn" href="{link(s["button"][1])}">{E(s["button"][0])}</a></div></section>'
    if t == "highlight":
        return f'<section{alt} class="highlight"><div class="wrap"><div class="sec-intro" style="margin:0"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["label"])}</p></div><div class="big">{E(s["num"])}</div></div></section>'.replace(f'<section{alt} class="highlight">', f'<section class="highlight{tone}">')
    if t == "partners":
        ps = "".join(f'<div class="partner"><div class="plogo"><a href="{u}" target="_blank" rel="noopener">{E(n)}</a><small>{E(cap)}</small></div><p>{E(d)}</p></div>' for n, cap, d, u in s["partners"])
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div><div class="partners">{ps}</div></div></section>'
    if t == "cards":
        head = ""
        if s.get("h"):
            head = f'<div class="sec-intro"><h2>{E(s["h"])}</h2>{("<p>" + E(s["intro"]) + "</p>") if s.get("intro") else ""}</div>'
        H = ("h3", "h3") if s.get("h") else ('h2 class="h3"', "h2")   # no section heading above: the cards are the next level
        cards = ""
        for n, h, d, bl, k in s["items"]:
            more = f'<a class="more" href="{link(k)}">Read more</a>' if k else ""
            dd = f"<p>{E(d)}</p>" if d else ""
            cards += f'<div class="card"><span class="n">{n}</span><{H[0]}>{E(h)}</{H[1]}>{dd}{ticks(bl) if bl else ""}{more}</div>'
        return f'<section{alt}><div class="wrap">{head}<div class="cards{" two" if s.get("cols") == 2 else ""}">{cards}</div></div></section>'
    if t == "practices":   # the three core practices: what we build, and what we run after launch
        cards = "".join(f'<div class="card"><span class="n">{n}</span><h2 class="h3">{E(h)}</h2><p>{E(d)}</p><div><h3 class="meta">We build</h3>{ticks(bl)}</div><div><h3 class="meta">We run</h3>{ticks(rl)}</div><a class="more" href="{link(k)}">Read more</a></div>' for n, h, d, bl, rl, k in s["items"])
        return f'<section{alt}><div class="wrap"><div class="cards">{cards}</div></div></section>'
    if t == "stat":
        return f'<section class="stat-band"><div class="wrap"><span class="big">{E(s["num"])}</span><span class="lbl">{E(s["label"])}</span></div></section>'
    if t == "logos":
        lg = "".join(f'<h3 class="logos-h">{E(g)}</h3><ul class="logos">' + "".join(f"<li>{logo_svg(f)}<span>{E(n)}</span></li>" for n, f in items) + "</ul>" for g, items in s["groups"])
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div>{lg}</div></section>'
    if t == "journey":
        st = "".join(f'<div class="jstep"><span class="n">Step {i+1}</span><h3>{E(h)}</h3><p>{E(d)}</p></div>' for i, (h, d) in enumerate(s["items"]))
        cl = f'<p class="jclose">{E(s["close"])}</p>' if s.get("close") else ""
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><h2>{E(s["h"])}</h2></div><div class="journey">{st}</div>{cl}</div></section>'
    if t == "glance":
        g = "".join(f'<div><strong>{phx(E(n))}</strong><h3>{E(h)}</h3><p>{E(d)}</p></div>' for n, h, d in s["items"])
        return f'<section class="dark-section"><div class="wrap"><div class="sec-intro"><span class="eyebrow">At a glance</span><h2>{NAME} at a glance</h2></div><div class="glance">{g}</div></div></section>'
    if t == "missionvision":
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><h2>{E(s["h"])}</h2></div><div class="mv"><div><span class="eyebrow">Our mission</span><p>{E(s["mission"])}</p></div><div class="dark-section"><span class="eyebrow">Our vision</span><p>{E(s["vision"])}</p></div></div></div></section>'
    if t == "pillars":
        c = "".join(f'<div class="card"><span class="n">0{i+1}</span><h3>{E(h)}</h3><p>{E(d)}</p></div>' for i, (h, d) in enumerate(s["items"]))
        more = f'<p class="aside">{E(s["aside"][0])} <a href="{link(s["aside"][2])}">{E(s["aside"][1])}</a></p>' if s.get("aside") else ""
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><h2>{E(s["h"])}</h2></div><div class="cards">{c}</div>{more}</div></section>'
    if t == "testimonials":
        q = ""
        for k in s["items"]:
            txt, nm, role = TESTI[k]
            q += f'<blockquote><p>{E(txt)}</p><cite>{E(nm)}{("<small>" + E(role) + "</small>") if role else ""}</cite></blockquote>'
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">Testimonials</span><h2>What our clients say</h2></div><div class="tgrid">{q}</div></div></section>'
    if t == "products":
        c = "".join(f'<div class="prod"><span class="ic" aria-hidden="true">{E(n[:2])}</span><div><h3>{E(n)}</h3><p><b>{E(h)}.</b> {E(d)}</p></div></div>' for n, h, d in s["items"])
        return f'<section{alt}><div class="wrap"><div class="pgrid">{c}</div></div></section>'
    if t == "contact":
        book = (f'<li><b>Pick a time</b> for a free 30-minute call in our calendar.</li><li><b>Tell us a few lines</b> about your goals when you book, so we come prepared.</li><li><b>You get a practical first step</b>, whether or not we work together.</li>'
                if BOOKING_URL else
                '<li><b>Email us</b> at <a href="mailto:sales@startupxo.dk">sales@startupxo.dk</a> or message us on LinkedIn with a few lines about your goals.</li><li><b>We reply within two working days</b> to book a 30-minute call.</li><li><b>You get a practical first step</b>, whether or not we work together.</li>')
        acts = (f'<a class="btn" {book_attrs(link, "contact")}>Book a free intro call</a><a class="btn ghost" href="https://www.linkedin.com/company/9352452/" target="_blank" rel="noopener">Message us on LinkedIn</a>'
                if BOOKING_URL else
                '<a class="btn" href="https://www.linkedin.com/company/9352452/" target="_blank" rel="noopener" onclick="if(window.gtag)gtag(\'event\',\'book_call_click\',{location:\'contact_linkedin\'})">Message us on LinkedIn</a>')
        return f'''<section class="head"><div class="wrap"><span class="eyebrow">Contact</span><h1>Let's talk about where AI can help you</h1><p class="lead">A free, no-obligation intro call about a project or a managed service. Tell us about your situation and we'll suggest a practical first step.</p></div></section>
<section><div class="wrap contact-grid">
<div class="info"><h2>Reach us</h2><dl>
<div><dt>General</dt><dd><a href="mailto:info@startupxo.dk">info@startupxo.dk</a></dd></div>
<div><dt>Sales</dt><dd><a href="mailto:sales@startupxo.dk" onclick="if(window.gtag)gtag('event','email_click',{{location:'contact_sales'}})">sales@startupxo.dk</a></dd></div>
<div><dt>LinkedIn</dt><dd><a href="https://www.linkedin.com/company/9352452/" target="_blank" rel="noopener">Startupxo on LinkedIn</a></dd></div>
<div><dt>X</dt><dd><a href="https://x.com/StartupXo" target="_blank" rel="noopener">@StartupXo</a></dd></div>
<div><dt>Location</dt><dd>Copenhagen, Denmark</dd></div>
<div><dt>CVR</dt><dd>39585227</dd></div></dl></div>
<div class="contact-cta"><h2>What happens next</h2><ol class="steps">{book}</ol>
<div class="actions">{acts}</div></div>
</div></section>'''
    if t == "also":
        rows = "".join(f'<li><a href="{link(k)}"{' class="has-logo"' if k in XO_KEYS else ""}>{xo_logo(k) if k in XO_KEYS else ""}<b>{E(h)}</b><span>{E(d)}</span></a></li>' for h, d, k in s["items"])
        return f'<section{alt}><div class="wrap"><div class="sec-intro">{f'<span class="eyebrow">{E(s["eyebrow"])}</span>' if s.get("eyebrow") else ""}<h2>{E(s["h"])}</h2>{f'<p>{E(s["intro"])}</p>' if s.get("intro") else ""}</div><ul class="also">{rows}</ul></div></section>'
    if t == "reportteaser":   # a large picture of the report, drawn from REPORT so it always matches the real page
        rows = "".join(f'<li><span>{n}</span><b>{E(c[0])}</b><span>{E(c[2])} hours a year</span><em>{E(c[4])}</em></li>' for n, c in enumerate(REPORT["cases"][:4], 1))
        pic = (f'<a class="reportpic" href="{link(s["button"][1])}" tabindex="-1" aria-hidden="true"><div class="sheet"><div class="top"><b>{E(REPORT["company"])}</b><span class="flag">Example, case company</span></div>'
               f'<div class="cols"><div><h3>AI readiness, {E(REPORT["level"])}</h3>{score_bars()}</div><div><h3>Ranked use cases</h3><ol>{rows}</ol></div></div></div></a>')
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div>{pic}<div class="actions after"><a class="btn" href="{link(s["button"][1])}">{E(s["button"][0])}</a></div></div></section>'
    if t == "evalhead":
        p, n = XO_EVAL["after"]
        cells = "".join(f'<i class="{"no" if i in XO_EVAL["after_failed"] else ""}"></i>' for i in range(1, n + 1))
        card = (f'<div class="excerpt evalbox"><span class="flag">Example, case company</span><h2>{E(XO_EVAL["agent"])}</h2>'
                f'<div class="evalcells" role="img" aria-label="{n} test cases: {p} passed, {n - p} failed">{cells}</div><p><b>{p} of {n} answers passed.</b> Now it waits for a person to review and sign.</p></div>')
        return xo_head("xo-eval", s, f'<a class="btn" {book_attrs(link, "xo_eval")}>Book a free intro call</a><a class="btn ghost" {demo_attrs("head")}>Try the example check</a>', card)
    if t == "evalfound":
        (a, n), (b, m) = XO_EVAL["before"], XO_EVAL["after"]
        rows = "".join(f'<li><strong>{c}</strong><div><h3>{E(h)}</h3><p>{E(d)}</p></div></li>' for c, h, d in XO_EVAL["patterns"])
        return (f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div>'
                f'<ol class="evalfound">{rows}</ol><p class="jclose">The first draft passed {a} of {n} cases. After new instructions it passed {b} of {m}, and one answer had become too long.</p>'
                f'<div class="actions" style="margin-top:32px"><a class="btn" {demo_attrs("findings")}>Try the example check</a></div></div></section>')
    if t == "evalband":
        return f'<section class="band managed{tone}"><div class="wrap"><div><span class="eyebrow">XO Eval</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div><a class="btn ghost" href="{link("xo-eval")}">See XO Eval</a></div></section>'
    if t == "proofhead":
        P = XO_PROOF
        card = (f'<div class="excerpt evalbox proofbox"><span class="flag">Example, case company</span><div><h2>Your customer asks</h2><p>{E(P["q"])}</p></div>'
                f'<div><h2>Proof in your own document</h2><blockquote>{E(P["quote"])}</blockquote><p>{E(P["source"])}. The company and the text are made up.</p></div></div>')
        return xo_head("xo-proof", s, f'<a class="btn" {book_attrs(link, "xo_proof")}>Book a free intro call</a><a class="btn ghost" {demo_attrs("head", "proof")}>Try the example</a>', card)
    if t == "rolehead":
        # one step of each kind; the rest is in XO_ROLE["steps"]
        first = {b: a for a, b in reversed(XO_ROLE["steps"])}
        rows = "".join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for b, a in reversed(first.items()))
        card = f'<div class="excerpt evalbox"><span class="flag">{E(XO_ROLE["company"])}</span><h2>{E(XO_ROLE["agent"])}, trial period</h2><ol>{rows}</ol></div>'
        return xo_head("xo-role", s, f'<a class="btn" {book_attrs(link, "xo_role")}>Book a free intro call</a>', card, "<p>XO Role is new, and we are looking for the first companies to try it with.</p>")
    if t == "controlhead":
        top = max(sum(r[1:]) for r in XO_CONTROL)
        rows = "".join(f'<li><span>{E(n)}</span><span class="mix" role="img" aria-label="{a} on its own, {b} asked a person, {c} stopped"><i class="s-ok" style="width:{100*a/top:.1f}%"></i><i class="s-ask" style="width:{100*b/top:.1f}%"></i>{f'<i class="s-flag" style="width:{100*c/top:.1f}%"></i>' if c else ""}</span><b>{a+b+c}</b></li>' for n, a, b, c in XO_CONTROL)
        card = (f'<div class="excerpt evalbox"><span class="flag">Example, case company</span><h2>Tasks in 30 days</h2><ul class="mixlist">{rows}</ul>'
                '<p class="mixkey"><span><i class="s-ok"></i>On its own</span><span><i class="s-ask"></i>Asked a person</span><span><i class="s-flag"></i>Stopped</span></p></div>')
        return xo_head("xo-control", s, f'<a class="btn" {book_attrs(link, "xo_control")}>Book a free intro call</a><a class="btn ghost" {demo_attrs("head", "control")}>Try the example</a>', card, NEW)
    if t == "orderline":
        steps = [("Received", "done"), ("Confirmed", "done"), ("Stock", "ask"), ("Quality", ""), ("Transport", ""), ("Delivered", "")]
        track = "".join(f'<li{f' class="s-{c}"' if c else ""}><span>{E(h)}</span></li>' for h, c in steps)
        return (f'<section{alt}><div class="wrap orderline"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div>'
                f'<figure><figcaption>Example, case company: 6 valves for a wind service customer</figcaption><ol class="track">{track}</ol>'
                f'<div class="ask"><p><b>4 of 6 valves are ready.</b> The agent suggests sending them today and the last two tomorrow. A person decides.</p><a class="btn" {demo_attrs("orders", "control").replace("/example/", "/example/#orders", 1)}>Decide in the example</a></div></figure></div></section>')
    if t == "askhead":
        A = XO_ASK
        card = (f'<div class="excerpt evalbox proofbox"><span class="flag">Example, case company</span><div><h2>Someone asks</h2><p>{E(A["q"])}</p></div>'
                f'<div><h2>XO Ask answers</h2><blockquote>{E(A["a"])}</blockquote><p>Source: {E(A["source"])}</p></div></div>')
        return xo_head("xo-ask", s, f'<a class="btn" {book_attrs(link, "xo_ask")}>Book a free intro call</a><a class="btn ghost" {demo_attrs("head", "ask")}>Try the example</a>', card, NEW)
    if t == "financehead":
        rows = "".join(f'<li><span>{E(n)}<small>{E(st)}</small></span><b>{E(m)}</b><i class="s-{c}"></i></li>' for n, m, st, c in FINANCE)
        card = f'<div class="excerpt evalbox"><span class="flag">Example, case company</span><h2>Supplier invoices</h2><ul class="invlist">{rows}</ul></div>'
        return xo_head("finance-reporting", s, f'<a class="btn" {book_attrs(link, "finance_reporting")}>Book a free intro call</a><a class="btn ghost" {demo_attrs("head", "finance-reporting")}>Try the example</a>', card, NEW)
    if t == "split_text":
        return f'<section{alt}><div class="wrap split top-aligned"><div class="txt"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2></div><div class="txt">{"".join(f"<p>{E(p)}</p>" for p in s["p"])}</div></div></section>'
    if t == "xoproducts":
        def stat(k, st):   # "New: try the example": the words about the example open it. XO Role has no example.
            new, words = ("New: ", st[5:]) if st.startswith("New: ") else ("", st)
            if "example" not in words: return f'<p class="stat">{E(st)}</p>'
            return f'<p class="stat try">{new}<a {demo_attrs("card", k)}>{E(words)}</a></p>'
        card = lambda k, n, q, d, st, H: f'<div class="card">{xo_logo(k)}<span class="meta">{E(q)}</span><{H} class="pname">{E(n)}</{H}><p>{E(d)}</p>{stat(k, st)}<a class="more" href="{link(k)}">See {E(n)}</a></div>'
        photo = lambda k: f'<img class="cphoto" src="/{k}-people.webp" alt="" width="1600" height="900" loading="lazy" decoding="async">'
        def group(h, p, items, cols): return f'<div class="xogroup"><div class="sec-intro"><h2>{E(h)}</h2><p>{E(p)}</p></div><div class="cards {cols}">{"".join(card(*x, "h3").replace('<div class="card">', '<div class="card">' + photo(x[0]), 1) for x in items)}</div></div>'
        return (f'<section{alt}><div class="wrap">' + group("Agents that do the work", "They prepare, and a person decides what goes out.", [x for x in XO_PRODUCTS if x[0] in XO_WORK], "two")
                + group("Tools for the owner", "Set the limits, test, watch and prove it. In that order, or one at a time.", [x for x in XO_PRODUCTS if x[0] not in XO_WORK], "two") + "</div></section>")
    if t == "report":
        return render_report(link)
    if t == "ecosystem":
        ps = [p for p in blog.POSTS if p.get("image_license") == "own"][:3]
        if not ps: return ""
        tiles = "".join(f'<a class="eco" href="{link("blog/" + p["slug"])}"><img src="{E(p["image"])}" alt="{E(p["image_alt"])}" loading="lazy"><span><b>{E(p["title"].split(":")[0])}</b><small>{blog.nice_date(p["date"])}</small></span></a>' for p in ps)
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div><div class="ecogrid">{tiles}</div></div></section>'
    if t == "offers":
        cards = ""
        fm, fh, fd, fl, fk = s["free"]
        free = f'<div class="card freestep"><div><span class="meta">{E(fm)}</span><h3>{E(fh)}</h3><p>{E(fd)}</p></div><a class="btn ghost" href="{link(fk)}" onclick="if(window.gtag)gtag(\'event\',\'scorecard_cta_click\',{{location:\'services\'}})">{E(fl)}</a></div>'
        for step, h, meta, d, bl, k in s["items"]:
            lbl, go = ("See the three plans", f'href="{managed(link)}"') if k == "managed-services" else ("Book a free intro call", btn_href(link, k, "offer"))
            cards += f'<div class="card offer"><span class="n">{E(step)}</span><h3>{E(h)}</h3><span class="meta">{E(meta)}</span><p>{E(d)}</p>{ticks(bl)}<a class="more" {go}>{lbl}</a></div>'
        return f'<section{alt} id="{s["id"]}"><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["intro"])}</p></div>{free}<div class="cards ladder">{cards}</div></div></section>'
    if t == "plans":
        cards = ""
        for name, tag, d, bl, pop in s["items"]:
            cards += f'<div class="card plan{" blue" if pop else ""}"><h3>{E(name)}</h3><span class="meta">{E(tag)}</span><p>{E(d)}</p>{ticks(bl)}<p class="price">Fixed monthly fee</p><a class="btn" {book_attrs(link, "plan_" + name.lower())}>Get a quote</a></div>'
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">{E(s["eyebrow"])}</span><h2>{E(s["h"])}</h2><p>{E(s["intro"])}</p></div><div class="cards plans">{cards}</div></div></section>'
    if t == "faq":
        qs = "".join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in s["items"])
        import json
        ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["items"]]})
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><h2>{E(s["h"])}</h2></div><div class="faq">{qs}</div></div><script type="application/ld+json">{ld}</script></section>'
    if t == "managedband":
        if s.get("scene"):
            return f'<section class="band managed{tone}"><div class="wrap with-scene"><div><span class="eyebrow">Managed Services</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p><div class="actions"><a class="btn ghost" href="{managed(link)}">See managed services</a></div></div>{scene(s["scene"])}</div></section>'
        return f'<section class="band managed{tone}"><div class="wrap"><div><span class="eyebrow">Managed Services</span><h2>{E(s["h"])}</h2><p>{E(s["p"])}</p></div><a class="btn ghost" href="{managed(link)}">See managed services</a></div></section>'
    if t == "scorecard":
        import json
        qs = ""
        for i, (area, q, opts) in enumerate(SCORECARD["questions"]):
            os_ = "".join(f'<label><input type="radio" name="q{i}" value="{v}" required> <span>{E(o)}</span></label>' for v, o in enumerate(opts))
            qs += f'<fieldset class="scq"><legend><span class="n">{i+1:02d} · {E(SCORECARD["areas"][area][0])}</span>{E(q)}</legend><p class="sc-miss" id="miss{i}" hidden>Choose one answer.</p>{os_}</fieldset>'
        data = json.dumps(SCORECARD).replace("</", "<\\/")
        js = SC_JS.replace("__BOOK__", book_attrs(link, "scorecard_report").replace("'", "\\'"))
        return f'''<section><div class="wrap scorecard">
<form id="sc-form" class="sc-questions" novalidate>{qs}<p class="sc-err" id="sc-err" role="alert"></p><div class="actions"><button class="btn" type="submit">See my score</button></div></form>
<div id="sc-result" class="sc-result" hidden aria-live="polite"></div>
<form id="sc-lead" class="sc-lead" hidden novalidate>
<h2>Get your detailed report</h2><p>See how you score in each of the four areas, your weakest area and what to do about it. We'll also offer you a free 30-minute call to go through it.</p>
<div class="sc-fields"><label>Name<input name="name" autocomplete="name" required></label><label>Work email<input name="email" type="email" autocomplete="email" required></label><label>Company<input name="company" autocomplete="organization"></label><label>Job title<input name="role" autocomplete="organization-title"></label></div>
<label class="sc-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
<label class="sc-consent"><input type="checkbox" name="consent" required> <span>Startupxo may email me about my result and its services. I can say stop at any time. See our <a href="{link("privacy")}">privacy policy</a>.</span></label>
<p class="sc-err" id="sc-lead-err" role="alert"></p><div class="actions"><button class="btn" type="submit">Show my detailed report</button></div></form>
<div id="sc-report" class="sc-report" hidden aria-live="polite"></div>
</div></section>
<script type="application/json" id="sc-data">{data}</script>
<script>{js}</script>'''
    if t == "games":
        def card(g):
            to = f'href="{g["url"]}" target="_blank" rel="noopener"' if g.get("url") else f'href="/games/{g["key"]}/"'
            return f'''<article class="game" id="{g["key"]}"><a class="pic" {to} tabindex="-1" aria-hidden="true"><img src="/games/{g["key"]}/cover.webp" width="1200" height="630" alt="{E(g["alt"])}"></a>
<div class="say"><span class="lvl">Game {GAMES.index(g) + 1}</span><h2>{E(g["name"])}</h2><p>{E(g["p"])}</p><ul class="perks">{"".join(f"<li>{E(x)}</li>" for x in g["facts"])}</ul><div class="actions"><a class="key" {to}>Play {E(g["name"])}</a></div></div></article>'''
        tiles = "".join('<button type="button" class="xo-tile"></button>' for _ in range(9))
        board = f'''<div class="xo-board" role="group" aria-label="Three in a row" hidden><div class="xo-score"><span>You <b class="xo-n-o">0</b></span><span>X <b class="xo-n-x">0</b></span></div>
<div class="xo-grid">{tiles}</div><div class="xo-foot"><p class="xo-say" role="status"></p><button type="button" class="key sun xo-again">Start over</button></div></div>'''
        js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games", "board.js")).read()
        return f'''<section class="arcade"><div class="wrap"><div class="intro"><h1>{E(s["h"])}</h1><p>{E(s["p"])}</p><div class="actions">{"".join(f'<a class="key sun" href="#{g["key"]}">{E(g["name"])}</a>' for g in GAMES)}</div></div>{board}</div></section>
<section class="shelf"><div class="wrap">{"".join(map(card, GAMES))}<p class="game-note">In Bandar Killa, the name you type and your best score are saved only in your own browser. The same goes for your stars in Garam Jalebi, and your name and settings in Pithu Garam.</p></div></section><script>{js}</script>'''
    if t == "privacy":
        if BOOKING_URL:
            return PRIVACY.replace("we use your details only to answer you.</p>", "we use your details only to answer you.</p><p>If you book a call, the booking is handled by Calendly (Calendly LLC, USA), which processes your name, email and any notes you add under its own privacy policy. We use these details only to prepare for and hold the call.</p>")
        return PRIVACY
    if t == "bloglist":
        return f'<section><div class="wrap">{blog.render_years(s["posts"], link)}</div></section>'
    if t == "post":
        return blog.render_post(s["post"], link)
    if t == "latest":
        return f'<section{alt}><div class="wrap"><div class="sec-intro"><span class="eyebrow">Ideas to move you forward</span><h2>A fresh perspective</h2></div>{blog.render_list(blog.POSTS, link, limit=3, short=True)}<div class="actions" style="margin-top:28px"><a class="btn ghost" href="{link("blog")}">All insights</a></div></div></section>'
    raise ValueError(t)

def score_bars():
    return "".join(f'<div class="sc-bar"><span>{E(n)}</span><span class="track"><span style="width:{round(100 * a / b)}%"></span></span><b>{a}/{b}</b></div>' for n, a, b in REPORT["scores"])

def render_report(link):
    R = REPORT
    bars = score_bars()
    def table(cap, heads, rows, strong):
        """strong = index of the verdict column. On phones each row becomes a block, labelled by data-l."""
        th = "".join(f'<th scope="col">{E(h)}</th>' for h in heads)
        tr = "".join("<tr>" + "".join((f'<th scope="row">{E(c)}</th>' if i == 0 else f'<td data-l="{E(heads[i])}">{("<b>" + E(c) + "</b>") if i == strong else E(c)}</td>') for i, c in enumerate(row)) + "</tr>" for row in rows)
        return f'<table class="rtable"><caption>{E(cap)}</caption><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'
    plan = "".join(f'<div class="jstep"><span class="n">{E(w)}</span><h3>{E(h)}</h3><p>{E(d)}</p></div>' for w, h, d in R["plan"])
    return f'''<section class="alt"><div class="wrap report">
<div class="rhead"><span class="flag">Example, case company</span><p class="rco">{E(R["company"])}</p><p>{E(R["facts"])}</p></div>
<div class="rsec"><h2>1. Summary</h2>{"".join(f"<p>{E(p)}</p>" for p in R["summary"])}<div class="rscore"><h3>AI readiness, {E(R["level"])}</h3>{bars}</div></div>
<div class="rsec"><h2>2. Ranked use cases</h2><p>We ranked five ideas from workshops with four teams by time saved, effort and risk.</p>{table("Use cases ranked by value, effort and risk", ["Use case", "How we estimated it", "Hours saved a year", "Effort", "Verdict"], R["cases"], 4)}</div>
<div class="rsec"><h2>3. Data and security</h2><p>What the first three use cases need, and whether it is in place.</p>{table("Data and security check", ["Area", "Status", "What we found"], R["checks"], 1)}</div>
<div class="rsec"><h2>4. EU AI Act and NIS2</h2><p>A practical reading to help you prioritise. It is not legal advice.</p>{table("EU AI Act and NIS2 check", ["Area", "Status", "What we found"], R["rules"], 1)}</div>
<div class="rsec"><h2>5. 90-day plan</h2><div class="journey">{plan}</div><div class="rdecide"><h3>Decision needed from management</h3><p>{E(R["decision"])}</p></div></div>
</div></section>'''

SC_JS = r"""(function(){var D=JSON.parse(document.getElementById("sc-data").textContent),f=document.getElementById("sc-form"),lf=document.getElementById("sc-lead"),R=document.getElementById("sc-result"),P=document.getElementById("sc-report"),started=false,res=null;
function ev(n,p){if(window.gtag)gtag("event",n,p||{});}
function esc(t){var d=document.createElement("div");d.textContent=t;return d.innerHTML;}
function mark(i,on){var s=f.querySelectorAll(".scq")[i];s.classList.toggle("missed",on);document.getElementById("miss"+i).hidden=!on;s.querySelectorAll("input").forEach(function(x){if(on)x.setAttribute("aria-describedby","miss"+i);else x.removeAttribute("aria-describedby");});}
f.addEventListener("change",function(e){if(e.target.name){mark(+e.target.name.slice(1),false);if(!f.querySelector(".missed"))document.getElementById("sc-err").textContent="";}if(!started){started=true;ev("scorecard_start");}});
f.addEventListener("submit",function(e){e.preventDefault();var a=[],missing=[];for(var i=0;i<D.questions.length;i++){var c=f.querySelector('input[name="q'+i+'"]:checked');mark(i,!c);if(!c)missing.push(i);a.push(c?+c.value:null);}
if(missing.length){document.getElementById("sc-err").textContent=missing.length===1?"Question "+(missing[0]+1)+" has no answer yet.":missing.length+" questions have no answer yet.";
var first=f.querySelectorAll(".scq")[missing[0]];first.querySelector("input").focus({preventScroll:true});first.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});return;}document.getElementById("sc-err").textContent="";
var score=a.reduce(function(x,y){return x+y},0),lv=D.levels[0];D.levels.forEach(function(l){if(score>=l[0])lv=l;});
var areas={};D.questions.forEach(function(q,i){var k=q[0];areas[k]=areas[k]||[0,0];areas[k][0]+=a[i];areas[k][1]+=3;});
res={answers:a,score:score,level:lv[1],areas:areas};
R.innerHTML='<span class="eyebrow">Your result</span><h2>'+score+' of 30: '+esc(lv[1])+'</h2><p>'+esc(lv[2])+'</p><h3>Your three next steps</h3><ol>'+lv[3].map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ol>";
R.hidden=false;lf.hidden=false;f.hidden=true;ev("scorecard_complete",{score:score,level:lv[1]});R.scrollIntoView({behavior:"smooth",block:"start"});});
lf.addEventListener("submit",function(e){e.preventDefault();var el=lf.elements,err=document.getElementById("sc-lead-err");
if(!el.name.value.trim()||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.email.value.trim())){err.textContent="Add your name and a valid work email.";return;}
if(!el.consent.checked){err.textContent="Please tick the box so we may email you about your result.";return;}err.textContent="";
var body={kind:"scorecard",name:el.name.value.trim(),email:el.email.value.trim(),company:el.company.value.trim(),role:el.role.value.trim(),website:el.website.value,consent:true,score:res.score,level:res.level,answers:res.answers,page:location.pathname};
var btn=lf.querySelector("button");btn.disabled=true;
fetch("/api/lead",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){return r.ok}).catch(function(){return false}).then(function(ok){show(ok);});});
function show(ok){var keys=Object.keys(res.areas),weak=keys.slice().sort(function(x,y){return res.areas[x][0]/res.areas[x][1]-res.areas[y][0]/res.areas[y][1]})[0];
var bars=keys.map(function(k){var v=res.areas[k],pc=Math.round(100*v[0]/v[1]);return '<div class="sc-bar"><span>'+esc(D.areas[k][0])+'</span><span class="track"><span style="width:'+pc+'%"></span></span><b>'+v[0]+'/'+v[1]+'</b></div>';}).join("");
P.innerHTML='<span class="eyebrow">Detailed report</span><h2>How you score by area</h2>'+bars+'<h3>Your weakest area: '+esc(D.areas[weak][0])+'</h3><p>'+esc(D.areas[weak][1])+'</p>'+
(ok?'<p>Thanks, '+esc(lf.elements.name.value.trim())+'. We will email you within two working days to offer a free 30-minute call about your result.</p>':'<p>We could not save your details just now. Email <a href="mailto:sales@startupxo.dk">sales@startupxo.dk</a> if you would like to talk about your result.</p>')+
'<div class="actions"><a class="btn" __BOOK__>Book a free intro call now</a></div>';
P.hidden=false;lf.hidden=true;if(ok)ev("lead_submit",{kind:"scorecard",level:res.level});P.scrollIntoView({behavior:"smooth",block:"start"});}
})();"""

FORM_JS = '''<script>
(function(){var f=document.getElementById("contact-form");if(!f)return;f.addEventListener("submit",function(e){e.preventDefault();var s=document.getElementById("form-status");if(!f.elements.name.value||!f.elements.email.value){s.textContent="Add your name and email so we can reply.";return;}s.textContent="Thanks. The form is not connected yet, so please email info@startupxo.dk for now.";});})();
</script>'''

ORDER = ["home", "services"] + [k for k, _ in SERVICES] + ["scorecard", "sample-report", "products", *[x[0] for x in XO_PRODUCTS], "software-and-systems", "about-us", "contact", "games", "privacy"] + BLOG_KEYS

def path_of(k):
    if k == "home": return "/"
    if k in SVC_KEYS: return f"/services/{k}/"
    return f"/{k}/"

def body(k, link):
    FIG[0] = 1 if k == "home" else 0
    CUR[0] = k; VIS_I[0] = 0; SCENES_ON_PAGE.clear()
    pg = PAGES[k]
    return nav(link, k) + "<main>" + "".join(render(s, link, i) for i, s in enumerate(pg["sections"])) + "</main>" + footer(link)

BING_META = '<meta name="msvalidate.01" content="A771E12865827E8E9B5959E6BC014BC7">'  # Bing Webmaster Tools ownership, keep
DESC = f"{NAME}: {LINE}. We build and run AI agents for routine work in Danish and Nordic companies, on data you can trust and in cloud you control."
def rel_link(frm):
    depth = len([x for x in path_of(frm).split("/") if x])
    pre = "../" * depth
    def f(k):
        t = path_of(k).strip("/")
        # clean URLs (/services/), not /services/index.html: Cloudflare 308-redirects those, which wastes crawls
        return (pre + (t + "/" if t else "")) or "./"
    return f
def hreflang(k):
    """Tell search engines about the other language version."""
    if k not in danish.PATHS: return ""
    en, da = blog.SITE_URL + path_of(k), blog.SITE_URL + danish.PATHS[k]
    return "".join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l, u in (("en", en), ("da", da), ("x-default", en)))
for k in ORDER:
    out = os.path.join(SITE, path_of(k).strip("/"))
    os.makedirs(out, exist_ok=True)
    doc = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">{GA}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{BING_META if k == "home" else ""}<title>{E(PAGES[k]["title"])}</title><meta name="description" content="{E(blog.meta_desc(PAGES[k].get("desc") or DESC))}">{hreflang(k)}{blog.head_extra(k, PAGES, path_of(k))}
{FONTS}<link rel="stylesheet" href="{"../" * len([x for x in path_of(k).split("/") if x])}styles.css?v={CSSV}"></head>
<body>{body(k, rel_link(k))}{COOKIE_BAR}</body></html>
'''
    open(os.path.join(out, "index.html"), "w").write(doc)
open(os.path.join(SITE, "styles.css"), "w").write(CSS)
# Danish pages: the same layout with every text swapped through danish.T
missing = set()
def tr(s):
    """Translate one text, keeping the spaces around it."""
    raw = html.unescape(s); core = re.sub(r"\s+", " ", raw).strip()
    if not re.search("[A-Za-z]", core): return s
    if core not in danish.T: missing.add(core); return s
    lead, tail = raw[:len(raw) - len(raw.lstrip())], raw[len(raw.rstrip()):]
    if danish.T[core][0] in ":,": lead = ""
    return lead + E(danish.T[core]) + tail
def tr_json(o):
    if isinstance(o, dict): return {a: (html.unescape(tr(b)) if a in ("name", "text") and isinstance(b, str) and b != NAME else tr_json(b)) for a, b in o.items()}
    return [tr_json(x) for x in o] if isinstance(o, list) else o
def to_danish(h):
    import json
    out = []
    # scripts, styles and the (English) post cards are kept as they are, apart from JSON-LD and the video labels
    for part in re.split(r'(<script.*?</script>|<style.*?</style>|<a class="card post-card".*?</a>)', h, flags=re.S):
        if part.startswith('<script type="application/ld+json">'):
            data = json.loads(part[part.index(">") + 1:part.rindex("</script>")])
            part = '<script type="application/ld+json">' + json.dumps(tr_json(data), ensure_ascii=False).replace("</", "<\\/") + "</script>"
        elif part.startswith("<script"):
            for w in ("Play video", "Pause video"): part = part.replace(f'"{w}"', f'"{danish.T[w]}"')
        elif part.startswith("<a class=\"card post-card"):
            part = part.replace("<a ", '<a lang="en" hreflang="en" ', 1).replace(">Read post<", f' lang="da">{danish.T["Read post"]}<')
        elif not part.startswith("<style"):
            part = re.sub(r'(aria-label|alt|data-l)="([^"]*)"', lambda m: f'{m[1]}="{tr(m[2])}"', part)
            part = re.sub(r">([^<]+)<", lambda m: f">{tr(m[1])}<", part)
        out.append(part)
    return "".join(out)
def da_link(k): return danish.PATHS.get(k) or path_of(k)
DA[0] = True
DA_PAGES = {}
for k, p in danish.PATHS.items():
    title, desc = html.unescape(tr(PAGES[k]["title"])), html.unescape(tr(PAGES[k]["desc"]))
    DA_PAGES[p] = dict(title=title, desc=desc, _path=p)
    # links to pages that exist in English only say so
    en_only = {path_of(x) for x in ORDER if x not in danish.PATHS}
    main = to_danish(body(k, da_link) + COOKIE_BAR)
    top, bottom = main.split("</header>", 1)  # marked in the footer only: the menu has no room
    main = top + "</header>" + re.sub(r'((?:<li>|<th scope="row">)<a href="([^"]+)"[^>]*)>([^<]+)</a>', lambda m: f'{m[1]} hreflang="en">{m[3]} (EN)</a>' if m[2] in en_only else m[0], bottom)
    out = os.path.join(SITE, p.strip("/")); os.makedirs(out, exist_ok=True)
    head = blog.head_extra(k, PAGES, p).replace(E(PAGES[k]["title"]), E(title)).replace(E(blog.meta_desc(PAGES[k]["desc"])), E(desc))
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
    open(os.path.join(out, "index.html"), "w").write(f'''<!doctype html>
<html lang="da"><head><meta charset="utf-8">{GA}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">{hreflang(k)}{head}
{FONTS}<link rel="stylesheet" href="/styles.css?v={CSSV}"></head>
<body>{main}</body></html>
''')
DA[0] = False
if missing:
    sys.exit("No Danish version in danish.py for:\n" + "\n".join(sorted(missing)))
# static brand files (favicons, share image), made by make_assets.py
import shutil
STATIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
for f in os.listdir(STATIC):
    shutil.copyfile(os.path.join(STATIC, f), os.path.join(SITE, f))
# XO Eval and XO Proof examples: the real apps from xo-eval/ and xo-proof/, locked to their made-up example. Nothing is saved or sent.
def write_example(app, name, title, desc, files, menu=""):
    src, out = os.path.join(os.path.dirname(os.path.abspath(__file__)), app), os.path.join(SITE, app, "example")
    os.makedirs(out, exist_ok=True)
    for f in files: shutil.copyfile(os.path.join(src, f), os.path.join(out, f))
    v = hashlib.md5(b"".join(open(os.path.join(src, f), "rb").read() for f in files)).hexdigest()[:8]
    open(os.path.join(out, "index.html"), "w").write(f'''<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8">{GA}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} · {name} · {NAME}</title><meta name="robots" content="noindex"><meta name="description" content="{desc}">
{FONTS}<link rel="stylesheet" href="style.css?v={v}"></head>
<body><header class="top"><div class="wrap">
<a class="brand" href="/{app}/" aria-label="About {name} by {NAME}"><svg viewBox="0 0 64 64" aria-hidden="true"><rect class="mark-sq" width="64" height="64"/><path class="mark-x" d="M10 10 54 54M10 54 32 32"/><circle class="mark-o" cx="45.7" cy="18.3" r="8.25"/></svg><span><b>xo</b> {name.split()[1].lower()}</span></a>
{menu}<a class="btn" {book_attrs(lambda k: path_of(k), app.replace("-", "_") + "_example")}>Book a call</a>
</div></header>
<main id="main"><noscript><p class="wrap">This example needs JavaScript. <a href="/{app}/">Read about {name}</a> instead.</p></noscript></main>
<p id="toast" role="status" hidden></p>
<script>window.XO_DEMO={{home:"/{app}/"}};</script>
{"".join(f'<script src="{f}?v={v}"></script>' for f in files if f.endswith(".js"))}
</body></html>
''')
write_example("xo-eval", "XO Eval", "Example check", "Click through a made-up XO Eval check of an AI support agent.", ["style.css", "core.js", "example.js", "report.js", "app.js"])
write_example("xo-proof", "XO Proof", "Example questionnaire", "Click through a made-up security questionnaire answered with XO Proof.", ["style.css", "jszip.min.js", "core.js", "files.js", "example.js", "report.js", "app.js"],
              '<nav aria-label="Main"><button data-do="open" data-id="example" id="nav-list">Answers</button><button data-do="fix" id="nav-fix">To fix</button></nav>\n')
# XO Control, XO Ask and Finance & Reporting examples: body.html and app.js per product, the shared look and helpers from xo-workspace/.
def write_workspace(app, name, title, desc, who, role):
    root = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(SITE, app, "example"); os.makedirs(out, exist_ok=True)
    src = {f: os.path.join(root, "xo-workspace", f) for f in ("style.css", "common.js", "motion.js")} | {"app.js": os.path.join(root, app, "app.js")}
    for f, p in src.items(): shutil.copyfile(p, os.path.join(out, f))
    v = hashlib.md5(b"".join(open(p, "rb").read() for p in src.values())).hexdigest()[:8]
    open(os.path.join(out, "index.html"), "w").write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">{GA}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} · {E(name)} · {NAME}</title><meta name="robots" content="noindex"><meta name="description" content="{desc}">
{FONTS}<link rel="stylesheet" href="style.css?v={v}"></head>
<body><a class="skip-link" href="#main">Skip to content</a>
<header class="xtop"><div><a class="brand" href="/{app}/">{MARK}<span>{E(name)}<small>About this product</small></span></a><a class="btn sm" {book_attrs(lambda k: path_of(k), app.replace("-", "_") + "_example")}>Book a call</a></div></header>
<div class="exnote"><div><p><b>Example, case company.</b> A valve manufacturer. All names and numbers are made up, and nothing is saved or sent.</p><div class="me"><span class="avatar" id="meInitials">{"".join(w[0] for w in who.split())}</span><span>Signed in: <b id="meName">{E(who)}, {E(role)}</b></span></div></div></div>
<main class="app-main" id="main" tabindex="-1"><noscript><p>This example needs JavaScript. <a href="/{app}/">Read about {E(name)}</a> instead.</p></noscript>
{open(os.path.join(root, app, "body.html"), encoding="utf8").read()}
<div class="next"><p><strong>Would this work in your company?</strong> Tell us about one task, and we will say honestly whether an agent fits.</p><div><a class="btn" {book_attrs(lambda k: path_of(k), app.replace("-", "_") + "_example_end")}>Book a free intro call</a><a class="btn subtle" href="/{app}/">About {E(name)}</a></div></div>
</main>
<div class="toast" id="toast" hidden role="status" aria-live="polite"><span id="toastText"></span><button type="button">Close</button></div>
{"".join(f'<script src="{f}?v={v}"></script>' for f in ("common.js", "motion.js", "app.js"))}
</body></html>
''')
write_workspace("xo-control", "XO Control", "Example", "Click through an example of XO Control: decide what waits, change a limit and follow an order.", "Henrik Lind", "Operations director")
write_workspace("xo-ask", "XO Ask", "Example", "Click through an example of XO Ask: ask a question, open the source and switch person.", "Mette Krogh", "Finance")
write_workspace("finance-reporting", "Finance & Reporting", "Example", "Click through an example: check invoices, sign the month-end close and test the cash forecast.", "Mette Krogh", "Finance")
# Games: each folder in games/ is a finished game with all its own files (no outside requests), copied as it is.
for g in GAMES:
    shutil.copytree(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games", g["key"]), os.path.join(SITE, "games", g["key"]), dirs_exist_ok=True)
# real 404 page: Cloudflare Pages serves it with status 404. Without it, every unknown URL returned the home page with 200 (soft 404).
nf = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Page not found · {NAME}</title><meta name="robots" content="noindex">
{FONTS}<link rel="stylesheet" href="/styles.css?v={CSSV}"></head>
<body>{nav(lambda k: path_of(k), "404")}<main><section><div class="wrap"><div class="sec-intro"><h1>Page not found</h1><p>The page you are looking for has moved or does not exist.</p><div class="actions"><a class="btn" href="/">Go to the home page</a> <a class="btn ghost" href="/services/">See our services</a> <a class="btn ghost" href="/blog/">Read the blog</a></div></div></div></section></main>{footer(lambda k: path_of(k))}</body></html>
'''
open(os.path.join(SITE, "404.html"), "w").write(nf)
for k in ORDER: PAGES[k]["_path"] = path_of(k)
blog.write_feeds(SITE, [path_of(k) for k in ORDER if not (PAGES[k].get("post") and PAGES[k]["post"]["status"] != "published")] + [f"/games/{g['key']}/" for g in GAMES if not g.get("url")] + list(DA_PAGES), {**PAGES, **DA_PAGES})

# preview: one file, a view per page, routed by hash
HK = lambda k: k.replace("/", "--")
plink = lambda k: f"#{HK(k)}"
views = "".join(f'<div class="view" data-view="{HK(k)}"{"" if k == "home" else " hidden"}>{body(k, plink)}</div>' for k in ORDER)
router = '''<script>
(function(){var names=%s;function show(){var h=(location.hash||"#home").slice(1);if(names.indexOf(h)<0)h="home";
document.querySelectorAll(".view").forEach(function(el){el.hidden=el.dataset.view!==h;});
document.querySelectorAll(".top.open").forEach(function(el){el.classList.remove("open")});window.scrollTo(0,0);}
window.addEventListener("hashchange",show);show();})();
</script>''' % (str([HK(k) for k in ORDER]).replace("'", '"'))
prev = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Startupxo Site Preview</title>
<meta name="claude:search" content="A clickable preview of the Startupxo company website: home, services, products, about, contact and blog pages. Switch pages with the top menu. Clean corporate layout on off-white, with one strong blue, large headlines and joined card grids.">
<meta name="claude:viewport-fit-sides" content="cover">
{FONTS}
<style>{CSS}</style>
{views}
{FORM_JS}
{router}
'''
open(PREVIEW, "w").write(prev)
print("ok", len(ORDER), "pages")
