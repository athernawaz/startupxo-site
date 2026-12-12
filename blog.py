"""Startupxo blog: loads Markdown posts from blog/posts/*.md and registers them as site pages.

Post file format (blog/posts/YYYY-MM-DD-slug.md):
---
title: Headline under 65 characters
date: 2026-12-15
pillar: Nordic startup pulse | AI | Product management | Perspective
summary: Two-sentence summary shown on cards and as meta description.
keywords: comma, separated, keywords
status: draft | published
---
Markdown body: ## headings, paragraphs, - lists, 1. lists, **bold**, *italic*, [links](url), > quotes.
"""
import os, re, glob, html

E = html.escape
HERE = os.path.dirname(os.path.abspath(__file__))
POST_DIR = os.path.join(HERE, "blog", "posts")
SITE_URL = "https://startupxo.dk"
PILLAR_LINK = {  # each pillar's call to action points to a service page
    "Nordic startup pulse": ("custom-development", "Building something new? Talk to us about custom development"),
    "AI": ("data-and-ai", "Turn AI news into results with our Data & AI services"),
    "Product management": ("business-application-services", "Need product and delivery muscle? See our business application services"),
    "Perspective": ("digital-transformation", "Plan your next step with our digital transformation team"),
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


def register(PAGES):
    """Adds blog pages to PAGES; returns ordered list of new page keys."""
    posts = POSTS
    PAGES["blog"] = {
        "title": "Blog | Startupxo",
        "desc": "Weekly insights from Startupxo on Nordic startups, AI and product management.",
        "sections": [
            {"t": "head", "eyebrow": "Blog", "h": "Insights on Nordic startups, AI and product",
             "p": "Every week we cover what is moving in the Danish and Nordic startup scene, what is new in AI, and practical product management."},
            {"t": "bloglist", "posts": posts},
        ],
    }
    keys = ["blog"]
    for p in posts:
        k = "blog/" + p["slug"]
        PAGES[k] = {"title": f'{p["title"]} | Startupxo Blog', "desc": p.get("summary", ""), "post": p,
                    "sections": [{"t": "post", "post": p}]}
        keys.append(k)
    return keys


def render_list(posts, link, limit=None, heading=None):
    ps = posts[:limit] if limit else posts
    if not ps:
        return '<p class="muted">The first posts are on their way.</p>'
    cards = "".join(
        f'<a class="card post-card" href="{link("blog/" + p["slug"])}"><span class="n">{E(p.get("pillar", ""))} · {nice_date(p["date"])}</span>'
        f'<h3>{E(p["title"])}</h3><p>{E(p.get("summary", ""))}</p><span class="more">Read post</span></a>' for p in ps)
    return f'<div class="cards">{cards}</div>'


def render_post(p, link):
    svc, cta = PILLAR_LINK.get(p.get("pillar"), PILLAR_LINK["Perspective"])
    draft = '<p class="draft-flag">Draft for review, not published yet</p>' if p["status"] != "published" else ""
    return (f'<section class="dark head"><span class="tri"></span><div class="wrap">{draft}<span class="eyebrow">{E(p.get("pillar", "Blog"))} · {nice_date(p["date"])}</span>'
            f'<h1>{E(p["title"])}</h1><p class="lead">{E(p.get("summary", ""))}</p></div></section>'
            f'<section><div class="wrap"><article class="prose">{md(p["body"])}'
            f'<div class="post-cta"><a class="btn" href="{link(svc)}">{E(cta)}</a> <a class="btn ghost" href="{link("blog")}">More posts</a></div>'
            f'</article></div></section>')


def head_extra(k, PAGES, path):
    pg = PAGES[k]
    url = SITE_URL + path
    title = pg["title"]; desc = pg.get("desc", "")
    tags = (f'<link rel="canonical" href="{url}"><meta property="og:site_name" content="Startupxo">'
            f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">'
            f'<meta property="og:url" content="{url}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@StartupXo">'
            f'<link rel="alternate" type="application/rss+xml" title="Startupxo Blog" href="{SITE_URL}/feed.xml">')
    p = pg.get("post")
    if p:
        import json
        ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": desc,
              "datePublished": p["date"], "dateModified": p["date"], "mainEntityOfPage": url,
              "author": {"@type": "Organization", "name": "Startupxo", "url": SITE_URL},
              "publisher": {"@type": "Organization", "name": "Startupxo", "url": SITE_URL},
              "keywords": p.get("keywords", "")}
        tags += '<meta property="og:type" content="article">'
        if p["status"] != "published":
            tags += '<meta name="robots" content="noindex">'
        tags += '<script type="application/ld+json">' + json.dumps(ld).replace("</", "<\\/") + "</script>"
    else:
        tags += '<meta property="og:type" content="website">'
    return tags


def write_feeds(site, paths):
    """sitemap.xml, feed.xml, robots.txt. paths: list of site paths (published pages only)."""
    from datetime import datetime
    sm = "".join(f"<url><loc>{SITE_URL}{p}</loc></url>" for p in paths)
    open(os.path.join(site, "sitemap.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    items = ""
    for p in [x for x in POSTS if x["status"] == "published"][:20]:
        d = datetime.strptime(p["date"], "%Y-%m-%d").strftime("%a, %d %b %Y 08:00:00 +0100")
        u = f'{SITE_URL}/blog/{p["slug"]}/'
        items += f'<item><title>{E(p["title"])}</title><link>{u}</link><guid>{u}</guid><pubDate>{d}</pubDate><description>{E(p.get("summary", ""))}</description></item>'
    open(os.path.join(site, "feed.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Startupxo Blog</title><link>{SITE_URL}/blog/</link>'
        f'<description>Nordic startups, AI and product management, every week.</description><language>en</language>{items}</channel></rss>\n')
    open(os.path.join(site, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n")


POSTS = []
