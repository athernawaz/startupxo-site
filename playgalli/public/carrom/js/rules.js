// THE RULES OF CARROM, WITHOUT ANY DRAWING. Centimetres and seconds. x goes to the right, y towards the first player.
// Started from Carrimboard by Bibhuti Poudyal (MIT, licences/carrimboard.txt): the gatti that swap their speed along the line between them (checkCollission), the edges (checkBoundary) and the holes (checkInHoles).
// New here: weights, real sizes, friction like on powder, fouls, the cover of the rani, what goes back, points, and family members who think before they play
export const H = 37, RC = 1.65, RS = 2.1, RP = 2.55, BASE = H - 11.74, END = 21.9, VMAX = 430, DT = 1 / 400
export const HOLES = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * (H - RP), b * (H - RP)])
export const WORTH = { w: 20, b: 10, q: 50 }
const SLOW = 95, DRAG = .22, BOUNCE = .93, RAIL = .74, { hypot, abs, min, max, sin, cos, atan2, PI, sqrt } = Math
const gatti = (t, x, y) => ({ t, x, y, vx: 0, vy: 0, r: t === 's' ? RS : RC, m: t === 's' ? 2.8 : 1 })

export class Table {
  constructor() { this.g = []; this.s = gatti('s', 0, BASE); this.s.off = true; this.ev = []; this.t = 0; this.say = true }
  // rani in the middle, six around her, twelve around them: nine white, nine black
  deal() { this.g = [gatti('q', 0, 0)]; const d = RC * 2 + .03; for (let i = 0; i < 6; i++) { const a = PI / 2 + i * PI / 3, b = a + PI / 6; this.g.push(gatti(i % 2 ? 'b' : 'w', cos(a) * d, sin(a) * d), gatti('w', cos(a) * d * 2, sin(a) * d * 2), gatti('b', cos(b) * d * 1.7321, sin(b) * d * 1.7321)) } this.s.off = true; return this }
  copy() { const n = new Table(); n.g = this.g.map((p) => ({ ...p })); n.s = { ...this.s }; n.say = false; return n }
  count(t) { let n = 0; for (const p of this.g) if (p.t === t) n++; return n }
  // where the striker may lie: between the two end circles without touching them, or right on top of one
  place(x, side) {
    const y = side ? -BASE : BASE, lim = END - 1.59 - RS, ok = (v) => (abs(v) <= lim + 1e-6 || abs(abs(v) - END) < 1e-6) && this.g.every((p) => hypot(p.x - v, p.y - y) > RC + RS + .02); x = max(-END, min(END, x)); if (abs(x) > lim) x = Math.sign(x) * (abs(x) > (lim + END) / 2 ? END : lim)
    let best = x; if (!ok(x)) { let d = 1e9; for (let v = -lim; v <= lim; v += .1) if (abs(v - x) < d && ok(v)) { d = abs(v - x); best = v } for (const v of [-END, END]) if (abs(v - x) < d && ok(v)) { d = abs(v - x); best = v } }
    Object.assign(this.s, { x: best, y, vx: 0, vy: 0, off: false }); return best
  }
  // a = direction (0 is to the right, -PI/2 away from the first player), p = 0 .. 1
  strike(a, p) { const v = 55 + (VMAX - 55) * p ** 1.25; this.s.vx = cos(a) * v; this.s.vy = sin(a) * v; this.sunk = []; this.t = 0; if (this.say) this.ev.push(['strike', p, this.s.x, this.s.y]) }
  step(dt = DT) {
    const L = this.s.off ? this.g : [this.s, ...this.g], n = L.length; let moving = false; this.t += dt
    for (const p of L) { if (!p.vx && !p.vy) continue; const v = hypot(p.vx, p.vy), k = v - (SLOW + DRAG * v) * dt; if (k <= 0) { p.vx = p.vy = 0; continue } moving = true; p.vx *= k / v; p.vy *= k / v; p.x += p.vx * dt; p.y += p.vy * dt }
    if (!moving) return false
    for (let i = 0; i < n; i++) { const a = L[i]; for (let j = i + 1; j < n; j++) { const b = L[j]; if (!(a.vx || a.vy || b.vx || b.vy)) continue; const dx = b.x - a.x, R = a.r + b.r; if (dx > R || dx < -R) continue; const dy = b.y - a.y; if (dy > R || dy < -R) continue; const d2 = dx * dx + dy * dy; if (d2 >= R * R) continue
      const d = sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, W = a.m + b.m, over = R - d; a.x -= nx * over * b.m / W; a.y -= ny * over * b.m / W; b.x += nx * over * a.m / W; b.y += ny * over * a.m / W
      const u = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (u <= 0) continue; const J = (1 + BOUNCE) * u / W; a.vx -= J * b.m * nx; a.vy -= J * b.m * ny; b.vx += J * a.m * nx; b.vy += J * a.m * ny; if (this.say && u > 4) this.ev.push(['hit', min(1, u / 300), (a.x + b.x) / 2, (a.y + b.y) / 2, a.t]) } }
    for (const p of L) { const e = H - p.r, ax = abs(p.x), ay = abs(p.y)
      if (ax > H - RP * 2 && ay > H - RP * 2) { const hx = Math.sign(p.x) * (H - RP), hy = Math.sign(p.y) * (H - RP); if (hypot(p.x - hx, p.y - hy) < RP * .93) { this.sink(p, hx, hy); continue } }
      if (ax > e) { const s = Math.sign(p.x); p.x = s * e; if (p.vx * s > 0) { if (this.say && abs(p.vx) > 6) this.ev.push(['rail', min(1, abs(p.vx) / 300), p.x, p.y]); p.vx *= -RAIL; p.vy *= .97 } }
      if (ay > e) { const s = Math.sign(p.y); p.y = s * e; if (p.vy * s > 0) { if (this.say && abs(p.vy) > 6) this.ev.push(['rail', min(1, abs(p.vy) / 300), p.x, p.y]); p.vy *= -RAIL; p.vx *= .97 } } }
    return true
  }
  sink(p, x, y) { this.sunk.push(p.t); if (this.say) this.ev.push(['sink', min(1, hypot(p.vx, p.vy) / 200), x, y, p.t, { ...p }]); p.vx = p.vy = 0; if (p.t === 's') p.off = true; else this.g.splice(this.g.indexOf(p), 1) }
  run() { let n = 0; while (this.step() && n++ < 6000); return this.sunk }
  // back onto the board, as close to the middle as there is room
  back(t) { for (let r = 0; r < 30; r += .55) for (let i = 0, n = r ? Math.ceil(r * 5) : 1; i < n; i++) { const a = i / n * 2 * PI + r, x = cos(a) * r, y = sin(a) * r; if (this.g.every((p) => hypot(p.x - x, p.y - y) > RC * 2 + .01)) { const p = gatti(t, x, y); this.g.push(p); return p } } }
  // what the striker meets first on a straight way: for the line that helps to aim
  trace(a, far = 200) { const { x, y } = this.s, c = cos(a), s = sin(a); let d = far, hit = null; for (const p of this.g) { const dx = p.x - x, dy = p.y - y, t = dx * c + dy * s, q = dx * dx + dy * dy - t * t, R = RC + RS; if (t > 0 && q < R * R) { const e = t - sqrt(R * R - q); if (e >= 0 && e < d) { d = e; hit = p } } } const e = H - RS; for (const [v, o] of [[c, x], [s, y]]) if (v) { const t = (Math.sign(v) * e - o) / v; if (t < d) { d = t; hit = null } } const X = x + c * d, Y = y + s * d, o = { x: X, y: Y, d, hit }; if (hit) { const nx = (hit.x - X) / (RC + RS), ny = (hit.y - Y) / (RC + RS), k = c * nx + s * ny; o.to = [nx, ny, k]; o.off = [c - 1.46 * k * nx * .96, s - 1.46 * k * ny * .96] } return o }
}

// one board. kind 'colours': everyone has a colour, clear yours, and the rani must be covered. kind 'points': take any, black 10, white 20, rani 50
export class Game {
  constructor(kind = 'colours', first = 0) { this.kind = kind; this.first = first; this.turn = first; this.table = new Table().deal(); this.got = [{ w: 0, b: 0, q: 0 }, { w: 0, b: 0, q: 0 }]; this.due = [0, 0]; this.pend = null; this.rani = null; this.over = null; this.shots = 0 }
  copy() { const n = Object.create(Game.prototype); Object.assign(n, this, { table: this.table.copy(), got: this.got.map((g) => ({ ...g })), due: [...this.due] }); return n }
  col(p = this.turn) { return p === this.first ? 'w' : 'b' }
  left(p) { return this.table.count(this.col(p)) }
  score(p) { const g = this.got[p]; return g.w * WORTH.w + g.b * WORTH.b + (this.rani === p ? WORTH.q : 0) }
  // after everything lies still. Says what happened, in words that the pages and the faces understand
  judge() {
    const T = this.table, me = this.turn, ot = 1 - me, sunk = T.sunk || [], foul = sunk.includes('s'), Q = sunk.includes('q'), o = { me, sunk: [...sunk], foul, back: [], say: null, again: false }, back = (t) => { const p = T.back(t); o.back.push([t, p]) }
    T.s.off = true; this.shots++
    if (this.kind === 'points') {
      const n = sunk.filter((t) => t === 'w' || t === 'b'), g = this.got[me], bare = () => T.g.every((p) => p.t === 'q')
      if (foul) { for (const t of n) back(t); const t = g.b ? 'b' : g.w ? 'w' : null; if (t) { g[t]--; back(t) } if (Q || this.pend === me) back('q'); this.pend = null; o.say = 'foul' }
      else { for (const t of n) g[t]++; const held = this.pend === me; if (Q || held) { if (n.length || (Q && bare())) { this.rani = me; this.pend = null; o.say = 'rani' } else if (Q) { this.pend = me; o.say = 'cover' } else { back('q'); this.pend = null; o.say = 'lost' } } else if (n.length) o.say = n.length > 1 ? 'two' : 'got'; o.again = n.length > 0 || Q }
      if (!T.g.length) { const a = this.score(0), b = this.score(1); this.over = { win: a === b ? -1 : a > b ? 0 : 1, points: [a, b] } }
    } else {
      const c = this.col(me), d = this.col(ot), own = sunk.filter((t) => t === c).length, his = sunk.filter((t) => t === d).length, g = this.got[me], h = this.got[ot]; h[d] += his
      if (foul) { for (let i = 0; i < own; i++) back(c); if (g[c] > 0) { g[c]--; back(c) } else this.due[me]++; if (Q || this.pend === me) back('q'); this.pend = null; o.say = 'foul' }
      else { g[c] += own; const held = this.pend === me; if (Q || held) { if (own) { this.rani = me; this.pend = null; o.say = 'rani' } else if (Q) { this.pend = me; o.say = 'cover' } else { back('q'); this.pend = null; o.say = 'lost' } } else if (own) o.say = own > 1 ? 'two' : 'got'; else if (his) o.say = 'his'; o.again = own > 0 || Q
        while (this.due[me] && g[c] > 0) { this.due[me]--; g[c]--; back(c); o.paid = true } }
      const mine = T.count(c) === 0, others = T.count(d) === 0
      if (mine && this.rani === null) { g[c]--; back(c); o.say = 'early'; o.again = false } else if (mine) this.over = { win: me }
      if (!this.over && others) { if (this.rani === null) { h[d]--; back(d); if (o.say !== 'early') o.say = 'early2'; o.again = false; if (this.pend === me) { back('q'); this.pend = null } } else this.over = { win: ot } }
      if (this.over) { const w = this.over.win; this.over.points = [0, 0]; this.over.points[w] = T.count(this.col(1 - w)) + (this.rani === w ? 3 : 0) }
    }
    if (!o.again) this.turn = ot; o.over = this.over; return o
  }
}

// ---- how a family member thinks: looks for straight ways into a hole, tries the best ones in the head, and then the hand shakes a little
export const SKILL = {
  munni: { shake: .05, force: .16, tries: 5, wild: 3, pick: 3, see: .45 },
  chachu: { shake: .021, force: .08, tries: 12, wild: 8, pick: 1, see: .3 },
  nano: { shake: .0065, force: .04, tries: 26, wild: 26, pick: 1, see: .12 },
}
const clear = (T, x0, y0, x1, y1, R, skip) => { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy; for (const p of T.g) { if (p === skip) continue; const k = max(0, min(1, ((p.x - x0) * dx + (p.y - y0) * dy) / L)); if (hypot(p.x - x0 - dx * k, p.y - y0 - dy * k) < R + RC - .05) return false } return true }
const bell = (r) => sqrt(-2 * Math.log(1 - r())) * cos(2 * PI * r())
// a generator: it gives the picture time to be drawn in between. Ends with { x, a, p }
export function* think(game, skill, r = Math.random) {
  const T = game.table, me = game.turn, f = me ? 1 : -1, c = game.col(me), by = me ? -BASE : BASE, L = [], wants = (t) => game.kind === 'points' ? true : t === c || (t === 'q'), spots = [-END]; for (let x = -18; x <= 18; x += 3) spots.push(x); spots.push(END)
  for (const t of T.g) { if (!wants(t.t)) continue; for (const [hx, hy] of HOLES) { const d = hypot(hx - t.x, hy - t.y), ux = (hx - t.x) / d, uy = (hy - t.y) / d; if (d > 1 && !clear(T, t.x, t.y, hx - ux * 1.5, hy - uy * 1.5, RC, t)) continue; const gx = t.x - ux * (RC + RS), gy = t.y - uy * (RC + RS); if (abs(gx) > H - RS || abs(gy) > H - RS) continue
    for (const x of spots) { const D = hypot(gx - x, gy - by), vx = (gx - x) / D, vy = (gy - by) / D, k = vx * ux + vy * uy; if (k < .3 || vy * f < .12 || D < .5) continue; if (!clear(T, x, by, gx, gy, RS, t)) continue; const go = sqrt(2 * SLOW * (d + 7) * 1.25) / k / 1.42, v = sqrt(go * go + 2 * SLOW * D * 1.2), worth = game.kind === 'points' ? .7 + WORTH[t.t] / 70 : t.t === 'q' ? (game.left(me) < 8 ? 1.15 : .7) : 1; L.push({ x, a: atan2(vy, vx), p: max(.05, min(1, ((v - 55) / (VMAX - 55)) ** .8)), q: worth * k * k * 60 / (60 + D + d * 1.5) }) } } }
  L.sort((a, b) => b.q - a.q); const list = [], per = new Map(); for (const l of L) { const key = l.q.toFixed(2); if (per.has(key)) continue; per.set(key, 1); list.push(l); if (list.length >= skill.tries) break }
  const ring = T.g.filter((p) => wants(p.t)); for (let i = 0; i < skill.wild; i++) { const t = ring[Math.floor(r() * ring.length)] || { x: 0, y: 0 }, x = spots[Math.floor(r() * spots.length)], over = r() < .3 || (t.y - by) * f < 2, ty = over ? 2 * f * (H - RS) - t.y : t.y; list.push({ x, a: atan2(ty - by, t.x - x) + (r() - .5) * .12, p: .35 + .65 * r(), q: .1 }) }
  for (const l of list) { l.v = 0; const n = skill.see < .2 && l.q > .15 ? 3 : 1; for (let i = 0; i < n; i++) { const g = game.copy(); l.x = g.table.place(l.x, me); g.table.strike(l.a + (i ? (i === 1 ? 1 : -1) * skill.shake * 1.2 : 0), l.p); g.table.run(); l.v += value(g, me) / n; yield } }
  list.sort((a, b) => b.v + (r() - .5) * skill.see - a.v - (r() - .5) * skill.see); const b = list[Math.floor(r() * min(skill.pick, list.length))] || { x: 0, a: f * PI / 2, p: .7 }; let a = b.a + bell(r) * skill.shake; const up = f * PI / 2, off = atan2(sin(a - up), cos(a - up)); a = up + max(-LIMIT, min(LIMIT, off)); return { x: b.x, a, p: max(.04, min(1, b.p * (1 + bell(r) * skill.force))), v: b.v }
}
export const LIMIT = 1.45
function value(g, me) { const a = g.score(me), b = g.score(1 - me), own = g.got[me][g.col(me)], his = g.got[1 - me][g.col(1 - me)], o = g.judge(); let v = o.over ? (o.over.win === me ? 9 : -9) : 0; if (g.kind === 'points') v += (g.score(me) - a) / 20 - (g.score(1 - me) - b) / 20; else v += g.got[me][g.col(me)] - own - (g.got[1 - me][g.col(1 - me)] - his); if (o.say === 'rani') v += 3; if (o.say === 'cover') v += .9; if (o.foul) v -= 1.2; if (o.again) v += .6; else { let near = 0; for (const p of g.table.g) if (g.kind === 'points' || p.t === g.col(me)) near += max(0, 1 - min(...HOLES.map(([x, y]) => hypot(x - p.x, y - p.y))) / 12); v += .03 * near } return v }
