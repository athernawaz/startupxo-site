from kit import *

P = lambda cl, d, extra="": f'<path class="{cl}" {extra}d="{d}"/>'
G = lambda cl, body: f'<g class="{cl}">{body}</g>'

# ---- heads: profile facing right, origin just in front of the ear, 44 units tall ----
FACE = ("M-10 31C-9 24 -11 19 -14 14C-20 8 -22 0 -21 -7C-19 -19 -9 -25 2 -24.5C12 -24 17 -18 17.5 -11"
        "C17.7 -8 16.6 -7 17 -5C18.5 -1.500 21.5 2 22 3.800C22.200 5.300 19.500 5.600 18.300 6"
        "C18.300 7.500 19.400 8.200 19 9.300C18.700 10.200 17.800 10.300 17.800 11C17.900 12 18.700 12.600 18.200 14"
        "C17.800 15.500 17.800 17 16.500 18.700C14.500 21 9 21 4.500 19C4 23 5 27 7 31")
EYE = "M11.500 -3.500L11.500 -0.500"
BROW = "M9 -8.500C11 -9.800 13 -9.800 14.500 -9"
EAR = "M-2.500 -2C-6 -5 -9 -1 -7 2.500C-6 4.500 -4.500 5.500 -3 5"
HAIR = {
    "crop": "M-14 13C-21 7 -23 0 -22 -8C-20 -21 -9 -27 3 -26.500C13 -26 19 -20 18 -13C12 -12 6 -14 2 -17C1 -11 -1 -8 -4 -7C-9 -7 -11 -2 -9 4C-9 8 -11 11 -14 13Z",
    "bun": "M-13 11C-21 7 -23 0 -22 -8C-20 -21 -9 -27 3 -26.500C13 -26 18 -20 17.500 -13C11 -14 5 -13 0 -8C-3 -5 -9 -5 -10 1C-10 5 -11 8 -13 11Z",
    "bob": "M-17 21C-24 14 -25 1 -23 -9C-20 -22 -9 -28 3 -27C13 -26.500 19 -21 18 -13C13 -14 7 -13 4 -9C2 -4 3 6 1 16C-4 21 -11 23 -17 21Z",
    "curl": "M-14 13C-19 13 -23 9 -22 5C-26 2 -27 -4 -24 -8C-27 -13 -24 -19 -19 -20C-18 -26 -11 -29 -6 -27C-2 -31 5 -31 8 -27C14 -28 19 -24 18.500 -19C21 -16 20 -12 17 -11C13 -11 10 -13 9 -16C5 -13 1 -14 0 -17C-1 -12 -4 -10 -7 -11C-7 -7 -10 -4 -12 -4C-9 0 -10 3 -9 5C-9 8 -11 11 -14 13Z",
    "swept": "M-13 12C-21 7 -23 0 -22 -8C-21 -20 -11 -28 2 -29C12 -30 21 -25 19 -14C14 -17 8 -17 2 -16C0 -12 -2 -9 -5 -8C-9 -7 -11 -2 -10 3C-10 7 -11 10 -13 12Z",
}


def head(x, y, k=1, face=1, hair="crop", beard=False, glasses=False):
    f = lambda d: flip(d, x, y, k, face)
    s = P("i", f(FACE))
    if hair == "bun":
        s += f'<circle class="i t" cx="{n(x - face * 21 * k)}" cy="{n(y - 17 * k)}" r="{n(8.5 * k)}"/>'
    s += P("i t", f(HAIR[hair]))
    if hair != "bob": s += P("ink", f(EAR))
    if beard:
        s += P("t0", f("M-4 6C-2 14 1 18 4.500 19C9 21 14.500 21 16.500 18.700C17.800 17 17.800 15.500 18.200 14C14 12 11 13 9 13C5 13 1 11 -4 6Z"))
        s += P("ink", f("M-4 6C-1 11 4 13 9 13L13 12.600"))
    if glasses:
        s += f'<circle class="ink" cx="{n(x + face * 12 * k)}" cy="{n(y - 1.5 * k)}" r="{n(5 * k)}"/>' + P("ink", f("M7 -2L-3 -3"))
    else:
        s += P("ink", f(EYE)) + P("ink", f(BROW))
    return s


def standing(x, floor, face=1, coat=0, step=12):
    """Profile figure, 280 units tall. Returns (legs, torso) as svg; shoulder at (x, floor-205)."""
    f = lambda d: flip(d, x, floor, 1, face)
    shoe = lambda dx: f(f"M{dx-10} -14C{dx-12} -8 {dx-12} -3 {dx-11} 0L{dx+21} 0C{dx+22} -5 {dx+16} -7 {dx+9} -9L{dx+7} -14Z")
    a, b = -13, step
    back = f(f"M-22 -124C-22 -85 {a-7} -45 {a-10} -10L{a+8} -9C{a+11} -45 5 -80 8 -124Z")
    front = f(f"M-17 -124C-12 -85 {b-13} -45 {b-10} -9L{b+9} -9C{b+9} -45 21 -85 21 -124Z")
    legs = P("i", shoe(a)) + P("i", back) + P("i", shoe(b)) + P("i", front)
    hem = -112 + coat
    torso = f(f"M-10 -226C-20 -222 -26 -208 -26 -188C-26 -165 -21 -145 -23 {hem}C-12 {hem+4} 10 {hem+4} 22 {hem}"
              f"C21 -140 25 -160 24 -184C23 -206 16 -219 7 -225C2 -221 -5 -221 -10 -226Z")
    return legs, torso


# ===================================================================== 1  THE REVIEWER'S HAND
def reviewer():
    sc = Scene("reviewer", 6.0)
    # desk plane in oblique projection: x stays, depth runs down-left
    ob = lambda x, y: (x - .42 * y, 214 + .62 * y)
    def quad(x, y, w, h):
        return "M" + "L".join(f"{n(a)} {n(b)}" for a, b in (ob(x, y), ob(x + w, y), ob(x + w, y + h), ob(x, y + h))) + "Z"
    slips, SX = "", 108
    rest = [(150, 6), (163, 20), (176, 34)]
    for i, (x, y) in enumerate(rest):
        cl = f"slip{i}"
        w, h = 176, 92
        lines = ""
        for j, L in enumerate((62, 84, 48)):
            a, b = ob(x + 18, y + 22 + j * 22), ob(x + 18 + L, y + 22 + j * 22)
            lines += P("ink" if j == 0 else "hair", f"M{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}")
        t = .15 + i * .5
        sc.kf(cl, (t, f"transform:translate({-(w + x - SX + 8)}px,0)", MECH), (t + 1.05, "transform:none"))
        slips += G(cl, P("i", quad(x, y, w, h)) + lines)
    # slot: a slim cabinet; slips are clipped at its mouth
    a, b = ob(SX, -8), ob(SX, 146)
    mouth = f"M{n(a[0])} {n(a[1]-30)}L480 {n(a[1]-30)}L480 360L{n(b[0]-0)} 360L{n(b[0])} {n(b[1])}Z"
    top = 52
    face_ = f"M{n(a[0])} {n(a[1]-top)}L{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}L{n(b[0])} {n(b[1]-top)}Z"
    side = f"M{n(b[0]-24)} {n(b[1]-top)}L{n(b[0])} {n(b[1]-top)}L{n(b[0])} {n(b[1])}L{n(b[0]-24)} {n(b[1])}Z"
    lid = f"M{n(a[0]-24)} {n(a[1]-top)}L{n(a[0])} {n(a[1]-top)}L{n(b[0])} {n(b[1]-top)}L{n(b[0]-24)} {n(b[1]-top)}Z"
    s0, s1 = ob(SX, 6), ob(SX, 132)
    slot = P("teal slotline", f"M{n(s0[0])} {n(s0[1]-9)}L{n(s1[0])} {n(s1[1]-9)}")
    cabinet = P("i", lid) + P("i", side) + P("i", face_)
    # the mark left on the top slip
    mx, my = ob(176 + 130, 34 + 56)
    mark = G("mark", f'<ellipse class="amber-f" cx="{n(mx)}" cy="{n(my)}" rx="25" ry="15"/>'
             + P("tick", f"M{n(mx-10)} {n(my+.5)}L{n(mx-3)} {n(my+5.5)}L{n(mx+11)} {n(my-5)}"))
    sc.kf("mark", (3.32, "opacity:0"), (3.33, "opacity:1"))
    # hand + stamp. Written around the stamp's foot at 0,0 (its contact point)
    
    middle = "M34 -104C16 -96 7 -80 10 -62C12 -53 21 -53 24 -60C28 -72 36 -80 48 -84Z"
    ring = "M34 -74C27 -62 27 -50 35 -47C44 -45 51 -54 57 -64L72 -84Z"
    little = "M54 -72C49 -60 51 -49 59 -48C67 -48 73 -58 79 -72L84 -88Z"
    main = ("M116 -141C96 -145 72 -145 54 -136C40 -130 22 -127 7 -118C-5 -110 -11 -96 -14 -80C-16 -70 -11 -63 -5 -64"
            "C1 -65 3 -73 5 -82C8 -92 14 -99 24 -101C33 -103 40 -104 46 -101C40 -91 29 -85 17 -80C8 -76 5 -69 8 -63"
            "C12 -57 21 -60 30 -64C42 -69 54 -70 66 -74C82 -79 98 -86 120 -88Z")
    sleeve = "M126 -156L300 -196L300 -84L134 -78C142 -104 140 -132 126 -156Z"
    cuff = "M110 -152C122 -130 125 -106 118 -81L136 -77C145 -104 142 -134 128 -157Z"
    tool = (P("i", "M-23 0C-23 -7 -20 -13 -13 -14L-6 -16C-3 -24 -4 -34 -5 -44L7 -44C6 -34 5 -24 8 -16L15 -14C22 -13 25 -7 25 0Z")
            + P("amber-f", "M-24 -5C-24 9 26 9 26 -5C20 3 -18 3 -24 -5Z"))
    knob = '<ellipse class="i" cx="1" cy="-58" rx="13" ry="16"/>'
    hand = (P("i", little) + P("i", ring) + P("i", middle) + tool + knob + P("i", main)
            + P("ink", "M46 -101C52 -99 56 -95 58 -90") + P("ink", "M9 -70C11 -73 15 -73 17 -71") + P("ink", "M8 -112C12 -110 14 -107 14 -104")
            + P("i", sleeve) + P("i", cuff))
    ox, oy = mx, my + 9
    # travel: glide in, settle, press, lift and rest to the right
    R = (57, -40)  # resting offset from the mark
    piv = (ox + 118 + R[0], oy - 115 + R[1])
    sc.kf("reach", (1.5, "transform:translate(215px,-34px)", "cubic-bezier(.3,.1,.2,1)"),
          (2.75, f"transform:translate({-R[0]}px,{-R[1]-34}px)", "cubic-bezier(.5,0,.6,1)"),
          (3.2, f"transform:translate({-R[0]}px,{-R[1]}px)"),
          (3.55, f"transform:translate({-R[0]}px,{-R[1]}px)", SOFT), (4.7, "transform:none"))
    sc.kf("wrist", (1.5, "transform:rotate(9deg)", SOFT), (2.75, "transform:rotate(7deg)", "cubic-bezier(.5,0,.6,1)"),
          (3.2, "transform:rotate(0)"), (3.55, "transform:rotate(0)", SOFT), (4.25, "transform:rotate(5.5deg)", SOFT), (5.0, "transform:none"), origin=piv)
    handg = G("reach", G("wrist", f'<g transform="translate({n(ox+R[0])} {n(oy+R[1])})">{hand}</g>'))
    sc.svg = (f'<defs><clipPath id="sxo-reviewer-mouth"><path d="{mouth}"/></clipPath></defs>'
              + cabinet + f'<g clip-path="url(#sxo-reviewer-mouth)">{slips}{mark}</g>' + slot + handg)
    return sc


# ===================================================================== 2  THE ARCHITECT
def architect():
    sc = Scene("architect", 6.0)
    fl, x = 326, 404
    L, R, T = 150, 338, 34
    frame = (P("hair", "M20 326L460 326")
             + P("i", f"M{L-12} {fl}L{L-12} {T}L{R+12} {T}L{R+12} {fl}L{R} {fl}L{R} {T+12}L{L} {T+12}L{L} {fl}Z")
             + P("hair", "".join(f"M{L+4} {y}L{L+11} {y}" for y in range(64, 320, 18))
                 + f"M{L-12} 20L{R+12} 20M{L-12} 15L{L-12} 25M{R+12} 15L{R+12} 25"))
    ry = 164
    bars = ""
    rows = [(72, 118), (118, 142), (210, 96), (256, 134), (302, 112)]
    # where each raw bar starts and hovers before it is levelled: dx, dy, tilt
    raw = [(-150, 14, -17), (-138, -4, 13), (-128, -22, -11), (-150, 6, 19), (-126, -14, -14)]
    mid = [(4, 7, -9), (10, -6, 8), (2, 8, -7), (12, -7, 10), (6, 5, -8)]
    lv = 3.05
    for i, ((y, w), a, m) in enumerate(zip(rows, raw, mid)):
        bx = L + 22
        c = (bx + w / 2, y)
        t = .1 + i * .16
        tr = lambda v: f"transform:translate({v[0]}px,{v[1]}px) rotate({v[2]}deg)"
        sc.kf(f"bar{i}", (t, tr(a) + ";opacity:0", MECH), (t + .35, tr([a[0]*.62+m[0]*.38, a[1]*.7+m[1]*.3, a[2]*.8+m[2]*.2]) + ";opacity:1", MECH),
              (t + 1.7, tr(m) + ";opacity:1"), (lv + i * .07, tr(m) + ";opacity:1", MECH), (lv + i * .07 + .95, "transform:none;opacity:1"), origin=c)
        sc.kf(f"clean{i}", (lv + i * .07 + .1, "opacity:0", MECH), (lv + i * .07 + .8, "opacity:1"))
        d = f"M{bx} {y-7.5}L{bx+w} {y-7.5}L{bx+w} {y+7.5}L{bx} {y+7.5}Z"
        bars += G(f"bar{i}", P("i", d) + G(f"clean{i}", P("teal-s", d)))
    # ruler, held at its right end
    hold = (R - 14, ry)
    ang = lambda t: -8.5 * (1 - soft((t - 2.35) / 1.15)) + (1.0 * sin(pi * max(0, min(1, (t - 3.5) / .7))) * -.6)
    lift = lambda t: -24 * (1 - soft((t - 2.2) / 1.25))
    sc.sampled("ruler", 2.2, 4.2, lambda t: f"transform:translate(0,{lift(t):.2f}px) rotate({ang(t):.2f}deg)", hold, 16)
    ticks = "".join(f"M{v} {ry-6}L{v} {ry-(0 if k % 3 == 0 else 2.5)}" for k, v in enumerate(range(L + 20, R - 24, 11)))
    ruler = G("ruler", P("amber-f", f"M{L+6} {ry-6}L{R-2} {ry-6}L{R-2} {ry+6}L{L+6} {ry+6}Z") + P("tickmark", ticks))
    # figure
    legs, torso = standing(x, fl, -1, coat=6)
    sh = (x + 0, fl - 206)
    lean = lambda t: (0, 0, 2.2 * (1 - soft((t - 2.1) / 1.4)), (x, fl - 120))
    sc.sampled("upper", 2.1, 3.5, lambda t: f"transform:rotate({lean(t)[2]:.2f}deg)", (x, fl - 120), 10)
    sc.kf("nod", (2.0, "transform:rotate(3deg)", SOFT), (3.3, "transform:rotate(-3deg)", SOFT), (4.4, "transform:none"), origin=(x + 4, fl - 226))
    wrist = lambda t: (hold[0] + 13, hold[1] + lift(t) + 1)
    arm = Arm(sc, "arm", sh, 53, 49, -1, wrist, 2.1, 4.2, 16, lean, hand=FIST(-1))
    fx = lambda d: flip(d, x, fl, 1, -1)
    body = G("nod", head(x - 1, fl - 254, 1, -1, "bun")) + P("i", torso) + P("ink", fx("M-9 -226C-4 -219 3 -219 8 -225"))
    seam = f'<circle class="p" cx="{sh[0]+4}" cy="{sh[1]+3}" r="13"/>'
    sc.svg = frame + bars + legs + ruler + G("upper", body + arm.ink + seam + arm.fill)
    return sc


# ===================================================================== 3  THE KEEPER OF THE KEY
def keeper():
    sc = Scene("keeper", 6.2)
    fl, x = 306, 92
    base = P("ink", f"M18 {fl}L462 {fl}")
    # pin
    px = 152
    down = lambda t: -38 * (1 - soft((t - 1.25) / 1.0))
    sc.sampled("pin", 1.25, 2.25, lambda t: f"transform:translate(0,{down(t):.2f}px)", None, 14)
    pin = G("pin", P("amber-f", f"M{px-5} 150L{px-5} 316L{px} 338L{px+5} 316L{px+5} 150Z") + P("amber-f", f"M{px-17} {fl-1}L{px-11} {fl-10}L{px+11} {fl-10}L{px+17} {fl-1}Z")
            + f'<circle class="amber-ring" cx="{px}" cy="140" r="13"/>')
    # load line, pillars, cloud
    sc.kf("load", (2.15, "stroke-dashoffset:1;opacity:0"), (2.16, "stroke-dashoffset:1;opacity:1", MECH), (3.0, "stroke-dashoffset:0;opacity:1"))
    load = P("teal draw load", f"M{px+10} {fl+13}L410 {fl+13}", 'pathLength="1" ')
    pil = ""
    top = 196
    for i, cx in enumerate((276, 337, 398)):
        t = 2.45 + i * .14
        sc.kf(f"pil{i}", (t, f"transform:translateY({fl-top+6}px)", MECH), (t + 1.0, "transform:none"))
        pil += G(f"pil{i}", P("teal-f", f"M{cx-8} {top}L{cx+8} {top}L{cx+8} {fl}L{cx-8} {fl}Z"))
    sc.kf("cloud", (0, "transform:translateY(-34px)", "cubic-bezier(.45,0,.55,1)"), (1.1, "transform:translateY(-40px)", "cubic-bezier(.45,0,.55,1)"),
          (2.2, "transform:translateY(-34px)", "cubic-bezier(.45,0,.55,1)"), (2.9, "transform:translateY(-37px)", "cubic-bezier(.5,0,.3,1)"),
          (3.75, "transform:translateY(2px)", SOFT), (4.3, "transform:none"))
    cl = "M262 196C238 196 224 180 226 162C228 145 241 135 257 136C258 108 279 88 306 88C327 88 343 99 351 116C358 111 366 109 374 110C393 112 406 126 407 143C426 145 438 156 437 171C436 187 424 196 407 196Z"
    dots = "".join(f'<circle class="teal-f" cx="{n(330 + 27*sin(i*pi/6))}" cy="{n(150 - 27*cos(i*pi/6))}" r="2.6"/>' for i in range(12))
    cloud = G("cloud", P("i", cl) + dots)
    # figure: settles from a slight lean into poise, both hands on the pin
    legs, torso = standing(x, fl, 1, coat=0, step=20)
    lean = lambda t: (-5 * (1 - soft((t - .2) / 1.0)), 0, -3 * (1 - soft((t - .2) / 1.1)) + 4 * soft((t - 1.2) / 1.0) - 4 * soft((t - 2.4) / 1.2), (x, fl - 118))
    sc.sampled("upper", .2, 3.6, lambda t: f"transform:translateX({lean(t)[0]:.2f}px) rotate({lean(t)[2]:.2f}deg)", (x, fl - 118), 20)
    sc.sampled("legs", .2, 1.2, lambda t: f"transform:translateX({lean(t)[0]:.2f}px)", None, 6)
    sc.kf("nod", (1.2, "transform:rotate(0)", SOFT), (2.2, "transform:rotate(7deg)"), (2.7, "transform:rotate(7deg)", SOFT), (3.9, "transform:rotate(-4deg)", SOFT), (4.7, "transform:none"), origin=(x - 2, fl - 226))
    sh = (x + 1, fl - 205)
    w1 = lambda t: (px - 9, 187 + down(t))
    w2 = lambda t: (px - 10, 170 + down(t))
    near = Arm(sc, "near", sh, 53, 49, 1, w1, .2, 3.6, 22, lean, hand=FIST(1))
    farr = Arm(sc, "far", (sh[0] + 4, sh[1] + 3), 53, 47, 1, w2, .2, 3.6, 22, lean, hand=FIST(1))
    fx = lambda d: flip(d, x, fl, 1, 1)
    seam = f'<circle class="p" cx="{sh[0]-3}" cy="{sh[1]+3}" r="13"/>'
    body = G("nod", head(x + 1, fl - 254, 1, 1, "crop", beard=True)) + P("i", torso) + P("ink", fx("M-9 -226C-4 -219 3 -219 8 -225") )
    sc.svg = (f'<defs><clipPath id="sxo-keeper-ground"><path d="M0 0L480 0L480 {fl}L0 {fl}Z"/></clipPath></defs><g clip-path="url(#sxo-keeper-ground)">{pil}</g>' + load + cloud + G("legs", legs) + G("upper", farr.svg()) + pin + base
              + G("upper", body + near.ink + seam + near.fill))
    return sc


# ===================================================================== 4  TWO PEOPLE, ONE BOARD
def workshop():
    sc = Scene("workshop", 6.4)
    fl = 330
    X0, X1, Y0, Y1 = 142, 338, 44, 226
    cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2
    board = (P("hair", f"M20 {fl}L460 {fl}") + P("ink", f"M{X0+30} {Y1}L{X0+16} {fl}M{X1-30} {Y1}L{X1-16} {fl}")
             + P("i", f"M{X0} {Y0}L{X1} {Y0}L{X1} {Y1}L{X0} {Y1}Z")
             + P("hair", f"M{n(cx)} {Y0+12}L{n(cx)} {Y1-12}M{X0+12} {n(cy)}L{X1-12} {n(cy)}"))
    tiles = ""
    W, H = 34, 24
    # others: settle in lower-value quadrants
    for i, (tx, ty, dx, dy, r) in enumerate([(272, 166, 14, -12, 12), (300, 198, -20, 10, -10), (186, 78, 16, 16, -14), (190, 196, 26, -8, 9)]):
        t = .15 + i * .13
        sc.kf(f"tile{i}", (t, f"transform:translate({dx}px,{dy+10}px) rotate({r}deg);opacity:0", MECH), (t + .5, f"transform:translate({dx}px,{dy}px) rotate({r}deg);opacity:1", MECH),
              (2.4 + i * .06, f"transform:translate({dx}px,{dy}px) rotate({r}deg);opacity:1", MECH), (3.1 + i * .06, "transform:none;opacity:1"), origin=(tx, ty))
        tiles += G(f"tile{i}", P("i", f"M{tx-W/2} {ty-H/2}L{tx+W/2} {ty-H/2}L{tx+W/2} {ty+H/2}L{tx-W/2} {ty+H/2}Z"))
    bx, by = 288, 88
    st = (-104, 74)
    path = lambda t: soft((t - 1.35) / 1.15)
    def besttr(t):
        u = path(t)
        # an easy arc up and over
        return st[0] * (1 - u) + 0 * u, st[1] * (1 - u) - 14 * sin(pi * u)
    sc.sampled("best", 1.35, 2.5, lambda t: f"transform:translate({besttr(t)[0]:.1f}px,{besttr(t)[1]:.1f}px) rotate({-7*(1-path(t)):.1f}deg)", (bx, by), 14)
    sc.kf("bestin", (.3, "opacity:0", MECH), (.8, "opacity:1"))
    best = G("best", G("bestin", P("i", f"M{bx-W/2} {by-H/2}L{bx+W/2} {by-H/2}L{bx+W/2} {by+H/2}L{bx-W/2} {by+H/2}Z")
             + P("ink", f"M{bx-9} {by-3}L{bx+9} {by-3}M{bx-9} {by+4}L{bx+3} {by+4}")))
    # amber loop: starts and ends at the right, drawn by the marker tip
    rx, ry = 31, 24
    A0, sweep = radians(-20), radians(-372)
    tip = lambda u: (bx + (rx + 2.5 * u) * cos(A0 + sweep * u), by + (ry + 2 * u) * sin(A0 + sweep * u))
    N = 44
    pts = [tip(i / N) for i in range(N + 1)]
    d = f"M{n(pts[0][0])} {n(pts[0][1])}"
    for i in range(N):
        p = [pts[max(0, i-1)], pts[i], pts[i+1], pts[min(N, i+2)]]
        c1 = (p[1][0] + (p[2][0]-p[0][0]) / 6, p[1][1] + (p[2][1]-p[0][1]) / 6)
        c2 = (p[2][0] - (p[3][0]-p[1][0]) / 6, p[2][1] - (p[3][1]-p[1][1]) / 6)
        d += f"C{n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(p[2][0])} {n(p[2][1])}"
    import itertools
    acc = [0]
    for a, b in zip(pts, pts[1:]): acc.append(acc[-1] + hypot(b[0]-a[0], b[1]-a[1]))
    def along(u):
        f = u * N; i = min(N - 1, int(f)); return (acc[i] + (acc[i+1]-acc[i]) * (f - i)) / acc[-1]
    ta, tb = 3.2, 4.45
    ease = bez(.4, .1, .4, 1)
    U = lambda t: ease((t - ta) / (tb - ta))
    sc.sampled("loop", ta, tb, lambda t: f"stroke-dashoffset:{1-along(U(t)):.4f};opacity:{0 if t <= ta else 1}", None, 24)
    loop = P("amber-l draw loop", d, 'pathLength="1" ')
    # right colleague draws
    x = 392
    legs, torso = standing(x, fl, -1, coat=0, step=14)
    sh = (x - 2, fl - 205)
    restp = (330, 158)
    # marker tip sits 20 beyond the wrist along the forearm-ish direction (kept level)
    off = (23, 5)
    p0, pe = tip(0), tip(1)
    def wr(t):
        if t < ta:
            u = soft((t - 2.35) / (ta - 2.35)); q = (restp[0] * (1-u) + p0[0] * u, restp[1] * (1-u) + p0[1] * u)
        elif t <= tb: q = tip(U(t))
        else:
            u = soft((t - tb) / .8); q = (pe[0] * (1-u) + (pe[0] + 8) * u, pe[1] * (1-u) + (pe[1] + 62) * u)
        return q[0] + off[0], q[1] + off[1]
    rl = lambda t: (0, 0, 0, (x, fl - 118))
    draw = Arm(sc, "draw", sh, 55, 52, -1, wr, 2.35, 5.25, 46, None, hand=FIST(-1))
    # marker: carried by the wrist position, always level
    we = wr(6.4)
    sc.sampled("marker", 2.35, 5.25, lambda t: f"transform:translate({wr(t)[0]-we[0]:.1f}px,{wr(t)[1]-we[1]:.1f}px)", None, 46)
    mk = G("marker", P("i", f"M{n(we[0]-19)} {n(we[1]-7.6)}L{n(we[0]+5)} {n(we[1]-5)}L{n(we[0]+4)} {n(we[1]+2)}L{n(we[0]-20)} {n(we[1]-1.6)}Z")
           + P("amber-l", f"M{n(we[0]-off[0]+1.5)} {n(we[1]-off[1])}L{n(we[0]-20)} {n(we[1]-4.7)}"))
    sc.kf("nodr", (2.2, "transform:rotate(0)", SOFT), (3.1, "transform:rotate(-3deg)"), (4.4, "transform:rotate(-3deg)", SOFT), (5.2, "transform:none"), origin=(x + 2, fl - 226))
    fr = lambda d_: flip(d_, x, fl, 1, -1)
    seam = f'<circle class="p" cx="{sh[0]+4}" cy="{sh[1]+3}" r="13"/>'
    right = (legs + G("nodr", head(x - 1, fl - 254, 1, -1, "bob")) + P("i", torso) + P("ink", fr("M-9 -226C-4 -219 3 -219 8 -225"))
             + mk + draw.ink + seam + draw.fill)
    # left colleague: mug in one hand, gestures with the other
    x2 = 86
    legs2, torso2 = standing(x2, fl, 1, coat=0, step=10)
    s2 = (x2 + 2, fl - 205)
    g0, g1, g2 = (150, 196), (170, 116), (160, 146)
    def gw(t):
        if t < 1.35:
            u = soft((t - .7) / .65); a, b = (128, 206), g0
        elif t < 2.6:
            u = soft((t - 1.35) / 1.05); a, b = g0, g1
        else:
            u = soft((t - 2.9) / 1.0); a, b = g1, g2
        return a[0] * (1-u) + b[0] * u, a[1] * (1-u) + b[1] * u
    ges = Arm(sc, "ges", (s2[0] + 8, s2[1] + 1), 54, 50, 1, gw, .7, 3.9, 30, None, hand=OPEN(1))
    mug = Arm(sc, "mug", s2, 48, 40, 1, lambda t: (x2 + 26, fl - 150), 0, 0, 2, None, hand=FIST(1))
    mx, my = x2 + 45, fl - 153
    cup = P("i", f"M{mx-9} {my-14}L{mx+11} {my-14}L{mx+9} {my+10}L{mx-7} {my+10}Z") + P("ink", f"M{mx+11} {my-9}C{mx+20} {my-9} {mx+19} {my+4} {mx+10} {my+4}")
    sc.kf("nodl", (1.2, "transform:rotate(4deg)", SOFT), (2.4, "transform:rotate(-3deg)", SOFT), (3.6, "transform:none"), origin=(x2 - 2, fl - 226))
    fl2 = lambda d_: flip(d_, x2, fl, 1, 1)
    seam2 = f'<circle class="p" cx="{s2[0]-4}" cy="{s2[1]+3}" r="13"/>'
    left = (ges.svg() + legs2 + G("nodl", head(x2 + 1, fl - 254, 1, 1, "swept", glasses=True)) + P("i", torso2)
            + P("ink", fl2("M-9 -226C-4 -219 3 -219 8 -225")) + cup + mug.ink + seam2 + mug.fill)
    sc.svg = board + tiles + best + loop + left + right
    return sc


# ===================================================================== 5  THE STEADY WATCH
def watch():
    sc = Scene("watch", 6.2)
    k = 1.2
    fl, seat, x = 344, 250, 104
    dk = 214            # desk top
    fx = lambda d: flip(d, x, seat, k, 1)
    # dial
    cx, cy, r = 350, 118, 66
    ticks = "".join(f"M{n(cx+(r-15)*sin(i*pi/4))} {n(cy-(r-15)*cos(i*pi/4))}L{n(cx+(r-22)*sin(i*pi/4))} {n(cy-(r-22)*cos(i*pi/4))}" for i in range(8))
    circ = f"M{cx} {cy-r}A{r} {r} 0 0 1 {cx} {cy+r}A{r} {r} 0 0 1 {cx} {cy-r}"
    sc.kf("arc", (.4, "stroke-dashoffset:1;opacity:0"), (.41, "stroke-dashoffset:1;opacity:1", "cubic-bezier(.45,.1,.3,1)"), (3.0, "stroke-dashoffset:0;opacity:1"))
    sc.kf("orbit", (2.7, "transform:rotate(-360deg)", "cubic-bezier(.5,.05,.25,1)"), (5.0, "transform:none"), origin=(cx, cy))
    sc.kf("dot", (2.35, "transform:scale(0)", SOFT), (2.75, "transform:none"), origin=(cx, cy - r))
    dial = (P("i", f"M{cx-20} {dk}L{cx-11} {cy+r}L{cx+11} {cy+r}L{cx+20} {dk}Z") + P("ink", ticks) + P("hair", circ) + P("teal draw arc", circ, 'pathLength="1" ')
            + G("orbit", f'<circle class="amber-f dot" cx="{cx}" cy="{cy-r}" r="9.5"/>'))
    desk = (P("i", f"M172 {dk}L456 {dk}L456 {dk+9}L172 {dk+9}Z") + P("ink", f"M438 {dk+9}L438 {fl}M240 {dk+9}L240 {fl}") + P("hair", f"M20 {fl}L462 {fl}"))
    # chair
    chair = (P("ink", f"M{x-46} {seat-78}C{x-42} {seat-40} {x-42} {seat} {x-34} {seat+20}L{x+40} {seat+20}M{x-26} {seat+20}L{x-34} {fl}M{x+32} {seat+20}L{x+40} {fl}"))
    thigh = fx("M-19 4C-12 12 0 13 10 12L46 7C48 26 50 44 50 66L70 66C71 42 73 14 72 -6C71 -16 66 -20 56 -20L10 -22Z")
    sx, sy = x + 60 * k, fl
    shoe = P("i", f"M{sx-11} {sy-15}C{sx-13} {sy-7} {sx-13} {sy-3} {sx-12} {sy}L{sx+25} {sy}C{sx+26} {sy-6} {sx+19} {sy-8} {sx+11} {sy-11}L{sx+9} {sy-17}Z")
    torso = fx("M-10 -112C-21 -108 -27 -94 -27 -74C-27 -50 -21 -28 -20 2C-10 8 8 8 20 2C22 -25 25 -46 24 -70C23 -92 16 -105 7 -111C2 -107 -5 -107 -10 -112Z")
    sh = (x + 1 * k, seat - 91 * k)
    settle = lambda t: (0, 0, 2.4 * (1 - soft((t - 2.6) / 1.5)), (x, seat))
    sc.sampled("upper", 2.6, 4.1, lambda t: f"transform:rotate({settle(t)[2]:.2f}deg)", (x, seat), 12)
    sc.kf("nod", (.2, "transform:rotate(3deg)", SOFT), (1.6, "transform:rotate(-1deg)"), (2.7, "transform:rotate(-1deg)", SOFT), (3.3, "transform:rotate(8deg)", SOFT), (4.3, "transform:none"), origin=(x - 2, seat - 112 * k))
    near = Arm(sc, "near", sh, 54 * k, 48 * k, 1, lambda t: (x + 76, dk - 10), 2.6, 4.1, 12, settle, hand=[[(0, 0, 5.4), (12, 1, 6)], [(12, 0, 5.2), (25, 3, 3.4)]], k=k)
    farr = Arm(sc, "far", (sh[0] + 10, sh[1]), 54 * k, 46 * k, 1, lambda t: (x + 100, dk - 15), 2.6, 4.1, 12, settle, hand=FIST(1), k=k)
    cupx = 230
    cup = P("i", f"M{cupx-10} {dk-25}L{cupx+13} {dk-25}L{cupx+11} {dk-1}L{cupx-8} {dk-1}Z") + P("ink", f"M{cupx+13} {dk-20}C{cupx+23} {dk-20} {cupx+22} {dk-6} {cupx+12} {dk-6}")
    seam = f'<circle class="p" cx="{n(sh[0]-4)}" cy="{n(sh[1]+4)}" r="15"/>'
    body = G("nod", head(x + 2, seat - 140 * k, k, 1, "curl", glasses=True)) + P("i", torso) + P("ink", fx("M-9 -112C-4 -105 3 -105 8 -111"))
    sc.svg = (dial + chair + shoe + P("i", thigh) + G("upper", farr.svg()) + desk + cup
              + G("upper", body + near.ink + seam + near.fill))
    return sc


ALL = [reviewer, architect, keeper, workshop, watch]
