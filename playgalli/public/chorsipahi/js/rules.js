// THE RULES: what stands on the three tracks, and what happens to whoever runs there. Nothing is drawn here, so a test can play it without a picture (tests/rules.mjs)
export const LANE = 3.3, ROOF = 3.1, COACH = 15, RAMP = 6, G = 31, HOP = 10.9, BIG = 15.6, SLIDE = .66, SIDE = .17, SKY = 7.4, START = 75
export const POWER = { magnet: 11, khussa: 11, chai: 13, patang: 8 }
export const LOOT = [
  { k: 'aam', name: 'Mangoes', ur: 'آم', cost: 0, say: 'A crate of mangoes. Light and quick.' },
  { k: 'patang', name: 'Kite', ur: 'پتنگ', cost: 300, say: 'You come down slowly from every jump.' },
  { k: 'bakra', name: 'Goat', ur: 'بکرا', cost: 800, say: 'The goat kicks away the first thing you hit.' },
  { k: 'biryani', name: 'Biryani', ur: 'بریانی', cost: 1500, say: 'The smell slows the sipahi down. He gives up sooner.' },
  { k: 'cup', name: 'Cricket cup', ur: 'کپ', cost: 3000, say: 'Every metre counts one and a half times.' },
]
// the line from Lahore Junction over the Ravi, in its real order. It starts again after the last place, at another time of day
export const PLACES = [
  { k: 'station', name: 'Lahore Junction', ur: 'لاہور جنکشن', len: 420 }, { k: 'city', name: 'Old Lahore', ur: 'اندرون لاہور', len: 480 }, { k: 'yard', name: 'Badami Bagh', ur: 'بادامی باغ', len: 420 }, { k: 'bridge', name: 'Ravi Bridge', ur: 'راوی پل', len: 300 }, { k: 'garden', name: 'Shahdara Bagh', ur: 'شاہدرہ باغ', len: 480 },
]
export const ROUND = PLACES.reduce((a, p) => a + p.len, 0)
export function placeAt(s) { const lap = Math.floor(Math.max(0, s) / ROUND); let q = Math.max(0, s) - lap * ROUND, i = 0; while (q >= PLACES[i].len) q -= PLACES[i++].len; return { i, lap, into: q, left: PLACES[i].len - q, ...PLACES[i] } }
export const random = (seed) => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export const speed = (s) => 12.5 + 14 * (1 - Math.exp(-s / 2300))
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// ---- the course. things: train {a, b} (run = it comes towards you and meets you at a), ramp {a, b}, low / bar / cart / crate at a. coins and gifts apart
export class Course {
  constructor(seed = 1) { this.seed = seed; this.r = random(seed); this.things = []; this.coins = []; this.gifts = []; this.id = 0; this.p = 0; this.s = 46; this.gift = 210; this.last = ''; this.n = 0; this.clear = [0, 0, 0]; this.learn() }
  some(a) { return a[this.r() * a.length | 0] }
  add(k, lane, a, o = {}) { const t = { id: this.id++, k, lane, a, b: a, ...o }; if (a < this.clear[lane + 1]) return t; this.things.push(t); return t }
  coin(lane, s, y = .9) { this.coins.push({ id: this.id++, lane, s, y }) }
  line(lane, a, b, y = .9, step = 2.4) { for (let s = a; s <= b; s += step) this.coin(lane, s, y) }
  arc(lane, s, v) { const T = HOP / G * 2, d = v * T / 2; for (let i = -2; i <= 2; i++) { const q = i / 2.6; this.coin(lane, s + q * d, .9 + 1.75 * (1 - q * q)) } }
  train(lane, a, coaches, o = {}) { const ramp = o.ramp; if (ramp) this.add('ramp', lane, a - RAMP, { b: a }); return this.add('train', lane, a, { b: a + coaches * COACH, coaches, look: this.r() * 4 | 0, ramp: !!ramp, ...o }) }
  // the first metres teach one thing at a time
  learn() { this.line(0, 16, 30); this.train(0, 46, 1, { first: true }); this.line(1, 44, 58); this.line(-1, 44, 58); for (const l of [-1, 0, 1]) this.add('low', l, 88); this.arc(0, 88, 13); for (const l of [-1, 0, 1]) this.add('bar', l, 118); this.line(0, 112, 124, .55); this.s = 142 }
  more(to) { while (this.s < to) { const v = speed(this.s), hard = clamp(this.s / 2600, 0, 1), opts = ['rows', 'rows', 'trains', 'trains', this.s > 260 ? 'coming' : 'trains', 'roofs', this.s > 420 ? 'weave' : 'rows'].filter((q) => q !== this.last), k = this.s < Math.max(...this.clear) ? 'rows' : this.some(opts); this.last = k; this.n++; this[k](v, hard); this.s += v * (1.05 - .2 * hard); if (this.s > this.gift) { this.gifts.push({ id: this.id++, k: this.some(['magnet', 'khussa', 'chai', 'patang']), lane: this.p, s: this.s - v * .3, y: 1.1 }); this.gift = this.s + 300 + 160 * this.r(); this.s += v * .35 } } }
  step(far = 1) { return clamp(this.p + this.some(far > 1 ? [-1, 1, 0, 2, -2] : [-1, 1, 0]), -1, 1) }
  rows(v, hard) {
    const n = 3 + (this.r() * 3 | 0), gap = v * (1.3 - .28 * hard)
    for (let i = 0; i < n; i++) {
      const q = this.step(), s = this.s, way = this.r() < .5 + .2 * hard ? this.some(['low', 'bar']) : null; if (way) this.add(way, q, s)
      for (const l of [-1, 0, 1]) if (l !== q && this.r() < .62 + .3 * hard) this.add(this.some(['low', 'bar', 'cart', 'crate', 'crate']), l, s)
      if (way === 'low') this.arc(q, s, v); else if (this.r() < .7) this.line(q, s - 3.6, s + 3.6, way ? .55 : .9); this.p = q; this.s += gap
    }
    this.s -= gap
  }
  way(f, a, b, v, hard) { const gap = v * (1.5 - .3 * hard); let s = a + v * .7; while (s < b - v * .5) { if (this.r() < .62) { const k = this.some(['low', 'bar']); this.add(k, f, s); k === 'low' ? this.arc(f, s, v) : this.line(f, s - 3.6, s + 3.6, .55) } else this.line(f, s - 5, s + 5); s += gap } }
  trains(v, hard) {
    const f = this.step(2), s = this.s; let end = s; const roof = this.r() < .55, o = [-1, 0, 1].filter((l) => l !== f), up = this.some(o)
    for (const l of o) { const n = 1 + (this.r() * (2 + 2 * hard) | 0) + (roof && l === up ? 1 : 0), a = s + (roof && l === up ? RAMP : this.r() * 12); this.train(l, a, n, { ramp: roof && l === up }); if (roof && l === up) { this.line(l, a - RAMP + 1, a - 1, 0); this.coins.slice(-3).forEach((c) => { c.y = (c.s - a + RAMP) / RAMP * ROOF + .9 }); this.line(l, a + 2, a + n * COACH - 3, ROOF + .9, 2.7) } end = Math.max(end, a + n * COACH) }
    this.way(f, s, end, v, hard); this.p = f; this.s = end
  }
  coming(v, hard) {
    const f = this.step(), s = this.s, o = [-1, 0, 1].filter((l) => l !== f), two = this.r() < .35 + .5 * hard; let end = s
    for (const l of two ? o : [this.some(o)]) { const a = s + v * .5 + this.r() * 14, n = 3 + (this.r() * 2 | 0); this.train(l, a, n, { run: .62 }); this.clear[l + 1] = a + START * .62 + n * COACH + 4; end = Math.max(end, a + n * COACH / 1.62) } if (!two) for (const l of o) if (this.clear[l + 1] < s) this.add(this.some(['cart', 'crate']), l, s + v * .9)
    this.line(f, s + v * .4, end - 4, .9, 2.8); this.p = f; this.s = end
  }
  // up the planks and from roof to roof. Whoever stays below has a track of their own
  roofs(v, hard) {
    const f = this.some([-1, 1]), o = [0, -f]; let l = this.some(o), s = this.s + RAMP; const hops = 2 + (this.r() * 2 | 0), from = this.s
    for (let i = 0; i < hops; i++) { const n = 2 + (this.r() * 1.6 | 0); this.train(l, s, n, { ramp: true }); const e = s + n * COACH; this.line(l, s + (i ? v * .75 : 2), e - (i < hops - 1 ? v * .55 : 4), ROOF + .9, 2.6); if (!i) { for (const q of [1.5, 3.5, 5.3]) this.coin(l, s - RAMP + q, q / RAMP * ROOF + .9) } if (i < hops - 1) { l = o.find((q) => q !== l); s = e - v * .95 } else s = e }
    this.way(f, from, s, v, hard); this.p = f; this.s = s
  }
  weave(v, hard) { const n = 2 + (this.r() * 2 | 0); for (let i = 0; i < n; i++) { let q = this.step(); if (i && q === this.p) q = this.p ? 0 : this.some([-1, 1]); for (const l of [-1, 0, 1]) if (l !== q) this.train(l, this.s, 1); this.line(q, this.s + 1, this.s + COACH - 1); this.p = q; this.s += COACH + v * (1.05 - .15 * hard) } this.s -= v * .8 }
  // coins in the sky for the kite
  sky(s, v) { let l = this.p; for (let q = s + v * 1.1; q < s + v * (POWER.patang - .6); q += 2.6) { if (this.r() < .09) l = clamp(l + this.some([-1, 1]), -1, 1); this.coin(l, q, SKY + .9) } }
  tidy(s) { const live = (t) => (t.run ? t.a + (t.b - t.a) : t.b) > s - 40; if ((this.things[0]?.b ?? 1e9) < s - 60) this.things = this.things.filter(live); if ((this.coins[0]?.s ?? 1e9) < s - 30) this.coins = this.coins.filter((c) => c.s > s - 12); this.gifts = this.gifts.filter((c) => c.s > s - 12) }
}
// where a thing is when the runner is at s. A coming train moves with the runner, so it always meets them in the same place, at any speed
export const front = (t, s) => t.run ? t.a + Math.min(START, t.a - s) * t.run : t.a
export const back = (t, s) => front(t, s) + t.b - t.a

// ---- the runner
export const runner = (loot = 'aam') => ({ s: 0, x: 0, lane: 0, from: 0, y: 0, vy: 0, air: false, slide: 0, v: speed(0), safe: 0, near: 3.2, loot, goat: loot === 'bakra' ? 1 : 0, magnet: 0, khussa: 0, chai: 0, patang: 0, coins: 0, score: 0, dead: '', wantJump: 0, wantSlide: 0, t: 0, ev: [] })
export function push(p, k) { if (p.dead) return; if (k === 'left' || k === 'right') { const d = k === 'left' ? -1 : 1, to = clamp(p.lane + d, -1, 1); if (to !== p.lane) { p.from = p.lane; p.lane = to; p.ev.push(['side', d]) } else p.ev.push(['edge', d]) } else if (k === 'up') { p.wantJump = .17; p.wantSlide = 0 } else if (k === 'down') { p.wantSlide = .2; p.wantJump = 0 } }
const over = (p, t, w) => Math.abs(p.x - t.lane * LANE) < w
function floorAt(p, things) { let g = 0; for (const t of things) { if (t.k !== 'train' && t.k !== 'ramp' || Math.abs(t.a - p.s) > 400) continue; const a = front(t, p.s), b = back(t, p.s); if (p.s < a || p.s > b + .2 || !over(p, t, 1.72)) continue; const h = t.k === 'ramp' ? (p.s - a) / RAMP * ROOF : ROOF; if (p.y > h - .75) g = Math.max(g, h) } return g }
function stumble(p, t, live, why) {
  if (p.safe > 0) return; if (live && t) t.hit = { s: p.s, x: p.x, y: p.y, v: p.v }
  if (p.goat > 0 && t && t.k !== 'train') { p.goat = 0; p.safe = .7; p.ev.push(['kick', t]); return }
  if (p.near > 0) { p.dead = 'caught'; p.ev.push(['caught', t]); return } p.near = p.loot === 'biryani' ? 4.2 : 7; p.safe = .75; p.ev.push(['stumble', t, why])
}
export function step(p, c, dt, live = true) {
  if (p.dead) return; p.t += dt; const s0 = p.s, over_ = p.loot === 'cup' ? 1.5 : 1
  p.v = speed(p.s) * (p.safe > 0 && p.near > 4 ? .86 : 1); p.s += p.v * dt; p.score += p.v * dt * (p.chai > 0 ? 2 : 1) * over_
  for (const k of ['magnet', 'khussa', 'chai', 'safe', 'near', 'slide', 'wantJump', 'wantSlide']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt)
  const tx = p.lane * LANE, d = LANE / SIDE * dt; p.x = Math.abs(tx - p.x) < d ? tx : p.x + Math.sign(tx - p.x) * d; if (p.x === tx) p.from = p.lane
  if (p.patang > 0) { p.patang -= dt; p.y += (SKY - p.y) * Math.min(1, dt * 4.5); p.vy = 0; p.air = true; p.slide = 0; p.safe = Math.max(p.safe, 1.3); if (p.patang <= 0) { p.patang = 0; p.ev.push(['down']) } }
  else {
    if (p.wantJump && !p.air) { p.vy = p.khussa > 0 ? BIG : HOP; p.air = true; p.slide = 0; p.wantJump = 0; p.ev.push(['jump']) }
    if (p.wantSlide) { if (p.air) { p.vy = Math.min(p.vy, -24) } else { p.slide = SLIDE; p.wantSlide = 0; p.ev.push(['slide']) } }
    const g = floorAt(p, c.things); if (!p.air && p.y > g + .3) { p.air = true; p.vy = 0 }
    if (p.air) { p.vy -= G * (p.loot === 'patang' && p.vy < 0 && p.vy > -12 ? .62 : 1) * dt; p.y += p.vy * dt; if (p.y <= g && p.vy <= 0) { const hard = p.vy; p.y = g; p.vy = 0; p.air = false; p.ev.push(['land', hard, g]) } } else p.y = g
  }
  const tall = p.slide > 0 ? .8 : 1.55
  for (const t of c.things) {
    if (t.a > p.s + 90 && !t.run || t.hit) continue
    if (t.k === 'train') { if (p.y > ROOF - .75) continue; const a = front(t, p.s), b = back(t, p.s); if (p.s + .35 < a || p.s - .3 > b || !over(p, t, 1.72)) continue
      const first = s0 + .35 <= front(t, s0) + .02, off = Math.abs(p.x - t.lane * LANE)
      if (first && off < .95) { if (p.safe > 0 && p.near < 1) { p.y = ROOF; continue } p.dead = 'crash'; p.ev.push(['crash', t]); return }
      const away = Math.sign(p.x - t.lane * LANE) || 1, to = clamp(t.lane + away, -1, 1); p.lane = to; p.from = to; if (off < 1.1) p.x = t.lane * LANE + away * 1.3; stumble(p, null, live, 'side'); if (p.dead) return
    } else if (t.k !== 'ramp' && s0 - .3 < t.a && p.s + .3 >= t.a && over(p, t, 1.45)) { const hit = t.k === 'low' ? p.y < .82 : t.k === 'crate' ? p.y < 1.05 : t.k === 'bar' ? p.y < 2.5 && p.y + tall > 1.08 : p.y < 1.45; if (hit) { stumble(p, t, live); if (p.dead) return } }
  }
  if (!live) return
  for (const q of c.coins) { if (q.got) continue; const ds = q.s - p.s; if (ds > 12) continue; if (ds < -1.2) continue; const near = Math.abs(ds) < .9 && Math.abs(q.lane * LANE - p.x) < 1.25 && Math.abs(q.y - p.y - .85) < 1.25; if (near || p.magnet > 0 && ds < 9 && Math.abs(q.y - p.y) < 4.5) { q.got = p.t; p.coins++; p.ev.push(['coin', q, near]) } }
  for (const q of c.gifts) if (!q.got && Math.abs(q.s - p.s) < 1.1 && Math.abs(q.lane * LANE - p.x) < 1.5 && Math.abs(q.y - p.y - .7) < 1.9) { q.got = p.t; p[q.k] = POWER[q.k]; if (q.k === 'patang') c.sky(p.s, p.v); p.ev.push(['gift', q]) }
}
// run on after being caught: a clear stretch ahead
export function again(p, c) { p.dead = ''; p.near = 0; p.safe = 1.4; p.slide = 0; c.things = c.things.filter((t) => back(t, p.s) < p.s - 1 || front(t, p.s) > p.s + 34 || (t.k === 'train' && p.y > ROOF - .2)); p.ev = [] }

// ---- a test runner that looks ahead and tries what it could do. It proves that there is always a way through
const MOVES = [null, 'left', 'right', 'up', 'down']
export function plan(p, c, { ahead = 1.9, slow = .05 } = {}) {
  const things = c.things.filter((t) => front(t, p.s) < p.s + p.v * ahead + 30 && back(t, p.s) > p.s - 2), w = { things, coins: [], gifts: [] }; let best = null, bestV = -1e9, n = 0
  const run = (q, sec) => { for (let t = 0; t < sec && !q.dead; t += slow) step(q, w, slow, false); return q }, copy = (q) => ({ ...q, ev: [] })
  const look = (q, left, first, value, depth) => { if (n++ > 1400) return; if (left <= 0) { const v = value + 10; if (v > bestV) { bestV = v; best = first } return true }
    for (const m of MOVES) { if ((m === 'left' && q.lane < 0) || (m === 'right' && q.lane > 0) || (m === 'up' && q.air) || (m === 'down' && q.air && q.y < 1)) continue; const z = copy(q); if (m) push(z, m); const near = z.near; run(z, .22); if (z.dead || z.near > near) continue; if (look(z, left - .22, depth ? first : m, value - (m ? .2 : 0), depth + 1)) return true } return false }
  const q = copy(p); look(q, ahead, null, 0, 0); return best
}
