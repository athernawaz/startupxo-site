"""The product loops: six 8-second pictures that read as one family.

Shared parts: a white sheet with a cobalt header (the document the client keeps), the person badge with a cyan
ring (the one thing a person decides), a signature and a seal. Every loop starts and ends on the finished sheet,
so the first frame, the last frame and the still version are the same picture. Drawn in an 800 x 600 box.
Colours come from style.css: green = fine, amber = a person is asked, coral = a mistake was found.
"""
from math import cos, sin, radians
from kit import chain, POINT, n

T = 8.0
OUT, IN = .72, .74          # the old sheet is out of view, and its content is reset, between these two moments
EASE = "cubic-bezier(.4,0,.2,1)"
ARRIVE = "cubic-bezier(.2,.7,.2,1)"
LEAVE = "cubic-bezier(.6,0,.9,.5)"
MOVE = "cubic-bezier(.45,.05,.35,1)"
HIDE, SHOW = "opacity:0", "opacity:1"


class Loop:
    def __init__(self, key):
        self.key, self.css, self.svg = key, [], ""

    def kf(self, name, *steps, origin=None):
        """steps: (seconds, css, easing to the next step). Hold the first and the last step; both must be the resting pose."""
        k = f"xop-{self.key}-{name}"
        body = []
        for i, st in enumerate(steps):
            pc = f"{100 * st[0] / T:.3f}".rstrip("0").rstrip(".") + "%"
            if i == 0 and st[0] > 0: pc = "0%," + pc
            if i == len(steps) - 1 and st[0] < T: pc += ",100%"
            body.append(f"{pc}{{{st[1]}{';animation-timing-function:' + st[2] if len(st) > 2 else ''}}}")
        o = f"transform-origin:{n(origin[0])}px {n(origin[1])}px;" if origin else ""
        self.css.append(f".xop-{self.key} .{name}{{{o}--a:{k}}}@keyframes {k}{{{''.join(body)}}}")

    def show(self, name, t, d=.35, frm="", origin=None):
        """There at rest, reset out of view, then arrives at t. frm = where it comes from."""
        a, b = f"opacity:0;transform:{frm or 'none'}", "opacity:1;transform:none"
        self.kf(name, (OUT, b), (IN, a), (t, a, ARRIVE), (t + d, b), origin=origin)

    def draw(self, name, t, d):
        a, b = "stroke-dashoffset:1;opacity:0", "stroke-dashoffset:0;opacity:1"
        self.kf(name, (OUT, b), (IN, a), (t, a), (t + .01, "stroke-dashoffset:1;opacity:1", EASE), (t + d, b))

    def flash(self, name, t0, t1, d=.18):
        """Only there between t0 and t1, never at rest."""
        self.kf(name, (0, HIDE), (t0, HIDE), (t0 + d, SHOW), (t1, SHOW), (t1 + d, HIDE))


# ---- small drawing helpers ----
def g(cl, *body): return f'<g class="{cl}">{"".join(body)}</g>'
def a(cl, *body): return f'<g class="m {cl}">{"".join(body)}</g>'          # an animated group
def at(x, y, *body): return f'<g transform="translate({n(x)} {n(y)})">{"".join(body)}</g>'
def rect(cl, x, y, w, h, rx=0): return f'<rect class="{cl}" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"{f" rx={chr(34)}{rx}{chr(34)}" if rx else ""}/>'
def circ(cl, x, y, r): return f'<circle class="{cl}" cx="{n(x)}" cy="{n(y)}" r="{n(r)}"/>'
def path(cl, d, extra=""): return f'<path class="{cl}" d="{d}"{extra}/>'
def text(cl, x, y, s, anchor=""): return f'<text class="{cl}" x="{n(x)}" y="{n(y)}"{f" text-anchor={chr(34)}{anchor}{chr(34)}" if anchor else ""}>{s}</text>'
def line(cl, *p): return path(cl, "M" + "L".join(f"{n(x)} {n(y)}" for x, y in p))
def drawn(name, cl, d): return path(f"m d {name} {cl}", d, ' pathLength="1"')
def tick(cl, x, y, k=1): return path(cl, f"M{n(x-9*k)} {n(y+.5*k)}L{n(x-2.5*k)} {n(y+7*k)}L{n(x+10*k)} {n(y-7*k)}")

SIGN = "M0 6C10 -22 24 -34 26 -20C28 -4 8 16 14 18C24 20 36 -10 44 -8C50 -6 38 12 48 12C58 12 62 -10 72 -8C80 -6 66 12 78 12C92 12 96 -26 106 -26C116 -26 94 14 108 14C124 14 138 0 158 2"
def shift(d, x, y):
    import re
    i = [0]
    def f(m):
        v = float(m.group()) + (x if i[0] % 2 == 0 else y); i[0] += 1; return " " + n(v)
    return re.sub(r"-?\d+(?:\.\d+)?", f, d).replace("M ", "M").replace("C ", "C")

def person(r=34):
    """The person in charge: the cyan ring is the O in the logo."""
    k = r / 34
    return (circ("ring", 0, 0, r + 3 * k) + circ("cob", 0, 0, r) + circ("wht", 0, -8 * k, 10.5 * k)
            + path("wht", f"M{n(-20*k)} {n(21*k)}C{n(-19*k)} {n(1*k)} {n(19*k)} {n(1*k)} {n(20*k)} {n(21*k)}C{n(9*k)} {n(30*k)} {n(-9*k)} {n(30*k)} {n(-20*k)} {n(21*k)}Z"))

def seal():
    pts = "".join(("M" if i == 0 else "L") + f"{n((33 if i % 2 else 29) * cos(radians(i * 11.25)))} {n((33 if i % 2 else 29) * sin(radians(i * 11.25)))}" for i in range(32)) + "Z"
    return path("cob", pts) + circ("sealin", 0, 0, 22) + tick("tw", 0, 0, 1.05)

def shield():
    return path("cob", "M0 -36C10 -28 20 -25 30 -24L30 -2C30 18 16 30 0 38C-16 30 -30 18 -30 -2L-30 -24C-20 -25 -10 -28 0 -36Z") + tick("tw", 0, 0, 1.3)

def sheet(x, y, w, h, name, kind):
    """Paper and header of the document the client keeps."""
    mark = f'<g transform="translate({n(x+18)} {n(y+13)}) scale(.56)">' + path("mx", "M10 10 54 54M10 54 32 32") + circ("mo", 45.7, 18.3, 8.25) + "</g>"
    return rect("paper", x, y, w, h), rect("cob", x, y, w, 62) + mark + text("h1", x + 66, y + 41, name) + text("h2", x + w - 20, y + 40, kind, "end")

def sign_off(L, sign_xy, seal_xy, t, stamp):
    """The person signs and the sheet is sealed. The same ending in all of them."""
    L.draw("sign", t, .7)
    L.kf("seal", (OUT, "opacity:1;transform:none"), (IN, "opacity:0;transform:scale(1.7)"), (t + .75, "opacity:0;transform:scale(1.7)", "cubic-bezier(.5,0,.8,.6)"),
         (t + 1.0, "opacity:1;transform:scale(.94)", ARRIVE), (t + 1.25, "opacity:1;transform:none"), origin=(0, 0))
    return drawn("sign", "ink3", shift(SIGN, *sign_xy)) + at(*seal_xy, a("seal", stamp))


# ===================================================================== XO ROLE
TICKET = "M8 15H44V22A4 4 0 0 0 44 30V37H8V30A4 4 0 0 0 8 22ZM32 16V36"
NOTE = "M12 9H33L41 17V43H12ZM19 23H34M19 31H29"
MONEY = "M8 16H44V38H8ZM26 21A6 6 0 1 0 26 33A6 6 0 1 0 26 21M14 27H15M37 27H38"

def role():
    L = Loop("role")
    # stubs of the two lanes outside the sheet: work comes in on the left and goes on to the right
    G, A = 186, 328
    stubs = "".join(line(c, (x0, y + 7), (x1, y + 7)) for c, y in (("lane-ok", G), ("lane-ask", A)) for x0, x1 in ((0, 60), (740, 800)))
    L.kf("sheet", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(0,-590px)"), (IN, "transform:translate(0,590px)", ARRIVE), (1.4, "transform:none"))
    paper, head = sheet(60, 40, 680, 520, "XO Role", "Role sheet")
    # the blank card snaps into two columns
    snap = lambda nm, t: L.kf(nm, (OUT, "opacity:1;transform:none"), (IN, "opacity:0;transform:scaleX(0)"), (t, "opacity:1;transform:scaleX(0)", ARRIVE), (t + .45, "opacity:1;transform:none"), origin=(240, 0))
    snap("lg", 1.35); snap("la", 1.47); L.draw("div", 1.2, .4)
    L.show("tg", 1.7, .3); L.show("ta", 1.82, .3); L.show("agent", 1.4, .4, "translate(0,12px)")
    lanes = (a("lg", rect("ok-s", 240, 102, 500, 142)) + a("la", rect("ask-s", 240, 244, 500, 142))
             + a("tg", circ("ok", 268, 134, 7), text("t1 okt", 284, 142, "On its own"))
             + a("ta", circ("ask", 268, 276, 7), text("t1 askt", 284, 284, "Asks first")))
    # routine work: two tasks that stay on the sheet, small dots that run straight through
    flow = ""
    for i, t0 in enumerate((1.75, 2.45, 3.0, 3.55)):
        L.kf(f"dot{i}", (0, "opacity:0;transform:translate(-20px,0)"), (t0, "opacity:1;transform:translate(-20px,0)", "linear"), (t0 + 1.7, "opacity:1;transform:translate(820px,0)"), (t0 + 1.71, "opacity:0;transform:translate(820px,0)"))
        flow += a(f"dot{i} off", circ("ok", 0, G + 7, 7))
    def task(nm, x, y, icon, label, t0, d, cls, w):
        L.kf(nm, (OUT, "opacity:1;transform:none"), (IN, f"opacity:0;transform:translate({-x-70}px,0)"), (t0, f"opacity:1;transform:translate({-x-70}px,0)", MOVE), (t0 + d, "opacity:1;transform:none"))
        L.show(nm + "l", t0 + d - .12, .3, "translate(-10px,0)")
        return a(nm, a(nm + "l", rect("chip", x, y, w, 52), text("t2", x + 62, y + 34, label)), rect(cls, x, y, 52, 52), path("icon", icon, f' transform="translate({x} {y})"'))
    c1 = task("k1", 498, G - 19, TICKET, "Sort tickets", 1.85, 1.25, "ok", 212)
    c2 = task("k2", 266, G - 19, NOTE, "Draft notes", 2.35, 1.05, "ok", 212)
    # the task that has to wait: rolls in, stops at the gate, moves on when a person says yes
    x, y, go = 508, A - 19, -242
    here = f"transform:translate({go}px,0)"
    L.kf("k3", (OUT, "opacity:1;transform:none"), (IN, f"opacity:0;transform:translate({-x-70}px,0)"), (2.55, f"opacity:1;transform:translate({-x-70}px,0)", MOVE),
         (3.75, "opacity:1;" + here), (5.3, "opacity:1;" + here, EASE), (5.9, "opacity:1;transform:none"))
    L.kf("k3r", (OUT, "transform:none"), (IN, "transform:rotate(-360deg)"), (2.55, "transform:rotate(-360deg)", MOVE), (3.75, "transform:none"), origin=(x + 26, y + 26))
    L.show("k3l", 3.65, .3, "translate(-10px,0)")
    for i, t0 in enumerate((3.85, 4.45)):
        L.kf(f"pul{i}", (0, "opacity:0;transform:none"), (t0, "opacity:0;transform:none"), (t0 + .05, "opacity:.75;transform:none", "ease-out"), (t0 + .75, "opacity:0;transform:scale(1.75)"), origin=(x + 26, y + 26))
    c3 = a("k3", *[a(f"pul{i}", rect("pulse", x, y, 52, 52)) for i in (0, 1)], a("k3l", rect("chip", x, y, 208, 52), text("t2", x + 62, y + 34, "Issue refund")),
           a("k3r", rect("ask", x, y, 52, 52), path("icon", MONEY, f' transform="translate({x} {y})"')))
    L.kf("gate", (OUT, "transform:scaleY(.0)"), (IN, "transform:scaleY(0)"), (2.2, "transform:scaleY(0)", ARRIVE), (2.6, "transform:none"), (5.08, "transform:none", EASE), (5.36, "transform:scaleY(0)"), origin=(491, 300))
    L.show("posts", 2.0, .3)
    gate = a("posts", line("post", (491, 297), (491, 303)), line("post", (491, 371), (491, 377))) + path("m gate bar", "M491 300V374", ' style="transform:scaleY(0)"')
    # the button, then the approval that stays on the sheet
    L.kf("btn", (0, "opacity:0;transform:none"), (3.8, "opacity:0;transform:translate(0,6px)", ARRIVE), (4.1, "opacity:1;transform:none"), (4.95, "opacity:1;transform:none"), (5.03, "opacity:1;transform:scale(.94)"), (5.16, "opacity:1;transform:none"), (5.17, HIDE + ";transform:none"), origin=(640, 276))
    L.show("okd", 5.16, .05)
    btn = a("btn off", rect("cob", 574, 256, 142, 42), text("t2 onb", 645, 285, "Approve", "middle")) + a("okd", rect("cobl", 556, 256, 160, 42), tick("tc", 578, 277, .9), text("t2 cobt", 598, 285, "Approved"))
    # the person: clicks, then becomes the signature
    px, py = 150, 462
    L.kf("who", (OUT, "opacity:1;transform:none"), (IN, "opacity:0;transform:translate(560px,230px)"), (3.95, "opacity:1;transform:translate(560px,230px)", MOVE), (4.8, f"opacity:1;transform:translate({660+36-px}px,{284+40-py}px)"),
         (5.6, f"opacity:1;transform:translate({660+36-px}px,{284+40-py}px)", MOVE), (6.25, "opacity:1;transform:none"))
    L.kf("cur", (0, HIDE), (3.95, SHOW), (5.6, SHOW), (5.75, HIDE))
    who = at(px, py, a("who", a("cur off", path("cursor", "M-38 -42L-38 -8L-29 -16L-22 -2L-15 -5L-21 -19L-9 -20Z")), person()))
    L.draw("tie", 6.2, .4)
    left = (rect("paper0", 61, 102, 178, 457) + drawn("div", "rule", "M240 102V560")
            + a("agent", rect("cobl2", 122, 124, 56, 56), circ("node", 138, 140, 5), circ("node", 162, 140, 5), circ("node", 150, 164, 5), line("nodel", (138, 140), (162, 140), (150, 164), (138, 140)),
                text("t3", 150, 216, "Support", "middle"), text("t3", 150, 246, "agent", "middle"))
            + drawn("tie", "tie", "M150 264V420"))
    L.show("ans", 1.95, .35); L.show("nm", 6.4, .35)
    foot = (drawn("div", "rule", "M240 386H740") + a("ans", text("t4", 266, 424, "Answers for it"), line("rule", (266, 498), (560, 498)))
            + a("nm", text("t2", 266, 532, "Customer service lead")) + sign_off(L, (274, 474), (672, 474), 6.2, seal()))
    L.svg = stubs + a("sheet", paper, lanes, flow, gate, c1, c2, c3, btn, left, foot, head, who)
    return L


# ===================================================================== XO EVAL
def case(state):
    """A real case on a card, 130 x 170, drawn around its centre."""
    bar = lambda y, w, cl="bar": rect(cl, -48, y, w, 9)
    s = rect({"": "card", "ok": "card ok-e", "flag": "card flag-e"}[state], -65, -85, 130, 170)
    s += circ({"": "dotg", "ok": "ok", "flag": "flag"}[state], -36, -56, 14) + rect("bar", -12, -60, 58, 9) + bar(-26, 92) + bar(-6, 74)
    s += rect("bar" if state != "flag" else "flag", -48, 14, 84, 9) + bar(34, 92)
    if state == "ok": s += tick("tw", -36, -56, .8) + rect("ok", -65, 64, 130, 21)
    if state == "flag": s += path("tw", "M-36 -64V-55M-36 -48.500V-48") + rect("flag", -65, 64, 130, 21)
    return s

def eval_():
    L = Loop("eval")
    CX, CY, R, Z = 200, 288, 134, 1.2
    belt = 382
    paper, head = sheet(404, 40, 360, 520, "XO Eval", "Test report")
    L.kf("sheet", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(420px,0)"), (IN, "transform:translate(420px,0)", ARRIVE), (1.25, "transform:none"))
    tiles = [458.4 + i * 83.7 for i in range(4)]
    ty = 231
    starts = (.8, 1.4, 2.0, 2.6)
    # cards: once as they are, once enlarged inside the lens
    plain, zoom, green, fly = "", "", "", ""
    done = []
    yb = belt - 85
    for i, t0 in enumerate(starts):
        mid, leave = t0 + .75, t0 + .98
        land = leave + .5
        off, on = "transform:translate(-100px,0)", f"transform:translate({CX}px,0)"
        last = i == 3
        end = [(leave, on + ";opacity:1"), (leave + .01, on + ";opacity:0")]
        L.kf(f"c{i}", (0, on + ";opacity:0"), (.3, off + ";opacity:0"), (t0, off + ";opacity:1", "cubic-bezier(.3,.3,.3,1)"), (mid, on + ";opacity:1"), *end)
        L.kf(f"g{i}", (0, HIDE), (mid - .1, HIDE), (mid + .06, SHOW), (leave + .1, SHOW), (leave + .12, HIDE))
        card = a(f"c{i} off", at(0, yb, case(""), a(f"g{i}", case("flag" if last else "ok"))))
        plain = card + plain; zoom = card + zoom    # the card being read stays in front of the next one
        L.show(f"tile{i}", land if not last else 3.75, .01 if not last else .3, "" if not last else "translate(0,14px)")
        if not last:
            # leaves the lens at full size and lands on the report as a small card
            L.kf(f"f{i}", (0, HIDE), (leave, f"opacity:0;transform:translate({CX}px,{CY+(yb-CY)*Z:.1f}px) scale({Z})"), (leave + .01, f"opacity:1;transform:translate({CX}px,{CY+(yb-CY)*Z:.1f}px) scale({Z})", MOVE),
                 (land, f"opacity:1;transform:translate({tiles[i]}px,{ty}px) scale(.56)"), (land + .02, f"opacity:0;transform:translate({tiles[i]}px,{ty}px) scale(.56)"))
            fly += a(f"f{i} off", case("ok"))
        done.append(land if not last else mid + .5)
    # the one that fails is lifted out of the line, in front of the lens, and stays there
    t = starts[3] + .98
    cy4 = CY + (yb - CY) * Z
    low, up = f"transform:translate(0,44px) scale({Z/1.3:.4f})", "transform:none"
    L.kf("bad", (0, "opacity:1;" + up), (.18, "opacity:1;" + up, LEAVE), (.55, "opacity:0;transform:translate(0,-60px)"), (.6, "opacity:0;" + low), (t, "opacity:0;" + low), (t + .01, "opacity:1;" + low, ARRIVE), (t + .5, "opacity:1;" + up), origin=(0, 0))
    bad = at(CX, cy4 - 44, a("bad", '<g transform="scale(1.3)">' + case("flag") + a("mag", rect("flag", -56, 8, 104, 21)) + "</g>"))
    L.kf("mag", (0, "opacity:1;transform:none"), (.6, "opacity:1;transform:none"), (.61, "opacity:0;transform:scaleX(0)"), (3.85, "opacity:1;transform:scaleX(0)", EASE), (4.2, "opacity:1;transform:none"), origin=(-56, 18))
    # the flagged line travels to the report as the finding
    fx, fy, fw, fh = 422, 288, 324, 54
    sx, sy, sw, sh = CX - 56 * 1.3, cy4 - 44 + 8 * 1.3, 104 * 1.3, 21 * 1.3
    frm = f"transform:translate({sx-fx:.1f}px,{sy-fy:.1f}px) scale({sw/fw:.4f},{sh/fh:.4f})"
    L.kf("find", (OUT, "opacity:1;transform:none"), (IN, "opacity:0;" + frm), (4.25, "opacity:0;" + frm), (4.26, "opacity:1;" + frm, MOVE), (4.8, "opacity:1;transform:none"), origin=(fx, fy))
    L.show("findt", 4.7, .25)
    finding = a("find", rect("flag-s2", fx, fy, fw, fh), rect("flag", fx, fy, 6, fh)) + a("findt", circ("flag", fx + 32, fy + 27, 13), path("tw", f"M{fx+32} {fy+20}V{fy+28}M{fx+32} {fy+33.5}V{fy+34}"), text("t2 flagt", fx + 56, fy + 35, "Makes up a number"))
    # progress
    # ends at 4 of 4; each step lands with its card
    st = [(OUT, "transform:none"), (IN, "transform:scaleX(0)")]
    for i, d in enumerate(done): st += [(d - .12, f"transform:scaleX({i/4})", EASE), (d + .18, f"transform:scaleX({(i+1)/4})" if i < 3 else "transform:none")]
    L.kf("prog", *st, origin=(422, 0))
    cnt = ""
    for i in range(5):
        b = done[i - 1] if i else IN
        if i == 4: L.kf("n4", (OUT, SHOW), (IN, HIDE), (b, HIDE), (b + .01, SHOW))
        else: L.kf(f"n{i}", (0, HIDE), (b, HIDE), (b + .01, SHOW), (done[i], SHOW), (done[i] + .01, HIDE))
        cnt += a(f"n{i}" + ("" if i == 4 else " off"), text("t1", 746, 136, f"{i} of 4", "end"))
    top = text("t4", 422, 136, "Cases tested") + cnt + rect("track", 422, 150, 324, 10) + a("prog", rect("cob", 422, 150, 324, 10))
    slots = "".join(rect("slot", x - 36.4, ty - 47.6, 72.8, 95.2) for x in tiles)
    grid = slots + "".join(a(f"tile{i}", f'<g transform="translate({n(x)} {ty - (10 if i == 3 else 0)}) scale(.56)">{case("flag" if i == 3 else "ok")}</g>') for i, x in enumerate(tiles))
    # the decision: a person moves the switch
    kx, ky, kw, kh = 634, 360, 112, 56
    undecided = "transform:translate(-106px,0)"
    L.kf("knob", (OUT, "transform:none"), (IN, undecided), (5.35, undecided, EASE), (5.75, "transform:none"))
    L.kf("kd", (0, HIDE), (OUT, HIDE), (IN, SHOW), (5.68, SHOW), (5.74, HIDE)); L.show("kp", 5.68, .08)
    switch = (rect("track2", 422, ky, 324, kh) + text("t2 mut", 474, ky + 36, "Go", "middle") + text("t2 mut", 690, ky + 36, "Pause", "middle")
              + a("knob", rect("cob", kx, ky, kw, kh), a("kd off", text("t2 onb", kx + kw / 2, ky + 36, "Decide", "middle")), a("kp", rect("ask", kx, ky, kw, kh), text("t2 ink-t", kx + kw / 2, ky + 36, "Pause", "middle"))))
    # hand, built like the hands in the other scenes: outline layer below, fill layer above
    ang, k = radians(-66), 2.9
    place = lambda q: (k * ((q[0] - 27) * cos(ang) - q[1] * sin(ang)), k * ((q[0] - 27) * sin(ang) + q[1] * cos(ang)), q[2] * k)
    d = "".join(chain(*[place(q) for q in ch]) for ch in POINT(1))
    cuff, sleeve = chain(place((-3, 0, 7.5)), place((-9, 0, 8))), chain(place((-10, 0, 9.5)), place((-120, 0, 15)))
    hand = path("ho", d) + path("hf", d) + path("ho", cuff) + path("hf", cuff) + path("ho", sleeve) + path("cob", sleeve)
    touch = lambda x, dy=0: f"transform:translate({x}px,{ky + 46 + dy}px)"
    L.kf("hand", (0, "opacity:0;" + touch(560, 330)), (4.6, "opacity:1;" + touch(560, 330), MOVE), (5.2, "opacity:1;" + touch(584)), (5.35, "opacity:1;" + touch(584), EASE), (5.75, "opacity:1;" + touch(690)), (5.9, "opacity:1;" + touch(690), LEAVE), (6.35, "opacity:1;" + touch(720, 330)), (6.36, "opacity:0;" + touch(720, 330)))
    L.show("who", 6.05, .4, "translate(-70px,0)")
    foot = line("rule", (422, 436), (746, 436)) + at(456, 498, a("who", person(30))) + line("rule", (510, 524), (640, 524)) + '<g transform="translate(512 506) scale(.8)">' + sign_off(L, (0, 0), (238, -10), 6.15, seal()) + "</g>"
    # lens
    clip = f'<clipPath id="xop-lens"><circle cx="{CX}" cy="{CY}" r="{R}"/></clipPath>'
    beltd = lambda: line("belt", (-60, belt + 5), (860, belt + 5)) + "".join(circ("roll", x, belt + 20, 8) for x in range(10, 800, 38))
    L.kf("scan", (0, HIDE + ";transform:none"), *[s for t0 in starts for s in ((t0 + .38, HIDE + ";transform:none"), (t0 + .42, SHOW + ";transform:none", "linear"), (t0 + .92, f"{SHOW};transform:translate(0,{2*R-60}px)"), (t0 + .96, HIDE + ";transform:none"))])
    lens = (clip + line("handle", (CX - 97, CY + 97), (CX - 152, CY + 152)) + f'<g clip-path="url(#xop-lens)">' + circ("glass", CX, CY, R) + f'<g transform="translate({CX} {CY}) scale({Z}) translate({-CX} {-CY})">' + beltd() + zoom + "</g>"
            + a("scan off", rect("scan", CX - R, CY - R + 28, 2 * R, 4)) + "</g>" + circ("lensr", CX, CY, R))
    L.svg = beltd() + plain + lens + a("sheet", paper, top, grid, finding, switch, foot, head) + fly + bad + a("hand off", hand)
    return L


# ===================================================================== XO PROOF
def proof():
    L = Loop("proof")
    X, W = 32, 384
    paper, head = sheet(X, 40, W, 520, "XO Proof", "Questionnaire")
    L.kf("sheet", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(-430px,0)"), (IN, "transform:translate(-430px,0)", ARRIVE), (1.4, "transform:none"))
    # the facts are the ones in the clickable example (xo-proof/example.js)
    items = [("Backups taken?", "Every night", "Backup plan", "every night"), ("Access reviewed?", "Twice a year", "IT security policy", "twice a year"), ("Incident notice?", "Within 24 hours", "Incident plan", "within 24 hours")]
    begin = (2.1, 2.95, 3.8)
    dx, dw, dh = 540, 232, 158
    spots = [(dx, 34, -1.6), (dx + 6, 221, 1.2), (dx, 408, -1)]
    rows = docs = tethers = ""
    for i, ((q, ans, doc, quote), t0, (x, y, rot)) in enumerate(zip(items, begin, spots)):
        ry = 102 + i * 98
        L.show(f"ans{i}", t0 + .62, .3, "translate(12px,0)")
        L.show(f"chk{i}", t0 + .55, .25, "scale(.4)", (374, ry + 50))
        L.kf(f"blank{i}", (0, HIDE), (OUT, HIDE), (IN, SHOW), (t0 + .5, SHOW), (t0 + .7, HIDE))
        if i == 2: L.kf("glow", (0, HIDE), (4.75, HIDE, "ease-in-out"), (5.05, SHOW, "ease-in-out"), (5.7, HIDE))
        rows += (a("glow off", rect("cob-s", X + 1, ry, W - 2, 98)) if i == 2 else "") + text("t4", X + 20, ry + 38, q)
        rows += a(f"blank{i} off", rect("bar", X + 20, ry + 60, 210, 10)) + a(f"ans{i}", text("t3", X + 20, ry + 74, ans))
        rows += rect("box", 358, ry + 34, 32, 32) + a(f"chk{i}", rect("ok", 358, ry + 34, 32, 32), tick("tw", 374, ry + 50, .95)) + line("rule", (X, ry + 98), (X + W, ry + 98))
        # documents start as one stack behind each other and fan out
        stack = f"transform:translate({360 + (1-i)*6}px,{spots[1][1]-y+(i-1)*8}px)"
        pile = f"transform:translate({(1-i)*8}px,{spots[1][1]-y+(i-1)*10}px)"
        L.kf(f"doc{i}", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(340px,0)"), (IN, stack, ARRIVE), (1.35, pile), (1.5, pile, ARRIVE), (2.1, "transform:none"))
        L.kf(f"hl{i}", (OUT, "transform:none;opacity:1"), (IN, "transform:scaleX(0);opacity:0"), (t0 - .05, "transform:scaleX(0);opacity:1", EASE), (t0 + .25, "transform:none;opacity:1"), origin=(x + 14, 0))
        hy = y + 74
        docs += a(f"doc{i}", f'<g transform="rotate({rot} {x + dw/2} {y + dh/2})">', rect("card", x, y, dw, dh), text("t5", x + 18, y + 36, doc), rect("bar", x + 18, y + 54, 170, 8),
                  a(f"hl{i}", rect("cob-s2", x + 10, hy, 190, 38), rect("cob", x + 10, hy, 5, 38)), text("t2 cobt", x + 26, hy + 27, quote), rect("bar", x + 18, y + 126, 190, 8), rect("bar", x + 18, y + 142, 120, 8), "</g>")
        # dotted line from the words to the answer, uncovered along its length
        a0, b0 = (x + 8, hy + 19), (X + W - 10, ry + 50)
        d = f"M{n(a0[0])} {n(a0[1])}C{n(a0[0]-62)} {n(a0[1])} {n(b0[0]+62)} {n(b0[1])} {n(b0[0])} {n(b0[1])}"
        L.kf(f"tm{i}", (0, "stroke-dashoffset:0"), (OUT, "stroke-dashoffset:0"), (IN, "stroke-dashoffset:1"), (t0 + .2, "stroke-dashoffset:1", EASE), (t0 + .62, "stroke-dashoffset:0"))
        L.show(f"e{i}", t0 + .1, .2); L.show(f"b{i}", t0 + .58, .15)
        tethers += (f'<mask id="xop-t{i}" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="600">' + path(f"m d tm{i} maskl", d, ' pathLength="1"') + "</mask>"
                    + f'<g mask="url(#xop-t{i})">' + path("tether", d) + "</g>" + a(f"e{i}", circ("cob", *a0, 7)) + a(f"b{i}", circ("cob", *b0, 5)))
    L.kf("ties", (0, SHOW), (.1, SHOW), (.3, HIDE), (IN, HIDE), (IN + .01, SHOW))
    # the badge that says where the answer comes from
    L.kf("tip", (0, "opacity:1;transform:none"), (.18, "opacity:1;transform:none"), (.36, "opacity:0;transform:none"), (.4, "opacity:0;transform:scale(.6)"), (4.95, "opacity:0;transform:scale(.6)", "cubic-bezier(.3,1.3,.5,1)"), (5.3, "opacity:1;transform:none"), origin=(374, 372))
    tip = a("tip", path("obs", "M190 384H364L374 372L384 384H398V430H190Z"), path("pin", "M212 398H228M215 398V407L210 413H230L225 407V398M220 413V422"), text("t2 onb", 242, 415, "Source linked"))
    L.show("who", 5.55, .45, "translate(-120px,0)")
    foot = at(X + 52, 500, a("who", person())) + line("rule", (X + 108, 526), (X + 290, 526)) + sign_off(L, (X + 116, 504), (X + 336, 500), 5.85, shield())
    L.svg = docs + a("sheet", paper, rows, foot, head) + a("ties", tethers) + tip
    return L


# ===================================================================== XO CONTROL
def move_in(L, name, spot, rest, t_in, t_arrive, t_go, t_back, frm=(760, 640)):
    """The person comes in, presses, and then becomes the signature. spot and rest are positions on the picture."""
    d = lambda p: f"transform:translate({n(p[0] - rest[0])}px,{n(p[1] - rest[1])}px)"
    L.kf(name, (OUT, "opacity:1;transform:none"), (IN, "opacity:0;" + d(frm)), (t_in, "opacity:1;" + d(frm), MOVE), (t_arrive, "opacity:1;" + d(spot)),
         (t_go, "opacity:1;" + d(spot), MOVE), (t_back, "opacity:1;transform:none"))
    return at(*rest, a(name, person(30)))

def press(L, name, t0, t, x, y, w):
    """A button that is there from t0, is pressed at t and is gone at rest."""
    L.kf(name, (0, HIDE + ";transform:none"), (t0, "opacity:0;transform:translate(0,6px)", ARRIVE), (t0 + .3, SHOW + ";transform:none"), (t - .1, SHOW + ";transform:none"),
         (t - .02, SHOW + ";transform:scale(.94)"), (t + .1, SHOW + ";transform:none"), (t + .11, HIDE + ";transform:none"), origin=(x + w / 2, y + 21))
    return a(name + " off", rect("cob", x, y, w, 42), text("t2 onb", x + w / 2, y + 29, "Approve", "middle"))

def control():
    L = Loop("control")
    X, W, yes = 60, 680, 4.75
    paper, head = sheet(X, 40, W, 520, "XO Control", "This week")
    L.kf("sheet", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(0,-590px)"), (IN, "transform:translate(0,590px)", ARRIVE), (1.4, "transform:none"))
    rows = ""
    for i, (name, t0) in enumerate((("Invoice agent", 1.6), ("Order agent", 1.8), ("XO Ask", 2.0))):
        y = 102 + i * 92
        rows += text("t3", X + 30, y + 57, name) + rect("track", 320, y + 40, 210, 14) + line("rule", (X, y + 92), (X + W, y + 92))
        if i != 1:
            L.kf(f"b{i}", (OUT, "transform:none"), (IN, "transform:scaleX(0)"), (t0, "transform:scaleX(0)", "linear"), (t0 + 3.4, "transform:none"), origin=(320, 0))
            rows += a(f"b{i}", rect("ok", 320, y + 40, 210, 14)); L.show(f"r{i}", t0, .3)
            rows += a(f"r{i}", circ("ok", 568, y + 47, 7), text("t1 okt", 586, y + 55, "Running"))
    # the middle agent gets to a step it may not take alone
    y = 194
    L.kf("b1", (OUT, "transform:none"), (IN, "transform:scaleX(0)"), (1.8, "transform:scaleX(0)", "linear"), (2.9, "transform:scaleX(.55)"), (yes + .1, "transform:scaleX(.55)", EASE), (yes + .7, "transform:none"), origin=(320, 0))
    L.kf("w1", (0, HIDE), (2.85, HIDE), (2.95, SHOW), (yes, SHOW), (yes + .1, HIDE))
    L.show("ok1", yes + .12, .2)
    for i, t0 in enumerate((3.0, 3.6)):
        L.kf(f"pul{i}", (0, "opacity:0;transform:none"), (t0, "opacity:0;transform:none"), (t0 + .04, "opacity:.8;transform:none", "ease-out"), (t0 + .6, "opacity:0;transform:scale(2.6)"), origin=(435, y + 47))
    rows += a("w1 off", rect("ask-s", X + 1, y, W - 2, 92), text("t3", X + 30, y + 57, "Order agent"), rect("track", 320, y + 40, 210, 14))
    rows += a("b1", rect("ok", 320, y + 40, 210, 14)) + "".join(a(f"pul{i} off", circ("pulse", 435, y + 47, 12)) for i in (0, 1)) + a("w1 off", circ("ask", 435, y + 47, 12))
    rows += a("ok1", tick("tok", 568, y + 46, .8), text("t1 okt", 586, y + 55, "Approved")) + press(L, "btn", 3.0, yes, 566, y + 25, 142)
    L.show("log", yes + .5, .35, "translate(-14px,0)")
    foot = a("log", rect("cob-s", X + 1, 378, W - 2, 56), text("t4", X + 30, 414, "Log"), text("t2", X + 100, 414, "Split delivery approved by a person"))
    foot += line("rule", (180, 526), (420, 526)) + sign_off(L, (190, 504), (672, 497), 6.2, seal())
    L.svg = a("sheet", paper, rows, foot, head) + move_in(L, "who", (716, 268), (120, 498), 3.4, 4.3, 5.35, 6.05)
    return L


# ===================================================================== XO ASK
def ask():
    L = Loop("ask")
    X, W = 32, 430
    paper, head = sheet(X, 40, W, 520, "XO Ask", "Answer")
    L.kf("sheet", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(-480px,0)"), (IN, "transform:translate(-480px,0)", ARRIVE), (1.3, "transform:none"))
    # the facts are the ones in the clickable example (xo-ask/app.js)
    L.show("q", 1.4, .35, "translate(0,14px)")
    top = a("q", rect("obs", X + 20, 122, W - 40, 58), text("t2 onb", X + 40, 159, "Why was the invoice stopped?"))
    L.flash("dots", 1.95, 2.75)
    top += a("dots off", *[circ("dotg", X + 40 + k * 24, 226, 7) for k in range(3)])
    L.show("ans", 3.35, .35, "translate(0,10px)"); L.show("src", 3.75, .3, "translate(0,8px)")
    top += a("ans", text("t3", X + 20, 226, "4.2% above the order"), text("t4", X + 20, 260, "More than 1% goes to a person."))
    top += a("src", rect("cob-s2", X + 20, 280, 222, 42), rect("cob", X + 20, 280, 5, 42), text("t2 cobt", X + 38, 309, "Order PO-7731"))
    # two pages: the order holds the words, the invoice is checked against it
    dx, dw, docs = 530, 244, ""
    for i, (y, rot, name, words, t0) in enumerate(((60, 1.4, "Order PO-7731", "DKK 5,134 each", 2.2), (270, -1.2, "Invoice 419", "DKK 5,350 each", 2.7))):
        L.kf(f"doc{i}", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(340px,0)"), (IN, "transform:translate(340px,0)"), (1.6 + i * .15, "transform:translate(340px,0)", ARRIVE), (2.1 + i * .15, "transform:none"))
        L.kf(f"hl{i}", (OUT, "transform:none;opacity:1"), (IN, "transform:scaleX(0);opacity:0"), (t0, "transform:scaleX(0);opacity:1", EASE), (t0 + .35, "transform:none;opacity:1"), origin=(dx + 12, 0))
        docs += a(f"doc{i}", f'<g transform="rotate({rot} {dx + dw/2} {y + 90})">', rect("card", dx, y, dw, 178), text("t5", dx + 18, y + 38, name), rect("bar", dx + 18, y + 58, 170, 8),
                  a(f"hl{i}", rect("cob-s2" if i == 0 else "ask-s", dx + 10, y + 80, 224, 42), rect("cob" if i == 0 else "ask", dx + 10, y + 80, 5, 42)), text("t2", dx + 26, y + 109, words), rect("bar", dx + 18, y + 138, 200, 8), rect("bar", dx + 18, y + 154, 120, 8), "</g>")
    d = f"M{dx + 8} 161C{dx - 34} 161 {X + 470} 301 {X + 244} 301"
    L.kf("tm", (0, "stroke-dashoffset:0;opacity:1"), (.1, "stroke-dashoffset:0;opacity:1"), (.3, "stroke-dashoffset:0;opacity:0"), (IN, "stroke-dashoffset:1;opacity:0"), (3.8, "stroke-dashoffset:1;opacity:1", EASE), (4.25, "stroke-dashoffset:0;opacity:1"))
    tether = f'<mask id="xop-a" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="600">' + path("m d tm maskl", d, ' pathLength="1"') + '</mask><g mask="url(#xop-a)">' + path("tether", d) + "</g>"
    # the email waits for a person
    yes = 5.3
    L.show("mail", 4.3, .4, "translate(0,20px)"); L.show("sent", yes + .12, .2)
    L.kf("wait", (0, HIDE), (4.3, HIDE), (4.6, SHOW), (yes, SHOW), (yes + .1, HIDE))
    ex, ey = X + 20, 346
    mail = a("mail", rect("chip", ex, ey, W - 40, 72), path("mailicon", f"M{ex+18} {ey+22}H{ex+58}V{ey+50}H{ex+18}ZM{ex+18} {ey+22}L{ex+38} {ey+38}L{ex+58} {ey+22}"), text("t2", ex + 76, ey + 44, "To the supplier"))
    mail += a("wait off", rect("ask", ex, ey, 6, 72)) + a("sent", rect("ok", ex, ey, 6, 72), tick("tok", ex + 300, ey + 35, .8), text("t1 okt", ex + 318, ey + 44, "Sent")) + press(L, "btn", 4.55, yes, ex + 244, ey + 15, 132)
    foot = line("rule", (X + 100, 526), (X + 290, 526)) + '<g transform="translate(%s 506) scale(.95)">' % (X + 106) + sign_off(L, (0, 0), (274, -8), 6.3, seal()) + "</g>"
    L.svg = docs + a("sheet", paper, top, mail, foot, head) + tether + move_in(L, "who", (438, 424), (X + 54, 498), 4.5, 5.05, 5.65, 6.25, frm=(560, 660))
    return L


# ===================================================================== FINANCE & REPORTING
def finance():
    L = Loop("finance")
    X, W, yes = 250, 518, 4.6
    paper, head = sheet(X, 40, W, 520, "Finance", "November")
    L.kf("sheet", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(560px,0)"), (IN, "transform:translate(560px,0)", ARRIVE), (1.35, "transform:none"))
    # the three papers that must agree
    papers = ""
    begin = (1.9, 2.7, 3.5)
    for i, name in enumerate(("Order", "Delivery", "Invoice")):
        y = 52 + i * 172
        L.kf(f"p{i}", (0, "transform:none"), (.18, "transform:none", LEAVE), (OUT, "transform:translate(-260px,0)"), (IN, "transform:translate(-260px,0)"), (.95 + i * .12, "transform:translate(-260px,0)", ARRIVE), (1.5 + i * .12, "transform:none"))
        st = [(0, HIDE)]
        for t0 in begin: st += [(t0, HIDE), (t0 + .12 + i * .06, SHOW), (t0 + .5, SHOW), (t0 + .62, HIDE)]
        L.kf(f"s{i}", *st)
        papers += a(f"p{i}", rect("card", 32, y, 160, 144), text("t5", 50, y + 38, name), rect("bar", 50, y + 56, 110, 8), rect("bar", 50, y + 74, 84, 8), a(f"s{i} off", rect("cob-s2", 42, y + 94, 140, 34), rect("cob", 42, y + 94, 5, 34)), rect("dotg", 58, y + 106, 70, 10),
                    line("tie", (192, y + 72), (222, y + 72)))
    papers += a("p1", line("tie", (222, 124), (222, 468)), line("tie", (222, 296), (250, 296)))
    # the facts are the ones in the clickable example (finance-reporting/app.js)
    rows = ""
    for i, ((name, amount), t0) in enumerate(zip((("Fastener supplier", "14,100"), ("Casting supplier", "64,200"), ("Seal supplier", "18,950")), begin)):
        y = 102 + i * 84
        L.show(f"n{i}", t0 - .3, .3, "translate(-14px,0)")
        if i == 1:
            L.kf("w1", (0, HIDE), (t0 + .5, HIDE), (t0 + .7, SHOW), (yes, SHOW), (yes + .1, HIDE)); L.show("m1", yes + .12, .2)
            rows += a("w1 off", rect("ask-s", X + 1, y, W - 2, 84), rect("ask", X + 1, y, 6, 84), text("t1 askt", X + 26, y + 64, "Price 4.2% too high"))
        else: L.show(f"m{i}", t0 + .5, .25)
        if i == 2: rows += a("m2", rect("flag-s2", X + 1, y, W - 2, 84), rect("flag", X + 1, y, 6, 84), text("t1 flagt", X + 26, y + 64, "Stopped: new bank account"))
        else: rows += a(f"m{i}", text("t1 okt", X + 26, y + 64, "Matched" if i == 0 else "Approved by Finance"), rect("ok", X + W - 62, y + 26, 32, 32), tick("tw", X + W - 46, y + 42, .95))
        rows += a(f"n{i}", text("t2", X + 26, y + 34, name), text("t2", X + W - 176, y + 34, amount, "end")) + line("rule", (X, y + 84), (X + W, y + 84))
    rows += press(L, "btn", 3.45, yes, X + W - 158, 207, 142)
    # cash, week by week, against the line you want to keep above
    bars = text("t4", X + 26, 392, "Cash, 90 days")
    for i, v in enumerate((4.2, 3.8, 3.4, 4.0, 4.5, 4.8)):
        L.kf(f"c{i}", (OUT, "transform:none"), (IN, "transform:scaleY(0)"), (4.9 + i * .08, "transform:scaleY(0)", ARRIVE), (5.4 + i * .08, "transform:none"), origin=(0, 440))
        bars += a(f"c{i}", rect("cob", X + 236 + i * 43, 440 - v * 14, 30, v * 14))
    bars += line("under", (X + 224, 440 - 35), (X + 500, 440 - 35)) + line("buffer", (X + 224, 440 - 35), (X + 500, 440 - 35)) + line("rule", (X, 454), (X + W, 454))
    foot = line("rule", (X + 108, 538), (X + 320, 538)) + sign_off(L, (X + 118, 516), (X + W - 60, 507), 6.25, seal())
    L.svg = papers + a("sheet", paper, rows, bars, foot, head) + move_in(L, "who", (X + W - 14, 262), (X + 56, 507), 3.6, 4.25, 5.2, 6.0)
    return L


ALL = [role, eval_, control, proof, ask, finance]
