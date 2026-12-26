"""Startupxo blog: loads Markdown posts from blog/posts/*.md and registers them as site pages.

Post file format (blog/posts/YYYY-MM-DD-slug.md):
---
title: Headline under 65 characters
date: 2026-12-15
pillar: Nordic startup pulse | AI | Product management | Perspective
summary: Two-sentence summary shown on cards and as meta description.
keywords: comma, separated, keywords
status: draft | published
image: https://images.unsplash.com/photo-...?w=1600&q=80   (direct image URL, hotlinked)
image_alt: What the photo shows, e.g. "Founders talking at a startup event in Copenhagen"
image_credit: Photographer name
image_license: own | unsplash | pexels | cc0 | cc-by | cc-by-sa | press
image_source: URL of the photo's page (Unsplash/Pexels/Wikimedia Commons/press kit)
written: 2026-12-12   (only for a post that looks back at an earlier date: the day it was really written; readers and search engines both get it)
---
Markdown body: ## headings, paragraphs, - lists, 1. lists, **bold**, *italic*, [links](url), > quotes.
"""
import os, re, glob, html

E = html.escape
HERE = os.path.dirname(os.path.abspath(__file__))
POST_DIR = os.path.join(HERE, "blog", "posts")
SITE_URL = "https://startupxo.dk"
PILLAR_LINK = {  # each pillar's call to action points to a service page
    "Nordic startup pulse": ("custom-development", "Building something new? Talk to us about custom software and products"),
    "AI": ("data-and-ai", "Turn AI news into results with AI-ready data and governance"),
    "Product management": ("business-application-services", "Need product and delivery muscle? See our business platforms work"),
    "Perspective": ("digital-transformation", "Plan your next step with AI agents and automation"),
}


def load(include_drafts=False):
    posts = []
    for fn in sorted(glob.glob(os.path.join(POST_DIR, "*.md"))):
        raw = open(fn, encoding="utf-8").read()
        m = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S)
        if not m:
            raise ValueError(f"{fn}: missing front matter")
        meta = {}
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        meta.setdefault("status", "draft")
        if meta["status"] != "published" and not include_drafts:
            continue
        base = os.path.basename(fn)[:-3]
        meta["slug"] = meta.get("slug") or re.sub(r"^\d{4}-\d{2}-\d{2}-", "", base)
        meta["body"] = m.group(2)
        if meta["status"] == "published":
            check_photo(meta)
        posts.append(meta)
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def inline(s):
    s = E(s, quote=False)
    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{m.group(2)}"' + (' target="_blank" rel="noopener"' if m.group(2).startswith("http") else "") + f">{m.group(1)}</a>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![*\w])\*([^*]+)\*(?!\w)", r"<em>\1</em>", s)
    return s


def md(text):
    out, para, lst = [], [], None
    def flush():
        nonlocal para, lst
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>"); para = []
        if lst:
            tag, items = lst
            out.append(f"<{tag}>" + "".join(f"<li>{inline(i)}</li>" for i in items) + f"</{tag}>"); lst = None
    for line in text.splitlines():
        st = line.strip()
        if not st:
            flush(); continue
        h = re.match(r"(#{2,4})\s+(.*)", st)
        ul = re.match(r"[-*]\s+(.*)", st)
        ol = re.match(r"\d+\.\s+(.*)", st)
        if h:
            flush(); n = len(h.group(1)); out.append(f"<h{n}>{inline(h.group(2))}</h{n}>")
        elif st.startswith(">"):
            flush(); out.append(f"<blockquote><p>{inline(st.lstrip('> '))}</p></blockquote>")
        elif ul or ol:
            if para:
                out.append("<p>" + inline(" ".join(para)) + "</p>"); para = []
            tag = "ul" if ul else "ol"
            if not lst or lst[0] != tag:
                flush(); lst = (tag, [])
            lst[1].append((ul or ol).group(1))
        else:
            if lst:
                flush()
            para.append(st)
    flush()
    return "\n".join(out)


def nice_date(d):
    y, m, dd = d.split("-")
    months = "January February March April May June July August September October November December".split()
    return f"{int(dd)} {months[int(m) - 1]} {y}"


def real_date(p):
    """The day a post was really published. Archive posts sort by the event they look back at (date) but were written later (written)."""
    return p.get("written") or p["date"]


def label_date(p):
    return ("Looking back at " if p.get("written") else "") + nice_date(p["date"])


def look_back(p):
    if not p.get("written"):
        return ""
    return f'<p class="lookback">Written in {nice_date(p["written"]).split(" ", 1)[1]}, looking back.</p>'


def register(PAGES):
    """Adds blog pages to PAGES; returns ordered list of new page keys."""
    posts = POSTS
    PAGES["blog"] = {
        "title": "Blog: Nordic startups, AI and product management | Startupxo",
        "desc": "Weekly insights from Startupxo on Danish and Nordic startups, AI agents, the EU AI Act and product management, plus our archive of Copenhagen tech since 2015.",
        "sections": [
            {"t": "head", "eyebrow": "Insights", "h": "Our journey through Nordic tech",
             "p": "Since 2015 we have followed the Danish and Nordic startup scene: the events, the policies and the companies that shaped it. Today we write every week about startups, AI and product management. The articles about 2015 to August 2026 were written in December 2026, looking back."},
            {"t": "ownagent"},
            {"t": "bloglist", "posts": posts},
        ],
    }
    keys = ["blog"]
    for p in posts:
        k = "blog/" + p["slug"]
        PAGES[k] = {"title": f'{p["title"]} | Startupxo', "desc": p.get("summary", ""), "post": p,
                    "sections": [{"t": "post", "post": p}]}
        keys.append(k)
    return keys


def render_list(posts, link, limit=None, heading=None, short=False):
    """short: photo, date and title only (front page)."""
    ps = posts[:limit] if limit else posts
    if not ps:
        return '<p class="muted">The first posts are on their way.</p>'
    cards = "".join(
        f'<a class="card post-card" href="{link("blog/" + p["slug"])}">'
        + (f'<img class="post-thumb" src="{E(p["image"])}" alt="{E(p.get("image_alt", ""))}" data-credit="{E(p.get("image_credit", ""))}" loading="lazy">' if p.get("image") else "")
        + f'<span class="n">{E(p.get("pillar", ""))} · {label_date(p)}</span>'
        f'<h3>{E(p["title"])}</h3>' + ("" if short else f'<p>{E(p.get("summary", ""))}</p><span class="more">Read post</span>') + "</a>" for p in ps)
    return f'<div class="cards">{cards}</div>'


def render_years(posts, link):
    """Blog index: posts grouped by year, newest first, as one continuous journey."""
    if not posts:
        return render_list(posts, link)
    out, years = "", []
    for p in posts:
        y = p["date"][:4]
        if y not in years:
            years.append(y)
    for y in years:
        ps = [p for p in posts if p["date"][:4] == y]
        n = len(ps)
        out += (f'<div class="year-block" id="y{y}"><div class="year-head"><h2>{y}</h2><span>{n} post{"s" if n > 1 else ""}</span></div>'
                + render_list(ps, link) + '</div>')
    nav = "".join(f'<a href="#y{y}">{y}</a>' for y in years)
    return f'<nav class="year-nav" aria-label="Jump to year">{nav}</nav>' + out


def journey_nav(p, link):
    pub = [x for x in POSTS if x["status"] == "published"]
    if p not in pub:
        return ""
    i = pub.index(p)
    newer = pub[i - 1] if i > 0 else None
    older = pub[i + 1] if i + 1 < len(pub) else None
    def a(x, label, cls):
        return (f'<a class="jn {cls}" href="{link("blog/" + x["slug"])}"><span>{label} · {nice_date(x["date"])}</span>'
                f'<strong>{E(x["title"])}</strong></a>') if x else '<span></span>'
    return f'<nav class="journey-nav" aria-label="Our journey">{a(older, "Earlier on our journey", "prev")}{a(newer, "Next on our journey", "next")}</nav>'


def render_post(p, link):
    svc, cta = PILLAR_LINK.get(p.get("pillar"), PILLAR_LINK["Perspective"])
    draft = '<p class="draft-flag">Draft for review, not published yet</p>' if p["status"] != "published" else ""
    return (f'<section class="head"><div class="wrap">{draft}<span class="eyebrow">{E(p.get("pillar", "Blog"))} · {label_date(p)}</span>'
            f'<h1>{E(p["title"])}</h1><p class="lead">{E(p.get("summary", ""))}</p>{look_back(p)}</div></section>'
            + (f'<div class="wrap post-hero"><img src="{E(p["image"])}" alt="{E(p.get("image_alt", ""))}" data-credit="{E(p.get("image_credit", ""))}"></div>' if p.get("image") else "")
            + f'<section><div class="wrap"><article class="prose">{md(p["body"])}{photo_credit(p) if p.get("image_license") in LICENSES else ""}'
            f'<aside class="sc-cta"><span class="eyebrow">Free, about 5 minutes</span><h2>How ready is your company for AI?</h2><p>Answer 10 questions and get your score, your weakest area and three next steps.</p><a class="btn" href="{link("scorecard")}" onclick="if(window.gtag)gtag(&#39;event&#39;,&#39;scorecard_cta_click&#39;,{{location:&#39;blog_post&#39;}})">Take the AI Readiness Scorecard</a></aside>'
            f'<div class="post-cta"><a class="btn" href="{link(svc)}">{E(cta)}</a> <a class="btn ghost" href="{link("blog")}">More posts</a></div>'
            f'{journey_nav(p, link)}</article></div></section>')


def meta_desc(text, limit=158):
    """Search engines cut descriptions at about 155-160 characters: cut at a word and add an ellipsis."""
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    return text[:limit - 1].rsplit(" ", 1)[0].rstrip(",;:.") + "…"


SAME_AS = ["https://x.com/StartupXo", "https://www.linkedin.com/company/9352452/"]
ORG = {"@type": "Organization", "@id": SITE_URL + "/#org", "name": "Startupxo", "url": SITE_URL + "/",
       "logo": SITE_URL + "/icon-512.png", "image": SITE_URL + "/og-default.png", "email": "info@startupxo.dk",
       "vatID": "DK39585227", "sameAs": SAME_AS,
       "address": {"@type": "PostalAddress", "addressLocality": "Copenhagen", "addressCountry": "DK"},
       "areaServed": ["DK", "SE", "NO", "FI", "IS"],
       "slogan": "AI agents with a named owner",
       "knowsAbout": ["AI agents", "AI governance", "EU AI Act", "Data platforms", "Sovereign cloud", "Digital transformation"]}


def short_name(pg):
    p = pg.get("post")
    if p:
        return p["title"]
    return re.split(r" [·|] |: ", pg["title"])[0]


def crumbs(PAGES, path):
    """BreadcrumbList from the URL path, using page titles."""
    segs = [x for x in path.split("/") if x]
    items = [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/"}]
    for i in range(len(segs)):
        key = "/".join(segs[:i + 1])
        pg = PAGES.get(key) or PAGES.get(segs[i])
        if not pg:
            continue
        items.append({"@type": "ListItem", "position": len(items) + 1, "name": short_name(pg),
                      "item": SITE_URL + "/" + "/".join(segs[:i + 1]) + "/"})
    return {"@type": "BreadcrumbList", "itemListElement": items}


def head_extra(k, PAGES, path):
    import json
    pg = PAGES[k]
    url = SITE_URL + path
    title = pg["title"]; desc = meta_desc(pg.get("desc", ""))
    tags = (f'<link rel="canonical" href="{url}"><meta property="og:site_name" content="Startupxo">'
            f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">'
            f'<meta property="og:url" content="{url}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@StartupXo">'
            f'<link rel="alternate" type="application/rss+xml" title="Startupxo Blog" href="{SITE_URL}/feed.xml">')
    p = pg.get("post")
    graph = []
    if k == "home":
        graph += [ORG, {"@type": "WebSite", "@id": SITE_URL + "/#website", "name": "Startupxo", "url": SITE_URL + "/",
                        "inLanguage": "en", "publisher": {"@id": SITE_URL + "/#org"}}]
    else:
        graph.append(crumbs(PAGES, path))
    if not (p and p.get("image")):
        tags += (f'<meta property="og:image" content="{SITE_URL}/og-default.png"><meta property="og:image:width" content="1200">'
                 f'<meta property="og:image:height" content="630"><meta name="twitter:image" content="{SITE_URL}/og-default.png">')
    tags += '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}).replace("</", "<\\/") + "</script>"
    if p:
        ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": desc,
              "datePublished": real_date(p), "dateModified": p.get("updated") or real_date(p), "mainEntityOfPage": url,
              "author": {"@type": "Organization", "name": "Startupxo", "url": SITE_URL + "/"},
              "publisher": {"@type": "Organization", "name": "Startupxo", "url": SITE_URL + "/", "logo": {"@type": "ImageObject", "url": SITE_URL + "/icon-512.png"}},
              "inLanguage": "en",
              "keywords": p.get("keywords", "")}
        if p.get("written"):
            ld["temporalCoverage"] = p["date"]
        tags += '<meta property="og:type" content="article">'
        if p.get("image"):
            tags += f'<meta property="og:image" content="{E(p["image"])}"><meta name="twitter:image" content="{E(p["image"])}">'
            ld["image"] = p["image"]
        if p["status"] != "published":
            tags += '<meta name="robots" content="noindex">'
        tags += '<script type="application/ld+json">' + json.dumps(ld).replace("</", "<\\/") + "</script>"
    else:
        tags += '<meta property="og:type" content="website">'
    return tags


def page_dates():
    """Last-modified date per page for the sitemap: the post date for posts,
    the last git commit that touched content.py or build2.py for other pages."""
    import subprocess
    here = os.path.dirname(os.path.abspath(__file__))
    try:
        d = subprocess.run(["git", "-C", here, "log", "-1", "--format=%cs", "--", "content.py", "build2.py"],
                           capture_output=True, text=True, timeout=10).stdout.strip()
    except Exception:
        d = ""
    pub = [x for x in POSTS if x["status"] == "published"]
    latest = max([x.get("updated") or real_date(x) for x in pub] + [d]) if pub else d
    out = {f'/blog/{x["slug"]}/': x.get("updated") or real_date(x) for x in pub}
    out["/blog/"] = latest
    out["/"] = latest
    return out, d


def write_feeds(site, paths, PAGES=None):
    """sitemap.xml, feed.xml, robots.txt, llms.txt. paths: list of site paths (published pages only)."""
    from datetime import datetime
    dates, default = page_dates()
    sm = ""
    for p in paths:
        lm = dates.get(p, default)
        sm += f"<url><loc>{SITE_URL}{p}</loc>" + (f"<lastmod>{lm}</lastmod>" if lm else "") + "</url>"
    open(os.path.join(site, "sitemap.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    items = ""
    for p in [x for x in POSTS if x["status"] == "published"][:20]:
        d = datetime.strptime(real_date(p), "%Y-%m-%d").strftime("%a, %d %b %Y 08:00:00 +0100")
        u = f'{SITE_URL}/blog/{p["slug"]}/'
        items += f'<item><title>{E(p["title"])}</title><link>{u}</link><guid>{u}</guid><pubDate>{d}</pubDate><description>{E(p.get("summary", ""))}</description></item>'
    open(os.path.join(site, "feed.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Startupxo Blog</title><link>{SITE_URL}/blog/</link>'
        f'<description>Nordic startups, AI and product management, every week.</description><language>en</language>{items}</channel></rss>\n')
    open(os.path.join(site, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n")
    # Keep the pages.dev copies of the site out of search results (startupxo.dk is the only real address)
    open(os.path.join(site, "_headers"), "w").write(
        "https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n")
    if PAGES:
        lines = ["# Startupxo", "", "> Startupxo is a Copenhagen-based technology and consulting firm that helps Danish and Nordic companies "
                 "put AI agents to work on routine tasks. Every agent has a named owner. Data governance and sovereign cloud make it safe.", "",
                 f"Contact: info@startupxo.dk (general), sales@startupxo.dk (sales). CVR 39585227.", "", "## Pages", ""]
        posts = []
        for p in paths:
            pg = next((v for v in PAGES.values() if v.get("_path") == p), None)
            if not pg:
                continue
            line = f'- [{short_name(pg)}]({SITE_URL}{p}): {meta_desc(pg.get("desc", ""), 200)}'
            (posts if pg.get("post") else lines).append(line)
        lines += ["", "## Blog posts", ""] + posts
        open(os.path.join(site, "llms.txt"), "w").write("\n".join(lines) + "\n")


POSTS = []

# Photo rules: every published post needs a photo with people. Only these licences are allowed.
# unsplash/pexels/cc0: free for commercial use, no credit required (credit kept as data attribute).
# cc-by/cc-by-sa (e.g. Wikimedia Commons) and press (official press kit that allows editorial use): visible credit required.
LICENSES = {"own": ("Startupxo photo", False), "unsplash": ("Unsplash License", False), "pexels": ("Pexels License", False), "cc0": ("CC0", False),
            "cc-by": ("CC BY", True), "cc-by-sa": ("CC BY-SA", True), "press": ("Press photo", True)}


def check_photo(p):
    miss = [k for k in ("image", "image_alt", "image_credit", "image_license", "image_source") if not p.get(k)]
    if miss:
        raise ValueError(f'Post "{p["slug"]}" is missing photo fields: {", ".join(miss)}')
    if p["image_license"] not in LICENSES:
        raise ValueError(f'Post "{p["slug"]}": image_license must be one of {", ".join(LICENSES)}')
    if not p["image"].startswith("https://"):
        raise ValueError(f'Post "{p["slug"]}": image must be an https URL')


def photo_credit(p):
    name, visible = LICENSES[p["image_license"]]
    if not visible:
        return ""
    return (f'<p class="photo-credit">Photo: {E(p["image_credit"])}, {E(name)}, '
            f'<a href="{E(p["image_source"])}" target="_blank" rel="noopener">source</a></p>')
