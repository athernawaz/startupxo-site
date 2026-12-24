from kit import *

P = lambda cl, d, extra="": f'<path class="{cl}" {extra}d="{d}"/>'
G = lambda cl, body: f'<g class="{cl}">{body}</g>'
C = lambda cl, x, y, r: f'<circle class="{cl}" cx="{n(x)}" cy="{n(y)}" r="{n(r)}"/>'
R = lambda cl, x, y, w, h, r=0: f'<rect class="{cl}" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"' + (f' rx="{n(r)}"/>' if r else "/>")
OV = lambda cl, x, y, rx, ry: f'<ellipse class="{cl}" cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}"/>'

LAND = "cubic-bezier(.16,1,.3,1)"      # paper arriving
DROP = "cubic-bezier(.6,0,.9,.5)"      # a press: slow start, hard contact
WAIT = "linear"

# ---- heads: profile facing right, origin just in front of the ear, 44 units tall ----
FACE = ("M-10 33C-9 24 -11 19 -14 14C-20 8 -22 0 -21 -7C-19 -19 -9 -25 2 -24.5C12 -24 17 -18 17.5 -11"
        "C17.7 -8 16.6 -7 17 -5C18.5 -1.500 21.5 2 22 3.800C22.200 5.300 19.500 5.600 18.300 6"
        "C18.300 7.500 19.400 8.200 19 9.300C18.700 10.200 17.800 10.300 17.800 11C17.900 12 18.700 12.600 18.200 14"
        "C17.800 15.500 17.800 17 16.500 18.700C14.500 21 9 21 4.500 19C4 23 5 29 7 33Z")
BROW = "M9 -8C11 -9.500 13 -9.500 15 -8.500"
EAR = "M-2.500 -2C-6 -5 -9 -1 -7 2.500C-6 4.500 -4.500 5.500 -3 5"
JAW = "M4.500 19C1 18 -3 15 -5 11C-6 18 -4 23 5.500 25.500C4.500 23 4.300 21 4.500 19Z"
HAIR = {
    "crop": "M-14 13C-21 7 -23 0 -22 -8C-20 -21 -9 -27 3 -26.500C13 -26 19 -20 18 -13C12 -12 6 -14 2 -17C1 -11 -1 -8 -4 -7C-9 -7 -11 -2 -9 4C-9 8 -11 11 -14 13Z",
    "bun": "M-13 11C-21 7 -23 0 -22 -8C-20 -21 -9 -27 3 -26.500C13 -26 18 -20 17.500 -13C11 -14 5 -13 0 -8C-3 -5 -9 -5 -10 1C-10 5 -11 8 -13 11Z",
    "bob": "M-17 21C-24 14 -25 1 -23 -9C-20 -22 -9 -28 3 -27C13 -26.500 19 -21 18 -13C13 -14 7 -13 4 -9C2 -4 3 6 1 16C-4 21 -11 23 -17 21Z",
    "curl": "M-14 13C-19 13 -23 9 -22 5C-26 2 -27 -4 -24 -8C-27 -13 -24 -19 -19 -20C-18 -26 -11 -29 -6 -27C-2 -31 5 -31 8 -27C14 -28 19 -24 18.500 -19C21 -16 20 -12 17 -11C13 -11 10 -13 9 -16C5 -13 1 -14 0 -17C-1 -12 -4 -10 -7 -11C-7 -7 -10 -4 -12 -4C-9 0 -10 3 -9 5C-9 8 -11 11 -14 13Z",
    "swept": "M-13 12C-21 7 -23 0 -22 -8C-21 -20 -11 -28 2 -29C12 -30 21 -25 19 -14C14 -17 8 -17 2 -16C0 -12 -2 -9 -5 -8C-9 -7 -11 -2 -10 3C-10 7 -11 10 -13 12Z",
}


def head(x, y, k=1, face=1, hair="crop", beard=False, glasses=False, skin="c-s", tone="c-n"):
    f = lambda d: flip(d, x, y, k, face)
    s = P(skin, f(FACE)) + P("c-m", f(JAW), 'opacity=".55" ')
    if hair == "bun":
        s += C(tone, x - face * 21 * k, y - 17 * k, 8.5 * k)
    if beard:
        s += P(tone, f("M-8 2C-7 12 -3 18 4 21C9 23 15 22 17 19C18.200 17 18.200 15 18 13.500C15 12 12 11.500 9.500 12.500C5 13 0 10 -3 4Z"))
    s += P(tone, f(HAIR[hair]))
    if hair != "bob": s += P(skin, f(EAR + "Z")) + P("l-d", f(EAR), 'stroke-width="1.4" ')
    if glasses:
        s += f'<circle class="l-n" cx="{n(x + face * 12 * k)}" cy="{n(y - 1.5 * k)}" r="{n(5 * k)}"/>' + P("l-n", f("M7 -2L-3 -3"))
    s += C("c-n eye", x + face * 12 * k, y - 1.8 * k, 1.7 * k) + P("l-n", f(BROW))
    return s


def standing(x, floor, face=1, step=12, top="c-w", shade="c-l", legs="c-n"):
    """Profile figure, 280 units tall. Returns (legs, torso) as svg; shoulder at (x, floor-205)."""
    f = lambda d: flip(d, x, floor, 1, face)
    shoe = lambda dx: P("c-w", f(f"M{dx-10} -13C{dx-12} -8 {dx-12} -3 {dx-11} 0L{dx+22} 0C{dx+23} -5 {dx+17} -8 {dx+9} -10L{dx+7} -13Z"))
    a, b = -13, step
    back = f(f"M-22 -124C-22 -85 {a-9} -45 {a-10} -11L{a+9} -11C{a+12} -45 6 -80 10 -124Z")
    front = f(f"M-20 -124C-13 -85 {b-14} -45 {b-10} -11L{b+10} -11C{b+10} -45 23 -85 22 -124Z")
    lower = shoe(a) + P(legs, back) + shoe(b) + P("o", front) + P(legs, front)
    torso = f("M-10 -227C-21 -223 -28 -209 -28 -188C-28 -165 -23 -140 -25 -110C-13 -105 11 -105 24 -110"
              "C23 -140 27 -160 26 -184C25 -207 17 -220 7 -226C2 -222 -5 -222 -10 -227Z")
    back_shade = f("M-10 -227C-21 -223 -28 -209 -28 -188C-28 -165 -23 -140 -25 -110C-20 -108 -13 -106.500 -6 -106C-13 -130 -17 -150 -15 -178C-14 -200 -14 -214 -10 -227Z")
    collar = f("M-12 -231C-6 -224 4 -224 9 -230L10 -223C4 -217 -7 -217 -12.500 -223Z")
    return lower, P("o", torso) + P(top, torso) + P(shade, back_shade) + P(shade, collar)


def ground(sc, x, y, w):
    return OV("c-d", x, y, w, 5)


# ===================================================================== 1  THE REVIEWER'S HAND
def reviewer():
    """Three drafts slide out. Two are routine. A person stamps the one that needs a decision."""
    sc = Scene("reviewer", 6.0)
    ob = lambda x, y: (x - .42 * y, 184 + .66 * y)      # desk plane: x stays, depth runs down-left
    def quad(x, y, w, h, dx=0, dy=0):
        return "M" + "L".join(f"{n(a+dx)} {n(b+dy)}" for a, b in (ob(x, y), ob(x + w, y), ob(x + w, y + h), ob(x, y + h))) + "Z"
    def bar(x, y, L, th=6):
        return quad(x, y, L, th)
    SX = 104
    desk = P("c-x", "M0 148L480 148L480 360L0 360Z")
    slips = ""
    W, H = 214, 128
    for i, (x, y) in enumerate([(142, 0), (160, 18), (178, 36)]):
        t = .1 + i * .42
        sc.kf(f"slip{i}", (t, f"transform:translateX({-(W + x - SX + 14)}px)", LAND), (t + .95, "transform:none"))
        body = P("c-d", quad(x, y, W, H, -5, 7)) + P("c-l" if i < 2 else "c-w", quad(x, y, W, H))
        if i == 2:
            body += "".join(P(c, bar(x + 16, y + 18 + j * 19, L)) for j, (L, c) in enumerate(((58, "c-n"), (104, "c-l"), (88, "c-l"))))
            body += P("c-l", quad(x + 16, y + 84, 78, 28)) + P("c-p", bar(x + 24, y + 95, 44))
        slips += G(f"slip{i}", body)
    a, b = ob(SX, -14), ob(SX, 178)
    mouth = f"M{n(a[0])} {n(a[1]-90)}L480 {n(a[1]-90)}L480 360L{n(b[0])} 360L{n(b[0])} {n(b[1])}Z"
    up = 78
    face_ = f"M{n(a[0])} {n(a[1]-up)}L{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}L{n(b[0])} {n(b[1]-up)}Z"
    side = f"M0 {n(b[1]-up)}L{n(b[0])} {n(b[1]-up)}L{n(b[0])} {n(b[1])}L0 {n(b[1])}Z"
    lid = f"M0 {n(a[1]-up)}L{n(a[0])} {n(a[1]-up)}L{n(b[0])} {n(b[1]-up)}L0 {n(b[1]-up)}Z"
    s0, s1 = ob(SX, 6), ob(SX, 158)
    lamp = [ob(SX, v) for v in (14, 32, 50)]
    lamps = ""
    for i, (lx, ly) in enumerate(lamp):
        sc.kf(f"lamp{i}", (.1 + i * .42, "opacity:.25", MECH), (.5 + i * .42, "opacity:1"))
        lamps += G(f"lamp{i}", OV("c-p", lx, ly - 54, 3, 4))
    cabinet = P("c-w", lid) + P("c-m", side) + P("c-l", face_) + P("l-n b8", f"M{n(s0[0])} {n(s0[1]-13)}L{n(s1[0])} {n(s1[1]-13)}") + lamps
    # the mark
    mx, my = ob(178 + 152, 36 + 80)
    hit = 3.3
    sc.kf("mark", (hit, "opacity:0"), (hit + .01, "opacity:1"))
    sc.kf("tick", (hit + .4, "stroke-dashoffset:1", MECH), (hit + .85, "stroke-dashoffset:0"))
    sc.kf("ring", (hit, "transform:scale(.7);opacity:0"), (hit + .01, "transform:scale(.8);opacity:1", LAND), (hit + .8, "transform:scale(1.75);opacity:0"), origin=(mx, my))
    mark = (G("ring", OV("l-a", mx, my, 30, 18)).replace('class="ring"', 'class="ring" opacity="0"') + G("mark", OV("c-a", mx, my, 30, 18)
            + P("l-n b5 draw tick", f"M{n(mx-12)} {n(my+.5)}L{n(mx-3.5)} {n(my+7)}L{n(mx+13)} {n(my-6)}", 'pathLength="1" ')))
    # hand and stamp, written around the stamp's foot at 0,0
    middle = "M34 -104C16 -96 7 -80 10 -62C12 -53 21 -53 24 -60C28 -72 36 -80 48 -84Z"
    ring = "M34 -74C27 -62 27 -50 35 -47C44 -45 51 -54 57 -64L72 -84Z"
    little = "M54 -72C49 -60 51 -49 59 -48C67 -48 73 -58 79 -72L84 -88Z"
    main = ("M116 -141C96 -145 72 -145 54 -136C40 -130 22 -127 7 -118C-5 -110 -11 -96 -14 -80C-16 -70 -11 -63 -5 -64"
            "C1 -65 3 -73 5 -82C8 -92 14 -99 24 -101C33 -103 40 -104 46 -101C40 -91 29 -85 17 -80C8 -76 5 -69 8 -63"
            "C12 -57 21 -60 30 -64C42 -69 54 -70 66 -74C82 -79 98 -86 120 -88Z")
    sleeve = "M126 -160L330 -212L330 -84L134 -74C142 -104 140 -132 126 -160Z"
    fold = "M134 -74C140 -96 141 -112 139 -126C200 -118 270 -122 330 -130L330 -84Z"
    cuff = "M108 -154C121 -130 124 -104 117 -79L137 -74C146 -104 143 -136 128 -161Z"
    tool = (P("c-n", "M-8 -14C-4 -24 -4 -34 -6 -46L8 -46C6 -34 6 -24 10 -14Z") + P("c-n", "M-25 -3C-25 -10 -21 -15 -13 -15L15 -15C23 -15 27 -10 27 -3Z")
            + P("c-a", "M-26 -4C-26 10 28 10 28 -4Z"))
    two = lambda cl, d: P("o", d) + P(cl, d)
    hand = (two("c-s2", little) + two("c-s2", ring) + two("c-s", middle) + tool + OV("c-n", 1, -58, 14, 17) + two("c-s", main)
            + P("l-m", "M46 -101C52 -99 56 -95 58 -90") + P("c-w", "M-12 -72C-13 -66 -9 -63 -5.500 -64.500C-3 -66 -3 -70 -4.500 -73C-7 -76 -11 -76 -12 -72Z", 'opacity=".8" ')
            + two("c-n", sleeve) + P("c-d", fold, 'opacity=".6" ') + two("c-w", cuff))
    ox, oy = mx, my + 5
    Rx, Ry = 46, -58                                   # resting place, clear of the mark
    piv = (ox + 108 + Rx, oy - 106 + Ry)
    tr = lambda x, y: f"transform:translate({n(x)}px,{n(y)}px)"
    sc.kf("reach", (1.35, tr(230, -60), "cubic-bezier(.3,.1,.2,1)"), (2.45, tr(-Rx + 6, -Ry - 40), SOFT), (3.0, tr(-Rx, -Ry - 54), DROP),
          (hit, tr(-Rx, -Ry), WAIT), (hit + .16, tr(-Rx, -Ry), "cubic-bezier(.3,0,.2,1)"), (hit + .55, tr(-Rx + 8, -Ry - 34), SOFT), (4.9, "transform:none"))
    sc.kf("wrist", (1.35, "transform:rotate(12deg)", SOFT), (2.45, "transform:rotate(5deg)", SOFT), (3.0, "transform:rotate(9deg)", DROP), (hit, "transform:rotate(-1.5deg)", WAIT),
          (hit + .16, "transform:rotate(-1.5deg)", SOFT), (hit + .7, "transform:rotate(8deg)", SOFT), (5.1, "transform:none"), origin=piv)
    # its shadow gathers under the stamp as it comes down
    sc.kf("shade", (1.35, "transform:translate(230px,0) scale(1.5);opacity:0", "cubic-bezier(.3,.1,.2,1)"), (2.45, f"transform:translate({-Rx}px,0) scale(1.25);opacity:.3", SOFT),
          (3.0, f"transform:translate({-Rx}px,0) scale(1.4);opacity:.25", DROP), (hit, f"transform:translate({-Rx}px,0) scale(.9);opacity:.7", WAIT), (hit + .16, f"transform:translate({-Rx}px,0) scale(.9);opacity:.7", SOFT),
          (4.9, "transform:none;opacity:.4"), origin=(ox + Rx, oy + 4))
    shade = f'<g class="shade" opacity=".4">{OV("c-d", ox + Rx + 50, oy + 10, 30, 10)}</g>'
    # the sheet gives a little under the press
    sc.kf("give", (hit - .02, "transform:none", "ease-out"), (hit + .06, "transform:translateY(2.5px)", SOFT), (hit + .5, "transform:none"))
    handg = G("reach", G("wrist", f'<g transform="translate({n(ox+Rx)} {n(oy+Ry)}) scale(.92)">{hand}</g>'))
    sc.svg = (f'<defs><clipPath id="sxo-reviewer-mouth"><path d="{mouth}"/></clipPath></defs>'
              + desk + cabinet + f'<g clip-path="url(#sxo-reviewer-mouth)">{G("give", slips + mark)}</g>' + shade + handg)
    return sc


# ===================================================================== 2  THE ARCHITECT
def architect():
    """Data hangs at all angles. A person draws a ruler down through it and every row falls into line behind it."""
    sc = Scene("architect", 6.0)
    fl, x = 326, 408
    L, Rr, T = 42, 330, 34
    rows = [(74, 176), (110, 218), (146, 132), (182, 0), (218, 196), (254, 152), (290, 206)]
    raw = [(18, 9, -11), (-8, 4, 8), (52, -7, 14), None, (30, -10, -9), (64, 6, 12), (2, -8, -7)]
    tones = ["c-w", "c-m", "c-l", "", "c-l", "c-w", "c-m"]
    ry0, ry1 = 52, 184
    ta, tb = 1.9, 3.7
    ruler_y = lambda t: ry0 + (ry1 - ry0) * soft((t - ta) / (tb - ta)) + 5 * sin(pi * max(0, min(1, (t - tb) / .5))) * -1
    def when(y):                                       # the moment the ruler passes a row
        lo, hi = ta, tb
        for _ in range(30):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if ruler_y(m) < y else (lo, m)
        return lo
    panel = P("c-d", f"M{L} {T}L{Rr} {T}L{Rr} {fl}L{L} {fl}Z") + P("c-w", f"M{L-10} {T-10}L{Rr+10} {T-10}L{Rr+10} {fl}L{Rr} {fl}L{Rr} {T}L{L} {T}L{L} {fl}L{L-10} {fl}Z")
    guide = "".join(P("l-p", f"M{L+16} {y+18}L{Rr-16} {y+18}", 'opacity=".55" ') for y, w in rows[:-1])
    bars = ""
    for i, ((y, w), a, c) in enumerate(zip(rows, raw, tones)):
        if a is None: continue
        bx = L + 20
        o = (bx + w / 2, y)
        t0 = .05 + i * .08
        tr = lambda v, k=1: f"transform:translate({n(v[0]*k)}px,{n(v[1]*k)}px) rotate({n(v[2]*k)}deg)"
        go = (when(y) if y < ry1 else tb - .12 + (i - 4) * .11)
        sc.kf(f"bar{i}", (t0, f"transform:translate({n(a[0]-46)}px,{n(a[1]+8)}px) rotate({n(a[2]*1.7)}deg);opacity:0", LAND), (t0 + .7, tr(a) + ";opacity:1", "cubic-bezier(.45,0,.55,1)"),
              (max(t0 + 1.2, go - .1), tr((a[0] + 3, a[1] - 2, a[2] * .82)) + ";opacity:1", LAND), (go + .75, "transform:none;opacity:1"), origin=o)
        cells = "".join(R("c-d", bx + v, y - 10, 2.5, 20) for v in range(24, w - 8, 48))
        bars += G(f"bar{i}", R(c, bx, y - 10, w, 20) + cells)
    hold = (Rr - 8, ry1)
    sc.sampled("ruler", ta - .5, tb + .6, lambda t: f"transform:translateY({ruler_y(t)-ry1:.2f}px)" if t >= ta else f"transform:translateY({ry0-ry1:.2f}px)", None, 26)
    ticks = "".join(f"M{v} {ry1-8}L{v} {ry1-(-1 if k % 5 == 0 else 3)}" for k, v in enumerate(range(L + 24, Rr - 30, 10)))
    ruler = G("ruler", R("c-a", L + 12, ry1 - 8, Rr - L - 8, 16) + P("l-n", ticks, 'stroke-width="1.6" '))
    legs, torso = standing(x, fl, -1, step=14)
    sh = (x - 2, fl - 204)
    lean = lambda t: (0, 0, 2.5 * (1 - soft((t - .8) / 1.0)) - 3.2 * soft((t - ta) / 1.4) + 3.2 * soft((t - tb + .1) / 1.0), (x, fl - 116))
    sc.sampled("upper", .8, 4.8, lambda t: f"transform:rotate({lean(t)[2]:.2f}deg)", (x, fl - 116), 26)
    sc.kf("nod", (.9, "transform:rotate(-2deg)", SOFT), (1.8, "transform:rotate(9deg)", SOFT), (3.6, "transform:rotate(-6deg)", SOFT), (4.8, "transform:none"), origin=(x + 4, fl - 226))
    def wrist(t):
        if t < ta:                                    # reach up to the ruler
            u = soft((t - .9) / (ta - .95)); y = ry0 * u + 214 * (1 - u); return hold[0] + 15 + 34 * (1 - u), y
        return hold[0] + 15, ruler_y(t)
    arm = Arm(sc, "arm", sh, 56, 52, -1, wrist, .9, 4.8, 40, lean, hand=FIST(-1))
    body = G("nod", head(x - 1, fl - 254, 1, -1, "bun")) + torso
    sc.svg = (P("c-x", f"M0 {fl}L480 {fl}L480 360L0 360Z") + panel + guide + bars + ground(sc, x - 2, fl + 2, 44) + legs + ruler
              + G("upper", body + arm.svg()))
    return sc


# ===================================================================== 3  THE KEEPER OF THE KEY
def keeper():
    """The cloud stands open. A person turns their own key, the lock takes a quarter turn and every drawer closes."""
    sc = Scene("keeper", 6.2)
    fl, x = 322, 78
    cx, cy = 236, 196
    tin, turn = 2.2, 2.75                              # key home, key turns
    cloud = ("M206 300C172 300 154 276 156 248C158 222 176 204 200 204C196 154 228 120 270 122C288 78 334 58 376 74C412 88 430 118 428 146"
             "C456 150 472 178 470 212C468 262 450 300 408 300Z")
    # drawers
    drawers, X0 = "", 298
    k = 0
    for r in range(4):
        y = 148 + r * 34
        drawers += R("c-d", X0, y, 124, 27)
        for c in range(2):
            w = 60
            dx = X0 + c * 64
            out = [(0, 13), (15, 5), (6, 17), (18, 9)][r][c]
            t = turn + .32 + k * .06
            if out:
                sc.kf(f"dr{k}", (0, f"transform:translate({n(out*.55)}px,{out}px)"), (t, f"transform:translate({n(out*.55)}px,{out}px)", LAND), (t + .55, "transform:none"))
            drawers += G(f"dr{k}", R("o", dx, y, w, 27) + R("c-p" if (r + c) % 2 else "c-m", dx, y, w, 27) + R("c-w", dx + 9, y + 11, 22, 4.5) + C("c-w", dx + w - 12, y + 13.5, 3.2))
            k += 1
    # lock: ring of twelve, turned by the key
    dots = "".join(C("c-w", cx + 27 * sin(i * pi / 6), cy - 27 * cos(i * pi / 6), 2.9) for i in range(12))
    sc.kf("lock", (turn, "transform:rotate(-90deg)", "cubic-bezier(.5,0,.2,1)"), (turn + .85, "transform:none"), origin=(cx, cy))
    sc.kf("lit", (turn + .1, "opacity:.3", MECH), (turn + .9, "opacity:1"))
    lock = C("c-p", cx, cy, 38) + G("lock", G("lit", dots) + C("c-w", cx, cy, 14) + P("l-p b5", f"M{cx-8} {cy}L{cx+8} {cy}"))
    sc.kf("ring", (turn + .8, "transform:scale(.95);opacity:0"), (turn + .81, "transform:scale(1);opacity:.9", LAND), (turn + 1.6, "transform:scale(1.35);opacity:0"), origin=(cx, cy))
    ring = f'<g class="ring" opacity="0">{C("l-p b3", cx, cy, 38)}</g>'
    sc.kf("cloud", (0, "transform:translateY(-3px)", "cubic-bezier(.45,0,.55,1)"), (.9, "transform:translateY(-9px)", "cubic-bezier(.45,0,.55,1)"), (1.8, "transform:none"))
    # key: bow in the hand, bit into the lock
    slide = lambda t: -44 * (1 - soft((t - 1.2) / (tin - 1.2)))
    wx = 172
    key = (P("c-a", f"M{wx+8} {cy-4}L{cx-4} {cy-4}L{cx-4} {cy+4}L{wx+8} {cy+4}Z") + f'<circle class="l-a b8" cx="{wx}" cy="{cy}" r="13"/>')
    sc.kf("bit", (turn, "transform:scaleY(-1)", "cubic-bezier(.5,0,.2,1)"), (turn + .7, "transform:none"), origin=(cx, cy))
    bit = G("bit", P("c-a", f"M{cx-24} {cy}L{cx-24} {cy+14}L{cx-17} {cy+14}L{cx-17} {cy+9}L{cx-12} {cy+9}L{cx-12} {cy+14}L{cx-5} {cy+14}L{cx-5} {cy}Z"))
    lift = lambda t: 26 * (1 - soft((t - .4) / 1.3))
    sc.sampled("key", .4, tin, lambda t: f"transform:translate({slide(t):.2f}px,{lift(t):.2f}px)", None, 20)
    legs, torso = standing(x, fl, 1, step=18)
    lean = lambda t: (0, 0, -3 * (1 - soft((t - .2) / 1.0)) + 5 * soft((t - 1.2) / 1.0) - 4 * soft((t - 3.7) / 1.3), (x, fl - 116))
    # hand on the bow, arm nearly straight at contact
    sc.sampled("upper", .2, 5.0, lambda t: f"transform:rotate({lean(t)[2]:.2f}deg)", (x, fl - 116), 26)
    sc.kf("nod", (.3, "transform:rotate(-3deg)", SOFT), (1.6, "transform:rotate(7deg)"), (3.4, "transform:rotate(7deg)", SOFT), (4.7, "transform:none"), origin=(x - 2, fl - 226))
    sh = (x + 2, fl - 204)
    dip = lambda t: 5 * sin(pi * max(0, min(1, (t - turn) / .7)))
    arm = Arm(sc, "arm", sh, 57, 54, 1, lambda t: (wx - 14 + slide(t), cy + lift(t) + dip(t)), .2, 5.0, 40, lean, hand=FIST(1))
    body = G("nod", head(x + 1, fl - 254, 1, 1, "crop", beard=True)) + torso
    sc.svg = (P("c-x", f"M0 {fl}L480 {fl}L480 360L0 360Z") + OV("c-d", 312, fl + 6, 150, 6) + ground(sc, x + 3, fl + 2, 44)
              + G("cloud", P("c-w", cloud) + P("c-l", "M206 300C172 300 154 276 156 248C160 270 178 282 206 282L420 282C444 282 462 262 470 222C468 268 446 300 408 300Z") + drawers + ring + lock)
              + legs + G("key", bit + key) + G("upper", body + arm.svg()))
    return sc


# ===================================================================== 4  TWO PEOPLE, ONE BOARD
def workshop():
    """Ideas land all over the board. The two sort them, one rises to the top corner, and a person circles it."""
    sc = Scene("workshop", 6.4)
    fl = 330
    X0, X1, Y0, Y1 = 134, 346, 34, 232
    cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2
    board = (P("l-w b5", f"M{X0+34} {Y1}L{X0+18} {fl}M{X1-34} {Y1}L{X1-18} {fl}") + R("c-w", X0 - 7, Y0 - 7, X1 - X0 + 14, Y1 - Y0 + 14) + R("c-d", X0, Y0, X1 - X0, Y1 - Y0)
             + R("c-p", cx + 1.5, Y0, X1 - cx - 1.5, cy - Y0 - 1.5, 0).replace("/>", ' opacity=".75"/>')
             + P("l-p", f"M{n(cx)} {Y0}L{n(cx)} {Y1}M{X0} {n(cy)}L{X1} {n(cy)}"))
    tiles = ""
    W, H = 40, 28
    for i, (tx, ty, dx, dy, r, c) in enumerate([(272, 164, -18, -30, 13, "c-m"), (308, 200, -66, 6, -11, "c-l"), (176, 76, 34, 34, -14, "c-l"), (174, 164, 26, 40, 10, "c-m"), (208, 200, 44, -66, -8, "c-l")]):
        t = .1 + i * .11
        go = 1.75 + i * .1
        sc.kf(f"tile{i}", (t, f"transform:translate({dx}px,{dy-22}px) rotate({r*2}deg);opacity:0", LAND), (t + .55, f"transform:translate({dx}px,{dy}px) rotate({r}deg);opacity:1", SOFT),
              (go, f"transform:translate({dx}px,{dy}px) rotate({r}deg);opacity:1", SOFT), (go + .7, "transform:none;opacity:1"), origin=(tx, ty))
        tiles += G(f"tile{i}", R(c, tx - W/2, ty - H/2, W, H) + R("c-d", tx - 12, ty - 5, 24, 3.5) + R("c-d", tx - 12, ty + 3, 14, 3.5))
    bx, by = 292, 84
    st = (-96, 82)
    path = lambda t: soft((t - 1.3) / 1.2)
    def besttr(t):
        u = path(t); return st[0] * (1 - u), st[1] * (1 - u) - 22 * sin(pi * u)
    sc.sampled("best", 1.3, 2.5, lambda t: f"transform:translate({besttr(t)[0]:.1f}px,{besttr(t)[1]:.1f}px) rotate({-9*(1-path(t)) + 5*sin(pi*path(t)):.1f}deg) scale({1+.14*sin(pi*path(t)):.3f})", (bx, by), 18)
    sc.kf("bestin", (.55, "opacity:0", MECH), (.95, "opacity:1"))
    best = G("best", G("bestin", R("c-w", bx - W/2, by - H/2, W, H) + R("c-n", bx - 12, by - 5, 24, 3.5) + R("c-n", bx - 12, by + 3, 14, 3.5)))
    # the loop starts and ends at the right, drawn by the marker tip
    rx, ry = 34, 27
    A0, sweep = radians(-20), radians(-380)
    tip = lambda u: (bx + (rx + 3 * u) * cos(A0 + sweep * u), by + (ry + 2.5 * u) * sin(A0 + sweep * u))
    N = 44
    pts = [tip(i / N) for i in range(N + 1)]
    d = f"M{n(pts[0][0])} {n(pts[0][1])}"
    for i in range(N):
        p = [pts[max(0, i-1)], pts[i], pts[i+1], pts[min(N, i+2)]]
        c1 = (p[1][0] + (p[2][0]-p[0][0]) / 6, p[1][1] + (p[2][1]-p[0][1]) / 6)
        c2 = (p[2][0] - (p[3][0]-p[1][0]) / 6, p[2][1] - (p[3][1]-p[1][1]) / 6)
        d += f"C{n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(p[2][0])} {n(p[2][1])}"
    acc = [0]
    for a, b in zip(pts, pts[1:]): acc.append(acc[-1] + hypot(b[0]-a[0], b[1]-a[1]))
    def along(u):
        f = u * N; i = min(N - 1, int(f)); return (acc[i] + (acc[i+1]-acc[i]) * (f - i)) / acc[-1]
    ta, tb = 3.2, 4.3
    ease = bez(.45, .05, .35, 1)
    U = lambda t: ease((t - ta) / (tb - ta))
    sc.sampled("loop", ta, tb, lambda t: f"stroke-dashoffset:{1-along(U(t)):.4f};opacity:{0 if t <= ta else 1}", None, 26)
    loop = P("l-a b5 draw loop", d, 'pathLength="1" ')
    # right colleague draws
    x = 398
    legs, torso = standing(x, fl, -1, step=14, top="c-n", shade="c-d", legs="c-l")
    sh = (x - 3, fl - 204)
    restp, off = (330, 172), (24, 5)
    p0, pe = tip(0), tip(1)
    def wr(t):
        if t < ta:
            u = soft((t - 2.3) / (ta - 2.3)); q = (restp[0] * (1-u) + p0[0] * u, restp[1] * (1-u) + p0[1] * u)
        elif t <= tb: q = tip(U(t))
        else:
            u = soft((t - tb) / .9); q = (pe[0] * (1-u) + (pe[0] + 12) * u, pe[1] * (1-u) + (pe[1] + 74) * u)
        return q[0] + off[0], q[1] + off[1]
    rl = lambda t: (0, 0, -3 * soft((t - 2.3) / .9) + 3 * soft((t - tb) / 1.0), (x, fl - 116))
    sc.sampled("upr", 2.3, 5.4, lambda t: f"transform:rotate({rl(t)[2]:.2f}deg)", (x, fl - 116), 20)
    draw = Arm(sc, "draw", sh, 58, 55, -1, wr, 2.3, 5.4, 50, rl, hand=FIST(-1), sleeve="c-n", skin="c-s2")
    we = wr(6.4)
    sc.sampled("marker", 2.3, 5.4, lambda t: f"transform:translate({wr(t)[0]-we[0]:.1f}px,{wr(t)[1]-we[1]:.1f}px)", None, 50)
    mk = G("marker", P("c-w", f"M{n(we[0]-18)} {n(we[1]-9)}L{n(we[0]+8)} {n(we[1]-6)}L{n(we[0]+7)} {n(we[1]+3)}L{n(we[0]-19)} {n(we[1]-1)}Z")
           + P("l-a b5", f"M{n(we[0]-off[0]+1.5)} {n(we[1]-off[1])}L{n(we[0]-19)} {n(we[1]-4.7)}"))
    sc.kf("nodr", (.3, "transform:rotate(-2deg)", SOFT), (1.5, "transform:rotate(-7deg)", SOFT), (2.6, "transform:rotate(4deg)"), (4.3, "transform:rotate(4deg)", SOFT), (5.2, "transform:none"), origin=(x + 2, fl - 226))
    right = (ground(sc, x, fl + 2, 44) + legs + G("upr", G("nodr", head(x - 1, fl - 254, 1, -1, "bob", skin="c-s2")) + torso)
             + mk + G("upr", draw.svg()))
    # left colleague: a mug in one hand, points the winner upwards with the other
    x2 = 76
    legs2, torso2 = standing(x2, fl, 1, step=12)
    s2 = (x2 + 2, fl - 204)
    g0, g1, g2 = (146, 194), (170, 112), (134, 142)
    def gw(t):
        if t < 1.3:
            u = soft((t - .6) / .65); a, b = (112, 214), g0
        elif t < 2.6:
            u = soft((t - 1.3) / 1.1); a, b = g0, g1
        else:
            u = soft((t - 2.9) / 1.1); a, b = g1, g2
        return a[0] * (1-u) + b[0] * u, a[1] * (1-u) + b[1] * u
    ges = Arm(sc, "ges", (s2[0] + 6, s2[1] + 1), 58, 54, 1, gw, .6, 4.0, 34, None, hand=OPEN(1), sleeve="c-l", seam=False)
    mug = Arm(sc, "mug", s2, 48, 40, 1, lambda t: (x2 + 26, fl - 150), 0, 0, 2, None, hand=FIST(1))
    mx, my = x2 + 45, fl - 153
    cup = P("l-w b3", f"M{mx+10} {my-9}C{mx+20} {my-9} {mx+19} {my+4} {mx+9} {my+4}") + P("o", f"M{mx-10} {my-15}L{mx+11} {my-15}L{mx+9} {my+11}L{mx-8} {my+11}Z") + P("c-w", f"M{mx-10} {my-15}L{mx+11} {my-15}L{mx+9} {my+11}L{mx-8} {my+11}Z")
    sc.kf("nodl", (.8, "transform:rotate(5deg)", SOFT), (2.3, "transform:rotate(-7deg)", SOFT), (3.8, "transform:rotate(-2deg)", SOFT), (4.6, "transform:rotate(4deg)", SOFT), (5.3, "transform:none"), origin=(x2 - 2, fl - 226))
    left = (ground(sc, x2 + 2, fl + 2, 44) + ges.svg() + legs2 + G("nodl", head(x2 + 1, fl - 254, 1, 1, "swept", glasses=True)) + torso2 + cup + mug.svg())
    sc.svg = P("c-x", f"M0 {fl}L480 {fl}L480 360L0 360Z") + board + tiles + best + loop + left + right
    return sc


# ===================================================================== 5  THE STEADY WATCH
def watch():
    """Three lines run across a screen. One drops. The person on watch reaches over, and it runs level again."""
    sc = Scene("watch", 6.2)
    k = 1.2
    fl, seat, x, dk = 338, 246, 112, 226
    fx = lambda d: flip(d, x, seat, k, 1)
    # window with a harbour front, one cloud drifting
    sky = R("c-x", 30, 24, 168, 128)
    roofs = P("c-d", "M30 152L30 118L46 118L46 104L58 92L70 104L70 122L84 122L84 98L108 98L108 116L122 116L122 88L130 88L130 76L134 60L138 76L138 88L146 88L146 122L160 122L160 106L171 96L182 106L182 128L198 128L198 152Z", 'opacity=".55" ')
    sc.kf("drift", (0, "transform:translateX(-26px)", "cubic-bezier(.3,.3,.4,1)"), (5.5, "transform:none"))
    puff = P("c-p", "M150 58C143 58 141 48 149 46C151 36 166 35 169 44C178 42 183 58 173 58Z")
    window = (f'<defs><clipPath id="sxo-watch-win"><path d="M30 24L198 24L198 152L30 152Z"/></clipPath></defs>' + sky + f'<g clip-path="url(#sxo-watch-win)">{G("drift", puff)}{roofs}</g>'
              + P("l-m b3", "M30 24L198 24L198 152L30 152ZM114 24L114 152", 'opacity=".55" '))
    # screen
    sx, sy, sw, sh_ = 244, 54, 206, 142
    screen = (P("c-l", f"M{sx+82} {sy+sh_}L{sx+124} {sy+sh_}L{sx+130} {dk}L{sx+76} {dk}Z") + R("c-w", sx - 7, sy - 7, sw + 14, sh_ + 14) + R("scr", sx, sy, sw, sh_))
    x0, x1 = sx + 40, sx + sw - 16
    ys = [sy + 28, sy + 71, sy + 114]
    touch = 3.1
    lines = ""
    def wave(y, amp):
        s, X, i = f"M{x0} {y}", x0, 0
        step = 25
        while X < x1 - 1:
            s += f"C{n(X+step*.4)} {n(y-amp*(1 if i%2 else -1))} {n(X+step*.6)} {n(y-amp*(1 if i%2 else -1))} {n(min(X+step, x1))} {y}"
            X += step; i += 1
        return s
    dipx = x0 + 74
    mid = (f"M{x0} {ys[1]}C{x0+8} {ys[1]-5} {x0+16} {ys[1]-5} {x0+25} {ys[1]}C{x0+33} {ys[1]+5} {x0+38} {ys[1]+2} {x0+44} {ys[1]}"
           f"C{x0+54} {ys[1]-3} {x0+58} {ys[1]+20} {dipx} {ys[1]+20}C{x0+90} {ys[1]+20} {x0+92} {ys[1]} {x0+104} {ys[1]}C{x0+114} {ys[1]} {x0+118} {ys[1]-4} {x0+128} {ys[1]-4}C{x0+138} {ys[1]-4} {x0+142} {ys[1]} {x1} {ys[1]}")
    slow = "cubic-bezier(.35,.2,.5,1)"
    sc.kf("run0", (.2, "stroke-dashoffset:1", slow), (4.7, "stroke-dashoffset:0"))
    sc.kf("run2", (.35, "stroke-dashoffset:1", slow), (4.9, "stroke-dashoffset:0"))
    sc.kf("run1", (.25, "stroke-dashoffset:1", "cubic-bezier(.4,.2,.7,1)"), (1.75, "stroke-dashoffset:.55"), (touch + .1, "stroke-dashoffset:.53", "cubic-bezier(.3,0,.2,1)"), (4.7, "stroke-dashoffset:0"))
    lines += P("l-m b3 draw run0", wave(ys[0], 6), 'pathLength="1" ') + P("l-w b3 draw run1", mid, 'pathLength="1" ') + P("l-m b3 draw run2", wave(ys[2], 4), 'pathLength="1" ')
    grid = "".join(P("l-d", f"M{x0} {y+22}L{x1} {y+22}") for y in ys[:2])
    # one switch per line; the middle one asks, and the person answers it
    bx = sx + 20
    sc.kf("ask", (1.7, "transform:scale(1);opacity:0"), (1.71, "transform:scale(1);opacity:1", LAND), (2.3, "transform:scale(2);opacity:0"), (2.35, "transform:scale(1);opacity:1", LAND), (2.95, "transform:scale(2);opacity:0"), origin=(bx, ys[1]))
    sc.kf("done", (touch, "transform:scale(.2);opacity:0"), (touch + .01, "transform:scale(.4);opacity:1", "cubic-bezier(.3,1.5,.5,1)"), (touch + .4, "transform:none;opacity:1"), origin=(bx, ys[1]))
    sc.kf("check", (touch + .15, "stroke-dashoffset:1", MECH), (touch + .55, "stroke-dashoffset:0"))
    keys = (C("c-m", bx, ys[0], 6) + C("c-m", bx, ys[2], 6) + C("c-w", bx, ys[1], 6) + f'<g class="ask" opacity="0">{C("l-w", bx, ys[1], 8)}</g>'
            + G("done", C("c-a", bx, ys[1], 11) + P("l-n b3 draw check", f"M{bx-5} {ys[1]}L{bx-1.5} {ys[1]+4}L{bx+5.5} {ys[1]-4}", 'pathLength="1" ')))
    desk = (R("c-w", 178, dk, 292, 10) + P("c-l", f"M222 {dk+10}L232 {dk+10}L232 {fl}L222 {fl}ZM446 {dk+10}L456 {dk+10}L456 {fl}L446 {fl}Z"))
    # chair, legs
    chair = (P("l-l b5", f"M{x-26} {seat+22}L{x-36} {fl}M{x+34} {seat+22}L{x+44} {fl}") + P("c-m", f"M{x-50} {seat-86}C{x-56} {seat-86} {x-58} {seat-80} {x-57} {seat-74}C{x-52} {seat-40} {x-50} {seat} {x-42} {seat+24}L{x+44} {seat+24}L{x+44} {seat+16}L{x-34} {seat+16}C{x-41} {seat-14} {x-42} {seat-50} {x-44} {seat-80}C{x-44} {seat-84} {x-46} {seat-86} {x-50} {seat-86}Z"))
    thigh = fx("M-21 2C-14 12 0 13 10 12L46 8C47 26 48 44 47 64L68 64C71 42 74 14 73 -6C72 -17 66 -21 56 -21L10 -24Z")
    ax = x + 57 * k
    shoe = P("c-w", f"M{ax-12} {fl-17}C{ax-14} {fl-8} {ax-14} {fl-3} {ax-13} {fl}L{ax+27} {fl}C{ax+28} {fl-7} {ax+20} {fl-10} {ax+13} {fl-12}L{ax+11} {fl-17}Z")
    tor = fx("M-10 -113C-22 -109 -29 -94 -29 -74C-29 -50 -23 -28 -22 2C-10 8 10 8 22 2C24 -25 27 -46 26 -70C25 -93 17 -106 7 -112C2 -108 -5 -108 -10 -113Z")
    tshade = fx("M-10 -113C-22 -109 -29 -94 -29 -74C-29 -50 -23 -28 -22 2C-17 4 -11 5.500 -5 6C-11 -20 -17 -44 -15 -68C-14 -88 -14 -100 -10 -113Z")
    collar = fx("M-12 -117C-6 -110 4 -110 9 -116L10 -109C4 -103 -7 -103 -12.500 -109Z")
    sh = (x + 2 * k, seat - 90 * k)
    up = lambda t: soft((t - 2.05) / (touch - 2.05)) - soft((t - touch - .25) / 1.2)
    lean = lambda t: (0, 0, 8 * up(t), (x, seat))
    sc.sampled("upper", 2.05, 4.6, lambda t: f"transform:rotate({lean(t)[2]:.2f}deg)", (x, seat), 28)
    sc.kf("nod", (.2, "transform:rotate(3deg)", SOFT), (1.2, "transform:rotate(-1deg)"), (1.75, "transform:rotate(-1deg)", LAND), (2.1, "transform:rotate(-6deg)", SOFT), (3.1, "transform:rotate(-9deg)", SOFT), (4.6, "transform:none"), origin=(x - 2, seat - 112 * k))
    base = (x + 84, dk - 11)
    goal = (bx - 30, ys[1] + 6)
    def wr(t):
        u = up(t); return base[0] + (goal[0] - base[0]) * u, base[1] + (goal[1] - base[1]) * u - 12 * sin(pi * u)
    near = Arm(sc, "near", sh, 56 * k, 50 * k, 1, wr, 2.05, 4.6, 40, lean, hand=POINT(1), k=k)
    farr = Arm(sc, "far", (sh[0] + 8, sh[1] + 2), 54 * k, 46 * k, 1, lambda t: (x + 74, dk - 9), 2.05, 4.6, 28, lean, hand=FIST(1), k=k, sleeve="c-l", skin="c-s2", seam=False)
    cx_ = 238
    cup = P("l-l b3", f"M{cx_+11} {dk-19}C{cx_+21} {dk-19} {cx_+20} {dk-6} {cx_+10} {dk-6}") + P("c-l", f"M{cx_-11} {dk-24}L{cx_+12} {dk-24}L{cx_+10} {dk}L{cx_-9} {dk}Z")
    body = G("nod", head(x + 2, seat - 140 * k, k, 1, "curl", glasses=True)) + P("o", tor) + P("c-w", tor) + P("c-l", tshade) + P("c-l", collar)
    sc.svg = (P("c-x", f"M0 {fl}L480 {fl}L480 360L0 360Z") + window + screen + grid + lines + keys + chair + shoe + P("o", thigh) + P("c-n", thigh) + G("upper", farr.svg()) + desk + cup
              + G("upper", body + near.svg()))
    return sc


ALL = [reviewer, architect, keeper, workshop, watch]
