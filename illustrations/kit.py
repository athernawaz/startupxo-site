"""Drawing and motion kit for the Startupxo scenes.

Figures are cut from solid shapes. Tapered limbs come in two layers: a gap layer (every limb stroked in
the panel colour) under a fill layer (the same limbs). What stays visible is one thin gap around the whole
arm or hand, like cut paper, so joints never show, whatever the pose.
"""
from math import atan2, acos, asin, cos, sin, hypot, degrees, radians, pi


def n(v):
    s = f"{v:.1f}"
    s = s[:-2] if s.endswith(".0") else s
    return "0" if s == "-0" else s


def limb(p0, r0, p1, r1):
    """Closed path: two circles joined by their outer tangents."""
    (x0, y0), (x1, y1) = p0, p1
    d = hypot(x1 - x0, y1 - y0) or .01
    a = atan2(y1 - y0, x1 - x0)
    b = acos(max(-1, min(1, (r0 - r1) / d)))
    pt = lambda x, y, r, t: f"{n(x + r * cos(t))} {n(y + r * sin(t))}"
    big0 = 1 if (2 * pi - 2 * b) > pi else 0
    big1 = 1 if 2 * b > pi else 0
    return (f"M{pt(x0, y0, r0, a + b)}A{n(r0)} {n(r0)} 0 {big0} 1 {pt(x0, y0, r0, a - b)}"
            f"L{pt(x1, y1, r1, a - b)}A{n(r1)} {n(r1)} 0 {big1} 1 {pt(x1, y1, r1, a + b)}Z")


def chain(*pr):
    """limb through many (x, y, r) points"""
    return "".join(limb(a[:2], a[2], b[:2], b[2]) for a, b in zip(pr, pr[1:]))


def ik(s, t, l1, l2, bend):
    """Elbow and wrist for a shoulder s reaching for t. bend = +1/-1 picks the elbow side."""
    dx, dy = t[0] - s[0], t[1] - s[1]
    d = min(hypot(dx, dy), l1 + l2 - .01)
    a = atan2(dy, dx)
    k = acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))
    a1 = a + bend * k
    e = (s[0] + l1 * cos(a1), s[1] + l1 * sin(a1))
    w = (s[0] + d * cos(a), s[1] + d * sin(a))
    return e, w, a1, atan2(w[1] - e[1], w[0] - e[0])


def bez(x1, y1, x2, y2):
    def f(t):
        if t <= 0: return 0.
        if t >= 1: return 1.
        lo, hi = 0., 1.
        for _ in range(40):
            m = (lo + hi) / 2
            x = 3 * (1 - m) ** 2 * m * x1 + 3 * (1 - m) * m * m * x2 + m ** 3
            lo, hi = (m, hi) if x < t else (lo, m)
        return 3 * (1 - m) ** 2 * m * y1 + 3 * (1 - m) * m * m * y2 + m ** 3
    return f


MECH = "cubic-bezier(.22,1,.36,1)"     # data and agents
SOFT = "cubic-bezier(.45,.05,.2,1)"    # people and amber
mech, soft = bez(.22, 1, .36, 1), bez(.45, .05, .2, 1)


class Scene:
    """One clock per scene: every keyframe set runs the full length T and ends on the resolved pose."""
    def __init__(self, key, T):
        self.key, self.T, self.css, self.seen = key, T, [], {}

    def kf(self, name, *steps, origin=None):
        """steps: (seconds, 'css props', easing to the next step)"""
        body = []
        for i, st in enumerate(steps):
            t, props = st[0], st[1]
            e = st[2] if len(st) > 2 else None
            pc = f"{100 * t / self.T:.2f}".rstrip("0").rstrip(".")
            if i == 0 and t > 0: pc = "0%," + pc
            if i == len(steps) - 1 and t < self.T: pc = pc + "%,100"
            body.append(f"{pc}%{{{props}{';animation-timing-function:' + e if e else ''}}}")
        self._emit(name, body, origin)

    def sampled(self, name, t0, t1, fn, origin=None, N=14):
        """fn(seconds) -> css props, sampled densely and joined linearly"""
        ts = [t0 + (t1 - t0) * i / N for i in range(N + 1)]
        self.kf(name, *[(t, fn(t)) for t in ts], origin=origin)

    def _emit(self, name, body, origin):
        k = f"sxo-{self.key}-{name}"
        o = f"transform-origin:{n(origin[0])}px {n(origin[1])}px;" if origin else ""
        if o: self.css.append(f".sxo-{self.key} .{name}{{{o}}}")
        self.css.append(f".sxo-{self.key}.is-run .{name}{{animation:{k} {self.T}s linear both}}")
        self.css.append(f"@keyframes {k}{{{''.join(body)}}}")


class Arm:
    """Two-bone arm whose hand follows a path. Drawn in the final pose; motion is the difference."""
    def __init__(self, sc, name, shoulder, l1, l2, bend, target, t0=0, t1=0, N=14, body=None,
                 r=(13, 10, 7.5), hand=None, k=1, turn=None, sleeve="c-w", skin="c-s", held="", seam=True):
        """target(t) -> wrist position. body(t) -> (shift x, y, degrees, pivot) of the parent group.
        turn(t) -> extra wrist degrees. held: svg that travels with the hand, drawn under the fingers."""
        self.name = name
        S = shoulder
        def solve(t):
            p = target(t)
            if body:
                dx, dy, deg, c = body(t)
                x, y = p[0] - dx - c[0], p[1] - dy - c[1]
                a = -radians(deg)
                p = (x * cos(a) - y * sin(a) + c[0], x * sin(a) + y * cos(a) + c[1])
            return ik(S, p, l1, l2, bend)
        T = sc.T
        E, W, a1, a2 = solve(T)
        self.E, self.W, self.ang = E, W, degrees(a2)
        wrap = lambda d: (d + 180) % 360 - 180
        if t1 > t0:
            sc.sampled(name + "-u", t0, t1,
                       lambda t: f"transform:rotate({wrap(degrees(solve(t)[2] - a1)):.2f}deg)", S, N)
            sc.sampled(name + "-f", t0, t1,
                       lambda t: f"transform:rotate({wrap(degrees((solve(t)[3] - solve(t)[2]) - (a2 - a1))):.2f}deg)", E, N)
        if turn:
            sc.sampled(name + "-h", t0, t1, lambda t: f"transform:rotate({turn(t) - turn(T):.2f}deg)", W, N)
        up = limb(S, r[0] * k, E, r[1] * k)
        fo = limb(E, r[1] * k, W, r[2] * k)
        # hand: list of chains in wrist space, x along the forearm
        c, s_ = cos(a2), sin(a2)
        place = lambda q: (W[0] + k * (q[0] * c - q[1] * s_), W[1] + k * (q[0] * s_ + q[1] * c), q[2] * k)
        self.place = place
        hs = "".join(chain(*[place(q) for q in ch]) for ch in (hand or []))
        g = lambda cls, body_: f'<g class="{name}-{cls}">{body_}</g>'
        hh = lambda cl, extra="": g("h", extra + f'<path class="{cl}" d="{hs}"/>')
        self.ink = g("u", f'<path class="o" d="{up}"/>' + g("f", hh("o") + f'<path class="o" d="{fo}"/>'))
        # hides the gap over the shoulder, so the sleeve grows out of the jumper
        self.seam = f'<circle class="{sleeve}" cx="{n(S[0])}" cy="{n(S[1])}" r="{n(r[0] * k + 3)}"/>' if seam else ""
        self.fill = g("u", f'<path class="{sleeve}" d="{up}"/>' + g("f", hh(skin, held) + f'<path class="{sleeve}" d="{fo}"/>'))

    def svg(self):
        return self.ink + self.seam + self.fill


# hands in wrist space: x runs along the forearm, y is towards the palm side for bend=+1
FIST = lambda f=1: [[(0, 0, 5.5), (10, 0, 7)], [(10, -1 * f, 7), (15, 2 * f, 5.5)], [(5, -2 * f, 3.6), (13, -6 * f, 3.4)]]
POINT = lambda f=1: [[(0, 0, 5.2), (10, 0, 6.2)], [(10, -2 * f, 3.4), (25, -3 * f, 2.7)], [(10, 2 * f, 4.2), (16, 4 * f, 3.6)], [(4, -3 * f, 3), (11, -8 * f, 2.6)]]
OPEN = lambda f=1: [[(0, 0, 5.2), (10, 0, 6)], [(10, -1 * f, 5), (24, 1 * f, 3.4)], [(4, -3 * f, 3), (12, -9 * f, 2.7)]]


def flip(d, ox, oy, k=1, face=1):
    """Place a path written around 0,0 (absolute commands only)."""
    import re
    out, i = [], 0
    for tok in re.findall(r"[A-Za-z]|-?\d*\.?\d+", d):
        if tok.isalpha():
            out.append(tok); i = 0
        else:
            v = float(tok) * k
            out.append(n(ox + face * v) if i % 2 == 0 else n(oy + v)); i += 1
    s = ""
    for a in out:
        s += a if a.isalpha() else ((" " if s and s[-1].isdigit() else "") + a)
    return s
