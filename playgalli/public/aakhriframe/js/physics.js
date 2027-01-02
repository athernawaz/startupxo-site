// THE BALLS: sliding, rolling, side spin, cushions and pockets. Nothing is drawn here.
// Built on the physics of Three-Cushion Billiards by CTBot000 (MIT, licence in licences/three-cushion-billiards.txt): the cloth, cushion and ball contacts and stepping from contact to contact are theirs.
// Added for this game: six pockets with round jaws, tables of two sizes, many balls, an old table that leans, and worn cloth
export const TABLES = { snooker: { L: 3.0, W: 1.5, R: .0262, mouth: 1.86, side: 1.08 }, pool: { L: 2.5, W: 1.25, R: .0286, mouth: 2.0, side: 1.16 } }
export const MAX = 6.4, MIN = .35, DT = 1 / 240, QUICK = 1 / 120, LONGEST = 24, TIP = .5
const P = { g: 9.81, slide: .19, spin: .022, cushion: .84, cushionRub: .19, rollSlip: .25, ball: .95, ballRub: .06, stop: .006 }, { hypot, min, max, abs, sign, sqrt, PI } = Math, JAW = .022
// lean: how the table slopes, as a push along x and y for a rolling ball. roll: how slow the cloth is
export function table(kind, { roll = .019, lean = [0, 0] } = {}) {
  const { L, W, R, mouth, side } = TABLES[kind], c = mouth * 2 * R / sqrt(2), m = side * 2 * R, M = L / 2, j = JAW
  const pockets = [[-.45 * R, -.45 * R], [L + .45 * R, -.45 * R], [-.45 * R, W + .45 * R], [L + .45 * R, W + .45 * R], [M, -.9 * R], [M, W + .9 * R]].map(([x, y], i) => ({ x, y, r: 1.15 * R, side: i > 3 }))
  const jaws = []; for (const y of [0, W]) { const o = y ? W + j : -j; for (const x of [c, M - m, M + m, L - c]) jaws.push([x, o]) } for (const x of [-j, L + j]) for (const y of [c, W - c]) jaws.push([x, y])
  const walls = [{ x: 1, at: R, n: 1, a: [[c, W - c]] }, { x: 1, at: L - R, n: -1, a: [[c, W - c]] }, { x: 0, at: R, n: 1, a: [[c, M - m], [M + m, L - c]] }, { x: 0, at: W - R, n: -1, a: [[c, M - m], [M + m, L - c]] }]
  return { kind, L, W, R, c, m, jaw: j, pockets, jaws, walls, roll, lean }
}
export const ball = (id, v, x, y) => ({ id, v, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, out: false })
export const copy = (w) => ({ T: w.T, t: w.t, balls: w.balls.map((b) => ({ ...b })) })
export const moving = (b) => !b.out && (b.vx !== 0 || b.vy !== 0)
export const still = (w) => !w.balls.some(moving)
const rolls = (b, R) => { b.wy = b.vx / R; b.wx = -b.vy / R }
const rest = (b) => { b.vx = b.vy = b.wx = b.wy = 0 }
function fade(b, dt, R) { if (!b.wz) return; const d = 5 * P.spin * P.g / (2 * R) * dt; if (abs(b.wz) <= d) b.wz = 0; else b.wz -= sign(b.wz) * d }
// one ball for a moment: it slides until the cloth has made it roll, then it rolls until it stops
function go(b, time, T) {
  const R = T.R; let left = time, n = 0
  while (left > 1e-12 && n++ < 8) {
    const ux = b.vx - R * b.wy, uy = b.vy + R * b.wx, u = hypot(ux, uy)
    if (u > 1e-4) {
      const end = u / (3.5 * P.slide * P.g), dt = min(left, end), nx = ux / u, ny = uy / u, a = P.slide * P.g, al = 5 / (2 * R) * a
      b.x += b.vx * dt - .5 * a * nx * dt * dt; b.y += b.vy * dt - .5 * a * ny * dt * dt; b.vx -= a * nx * dt; b.vy -= a * ny * dt; b.wx -= al * ny * dt; b.wy += al * nx * dt
      fade(b, dt, R); left -= dt; if (dt >= end) rolls(b, R); continue
    }
    const v = hypot(b.vx, b.vy); if (v < P.stop) { rest(b); fade(b, left, R); return }
    const a = T.roll * P.g, end = v / a, dt = min(left, end), nx = b.vx / v, ny = b.vy / v
    b.x += b.vx * dt - .5 * a * nx * dt * dt; b.y += b.vy * dt - .5 * a * ny * dt * dt; if (dt >= end) rest(b); else { b.vx += (T.lean[0] - a * nx) * dt; b.vy += (T.lean[1] - a * ny) * dt; rolls(b, R) }
    fade(b, dt, R); left -= dt
  }
}
// seconds until two round things touch, -1 if they do not
function meet(dx, dy, vx, vy, d, most) { const A = vx * vx + vy * vy; if (A < 1e-12) return -1; const B = 2 * (dx * vx + dy * vy); if (B >= 0) return -1; const C = dx * dx + dy * dy - d * d; if (C <= 0) return 0; const q = B * B - 4 * A * C; if (q < 0) return -1; const t = (-B - sqrt(q)) / (2 * A); return t > most ? -1 : t }
function first(w, most) {
  const { T, balls } = w, R = T.R, D = 2 * R; let t = most, hit = null
  for (const b of balls) { if (!moving(b)) continue
    for (const q of T.walls) { const v = (q.x ? b.vx : b.vy) * q.n; if (v >= 0) continue; const gap = ((q.x ? b.x : b.y) - q.at) * q.n; if (gap < -.6 * R) continue; const s = gap <= 0 ? 0 : -gap / v; if (s >= t) continue; const along = (q.x ? b.y : b.x) + s * (q.x ? b.vy : b.vx); if (q.a.some(([a, e]) => along >= a && along <= e)) { t = s; hit = { b, q } } }
    if (b.x < T.c + R || b.x > T.L - T.c - R || b.y < 2 * R || b.y > T.W - 2 * R) for (const j of T.jaws) { const s = meet(j[0] - b.x, j[1] - b.y, -b.vx, -b.vy, R + T.jaw, t); if (s >= 0 && s < t) { t = s; hit = { b, j } } }
  }
  for (let i = 0; i < balls.length; i++) { const a = balls[i]; if (a.out) continue; const am = moving(a); for (let k = i + 1; k < balls.length; k++) { const b = balls[k]; if (b.out || !am && !moving(b)) continue; const dx = b.x - a.x, dy = b.y - a.y; if (abs(dx) > .2 || abs(dy) > .2) continue; const s = meet(dx, dy, b.vx - a.vx, b.vy - a.vy, D, t); if (s >= 0 && s < t) { t = s; hit = { a, b2: b } } } }
  return hit && { t, ...hit }
}
function bounce(b, nx, ny, R) {
  const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return 0; const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, e = P.cushion - .06 * min(1, abs(vn) / 5), to = -e * vn, jn = to - vn, ut = vt * P.rollSlip - R * b.wz, jt = -sign(ut) * min(P.cushionRub * jn, abs(ut) * 2 / 7), v2 = vt + jt
  b.vx = to * nx + v2 * tx; b.vy = to * ny + v2 * ty; b.wz -= 5 * jt / (2 * R); return -vn
}
function click(a, b, R) {
  let nx = b.x - a.x, ny = b.y - a.y; const d = hypot(nx, ny) || 1e-9; nx /= d; ny /= d; const over = 2 * R - d; if (over > 0) { a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2 }
  const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v >= 0) return 0; const tx = -ny, ty = nx, ut = (a.vx - b.vx) * tx + (a.vy - b.vy) * ty + R * (a.wz + b.wz), jn = -(1 + P.ball) * v / 2, jt = sign(ut) * min(P.ballRub * jn, abs(ut) / 7), dw = 5 * jt / (2 * R)
  a.vx -= jn * nx + jt * tx; a.vy -= jn * ny + jt * ty; b.vx += jn * nx + jt * tx; b.vy += jn * ny + jt * ty; a.wz -= dw; b.wz -= dw; return -v
}
export function step(w, dt, ev) {
  const { T } = w, { R, L, W } = T; let left = dt, n = 0
  while (left > 1e-9 && n++ < 90) {
    const h = first(w, left), t = h ? max(0, h.t) : left
    if (t > 0) { for (const b of w.balls) if (!b.out && (moving(b) || b.wz)) go(b, t, T); w.t += t; left -= t }
    for (let i = 0; i < w.balls.length; i++) { const b = w.balls[i]; if (!moving(b) || b.x > T.c && b.x < L - T.c && b.y > R * .5 && b.y < W - R * .5) continue; let p = T.pockets.findIndex((q) => hypot(q.x - b.x, q.y - b.y) < q.r); if (p < 0 && (b.x < 0 || b.x > L || b.y < 0 || b.y > W)) { let d = 9; T.pockets.forEach((q, j) => { const k = hypot(q.x - b.x, q.y - b.y); if (k < d) { d = k; p = j } }) } if (p >= 0) { const v = hypot(b.vx, b.vy); b.out = true; rest(b); b.wz = 0; ev?.push({ type: 'pot', id: b.id, v: b.v, pocket: p, speed: v, t: w.t, x: b.x, y: b.y }) } }
    if (!h) break
    if (h.q) { if (h.b.out) continue; if (h.q.x) h.b.x = h.q.at; else h.b.y = h.q.at; const s = bounce(h.b, h.q.x ? h.q.n : 0, h.q.x ? 0 : h.q.n, R); if (s > .02) ev?.push({ type: 'rail', id: h.b.id, speed: s, t: w.t }) }
    else if (h.j) { if (h.b.out) continue; const nx = h.b.x - h.j[0], ny = h.b.y - h.j[1], d = hypot(nx, ny) || 1; const s = bounce(h.b, nx / d, ny / d, R); if (s > .02) ev?.push({ type: 'rail', id: h.b.id, jaw: 1, speed: s, t: w.t }) }
    else if (!h.a.out && !h.b2.out) { const at = [h.a.x, h.a.y, h.b2.x, h.b2.y], s = click(h.a, h.b2, R); if (s) ev?.push({ type: 'click', a: h.a.id, b: h.b2.id, speed: s, t: w.t, at }) }
  }
}
// the cue. tip: where it meets the ball, in parts of its radius: x right, y up
export function strike(b, angle, speed, tip, R) { const dx = Math.cos(angle), dy = Math.sin(angle), k = 5 * tip.y * speed / (2 * R); b.vx = dx * speed; b.vy = dy * speed; b.wx = -k * dy; b.wy = k * dx; b.wz = 5 * tip.x * speed / (2 * R) }
export function play(w, s, dt = QUICK, most = LONGEST) { const o = copy(w), ev = []; strike(o.balls[0], s.angle, s.speed, s.tip, o.T.R); o.t = 0; while (o.t < most && !still(o)) step(o, dt, ev); return { w: o, ev } }
// the thin help line: where the white ball goes, where it stands when it touches, and where both go then
export function line(w, s) {
  const o = copy(w), c = o.balls[0], R = o.T.R, path = [[c.x, c.y]], ev = []; strike(c, s.angle, max(s.speed, 2.2), s.tip, R); let n = 0
  while (n++ < 700 && moving(c) && !c.out) { const k = ev.length; step(o, DT, ev); const h = ev.slice(k).find((e) => e.type === 'click' && (e.a === 'c' || e.b === 'c')); if (h) { const me = h.a === 'c', p = me ? h.at : [h.at[2], h.at[3], h.at[0], h.at[1]], d = hypot(p[2] - p[0], p[3] - p[1]), v = hypot(c.vx, c.vy) || 1; path.push([p[0], p[1]]); return { path, hit: me ? h.b : h.a, ghost: [p[0], p[1]], to: [(p[2] - p[0]) / d, (p[3] - p[1]) / d], from: [p[2], p[3]], on: [c.vx / v, c.vy / v] } } if (ev.slice(k).some((e) => e.type === 'rail' && e.id === 'c')) { path.push([c.x, c.y]); if (path.length > 3) break } }
  path.push([c.x, c.y]); return { path, hit: null }
}
export { PI }
