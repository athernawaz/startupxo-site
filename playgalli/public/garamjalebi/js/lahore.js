// LAHORE: its traffic, its signals and its traffic police. No three.js, so node can ride through it (TRACK=lahore node tests/ride.mjs).
// How people drive there, as read in news and a study (credits.txt): most are on motorbikes, they fill every gap and stop past the line; rickshaws hold the middle and stop anywhere; some start on red; some come the wrong way
import * as K from './route.js'
const { clamp } = K
export const KIND = {
  moto: { hl: .95, hw: .38, horn: 1, top: 12.5 }, family: { hl: .95, hw: .42, horn: 1, top: 10 }, courier: { hl: 1, hw: .42, horn: 1, top: 14 }, qingqi: { hl: 1.55, hw: .66, horn: 0, top: 7.5 }, rickshaw: { hl: 1.35, hw: .68, horn: 1, top: 9 },
  car: { hl: 1.72, hw: .78, horn: 1, top: 13 }, suv: { hl: 2.1, hw: .88, horn: 0, top: 13.5 }, van: { hl: 2.35, hw: .85, horn: 1, top: 11.5 }, citybus: { hl: 5, hw: 1.24, horn: 0, top: 9.5 }, loader: { hl: 1.9, hw: .78, horn: 1, top: 10 }, cycle: { hl: .9, hw: .32, horn: 1, top: 4 }, cart: { hl: 2.3, hw: .85, horn: 0, top: 2.6 }, man: { hl: .25, hw: .28, horn: 1, animal: 1, top: 1.3 },
}
// for every ten: how many of each. Six of ten are motorbikes
const MIX = ['moto', 'moto', 'moto', 'family', 'courier', 'moto', 'family', 'rickshaw', 'rickshaw', 'qingqi', 'car', 'car', 'car', 'suv', 'van', 'loader', 'citybus', 'cycle', 'moto', 'moto']
const OLD = ['moto', 'moto', 'family', 'rickshaw', 'moto', 'cycle', 'loader', 'courier', 'rickshaw', 'cart']
const SIDE = ['moto', 'car', 'rickshaw', 'moto', 'van', 'family', 'car', 'moto', 'suv']
// n = vehicles in the 300 m around the rider. lights, one for each crossing: 0 turns green as you come, else it turns red and you wait that many seconds. wrong = riders who come the wrong way
export const TRIPS = [
  { name: 'Lahori nashta', ur: 'لاہوری ناشتہ', art: 'nashta', sub: 'Easy', about: 'Nashta is breakfast, and in Lahore nobody cooks it at home. Bring the family naan paye.', road: 'Early, while Lahore sleeps.', go: 'The family is hungry. Chalo!', dish: 'paye', open: false, mud: false, warm: 275, n: 17, lights: [0, 2.5, 0, 2.5, 0, 0], wrong: 0, holes: 0 },
  { name: 'Dawat', ur: 'دعوت', art: 'dawat', sub: 'Medium', about: 'A dawat is a dinner for guests. The harissa has cooked for hours and must arrive hot.', road: 'The evening rush.', go: 'The guests sit down soon. Chalo!', dish: 'harissa', open: false, mud: false, warm: 275, n: 28, lights: [2.5, 0, 3, 0, 3, 0], wrong: 3, holes: 1 },
  { name: 'Smog and school', ur: 'سموگ کی صبح', art: 'smog', sub: 'Hard', about: 'Grey winter smog, and every rickshaw is full of schoolbags. The naan paye must get through.', road: 'Thick traffic, everybody is late.', go: 'Everybody is late today. Chalo!', dish: 'paye', open: false, mud: false, warm: 285, n: 38, lights: [3, 2.5, 0, 3, 3.5, 2.5], wrong: 6, holes: 1 },
]
const z = (n) => K.zone(n)?.a ?? 0
export const HOLES = [[z('food') + 34, -1.4, .5], [z('gate') + 20, 1.1, .55], [z('darbar') + 60, -2.6, .55], [z('mall') + 110, .4, .5], [z('zoo') + 100, -3, .55], [z('canal') + 70, 1.6, .55], [z('out') + 90, -2.4, .6], [z('mughal') + 30, -.5, .55], [z('gt') + 110, 2, .55]]
export const BUMPS = [z('food') + 70, z('finish') + 12]
// the rail crossing: nobody stands on it. The road is free for a check post this far behind each crossing
const RAIL = z('railup') - 3, AWAY = 96

export class Traffic {
  constructor(n) {
    this.rule = TRIPS[n]; this.n = n; this.r_ = K.random(101 + n * 17); this.items = []; this.time = 0; this.id = 0; this.wait = 0; this.train = false
    this.lights = K.CROSS.map((s, i) => ({ s, wait: this.rule.lights[i], state: 'red', t: 0, near: 0, side: 1.2, ran: 0 }))
    this.police = null; this.wanted = 0
    this.fill(K.START, true)
  }
  pick(a) { return a[Math.floor(this.r_() * a.length)] }
  add(kind, s, t, dir = 1, more = {}) { const k = KIND[kind], q = this.r_(); const o = { kind, ...k, id: this.id++, s, t, home: t, v: 0, full: k.top * (.85 + .3 * q) * dir, dir, side: 0, on: true, gone: false, aside: 0, phase: q * 9, passed: false, look: 0, hit: false, rest: 0, next: 2 + 7 * q, bold: q, ...more }; o.v = o.side ? o.side : o.full; this.items.push(o); return o }
  // keeps the road full around the rider
  fill(s, first) {
    const own = this.items.filter((o) => !o.side && !o.far && o.dir > 0 && !o.gone), calm = K.place(s) === 'home' ? 0 : 1; let need = Math.round(this.rule.n * calm) - own.length, tries = 0
    while (need > 0 && tries++ < 40) {
      const back = !first && this.r_() < .22, at = first ? s + 24 + this.r_() * 240 : back ? s - 58 : s + 190 + this.r_() * 60; if (at < 4 || at > z('finish') - 70 || K.crossing(at, 6)) { if (!first && !back) return; continue }
      const w = K.half(at), kind = this.pick(['old', 'station'].includes(K.place(at)) ? OLD : MIX), k = KIND[kind]; if (back && k.top < 11) continue
      // slow and wide ones on the left, cars in the middle and right, bikes anywhere
      const lane = kind === 'cycle' || kind === 'cart' ? -w + .9 : kind === 'citybus' ? -w * .5 : (this.r_() - .5) * 2 * (w - k.hw - .35), t = clamp(lane, -w + k.hw + .3, w - k.hw - .3); if (this.items.some((o) => !o.far && Math.abs(o.s - at) < o.hl + k.hl + 5 && Math.abs(o.t - t) < o.hw + k.hw + .5)) continue
      this.add(kind, at, t); need--
    }
    if (this.rule.wrong && !first && this.items.filter((o) => o.dir < 0 && !o.far).length < 1 && this.r_() < .004 * this.rule.wrong) { const at = s + 200; if (at < z('canal') && !K.crossing(at, 10)) this.add(this.r_() < .8 ? 'moto' : 'rickshaw', at, K.half(at) - .85, -1) }
    // the other carriageway is there to be looked at
    const far = this.items.filter((o) => o.far && !o.gone).length; if (far < this.rule.n * .55) { const at = first ? s + this.r_() * 260 : s + 235 + this.r_() * 25; if (K.twin(at) && !K.crossing(at, 8)) { const kind = this.pick(MIX), k = KIND[kind]; const t = K.half(at) + K.MEDIAN + 1.1 + this.r_() * (K.TWIN - 2.2); if (!this.items.some((o) => o.far && Math.abs(o.s - at) < o.hl + k.hl + 4 && Math.abs(o.t - t) < o.hw + k.hw + .4)) this.add(kind, at, t, -1, { far: 1 }) } }
  }
  light(i) { return this.lights[i].state }
  update(dt, r, horn) {
    this.time += dt; this.fill(r.s)
    // ---- the signals. A red one never lasts long once you stand there
    for (const l of this.lights) {
      const d = l.s - r.s; if (l.state !== 'done') l.t += dt
      if (d < -30) { l.state = 'green'; l.over = 1; continue }
      if (!l.wait) { if (l.state === 'red' && d < 115) l.state = 'green' }
      else if (!l.done) { if (d < 130 && !l.seen) { l.seen = 1; l.state = 'green'; l.t = 0 } if (l.seen && l.state === 'green' && d < 58) { l.state = 'yellow'; l.t = 0 } if (l.state === 'yellow' && l.t > 1.5) { l.state = 'red'; l.t = 0; l.on = 1 } if (l.on && l.state === 'red') { if (d < 15) l.near += dt; if (l.near > l.wait || l.t > 17) { l.state = 'green'; l.done = 1 } } }
      // traffic across while we have red
      if (l.state === 'red' && Math.abs(d) < 170 && !(l.on && l.near > l.wait - 1.6)) { l.side -= dt; if (l.side < 0) { l.side = .75 + this.r_() * (this.n ? .7 : 1.2); const dir = this.r_() < .5 ? 1 : -1, kind = this.pick(SIDE), v = Math.min(KIND[kind].top, 9); this.add(kind, l.s + K.CROSS_MID + dir * (1.6 + this.r_() * 2.4), -dir * 31, 1, { side: dir * v, v }) } }
    }
    const items = this.items
    for (const o of items) {
      o.phase += dt; const ahead = o.s - r.s
      if (o.side) { if (ahead < -70) { o.gone = true; continue } const edge = K.half(o.s) + 1.2, d_ = -o.t * Math.sign(o.side) - edge - o.hl, l_ = o.kind !== 'man' && this.lights.find((l) => Math.abs(l.s + K.CROSS_MID - o.s) < 6); if (l_ && l_.state !== 'red' && d_ > -.8 && d_ < 5) { o.v = 0; continue } o.v = Math.abs(o.side); o.t += o.side * dt * (o.hit ? 0 : 1); if (Math.abs(o.t) > 33 && Math.sign(o.t) === Math.sign(o.side)) o.gone = true; let block = 1; for (const p of items) if (p !== o && p.side && Math.sign(p.side) === Math.sign(o.side) && Math.abs(p.s - o.s) < 1.3) { const d = (p.t - o.t) * Math.sign(o.side) - p.hl - o.hl; if (d > 0 && d < 3) block = Math.min(block, d / 3) } if (block < 1) { o.t -= o.side * dt * (1 - block); o.v *= block } continue }
      if (ahead < -75 || ahead > 285 || o.s < 2 || (o.far && !K.twin(o.s))) { o.gone = true; continue }
      if (o.hit) { o.v *= Math.exp(-3 * dt); o.s += o.v * dt; continue }
      const w = K.half(o.s), far = o.far
      if (!far && o.s > z('finish') - 46) { o.t += dt * 4.5; if (o.t > w + 12) o.gone = true; o.s += o.v * dt; continue } // they go on straight, we turn in to the garden
      let want = o.full * o.dir * (Math.abs(K.curve(o.s)) > .012 ? .72 : 1)
      // rickshaws stop anywhere for a passenger
      o.next -= dt; if (o.next < 0) { o.next = 4 + this.r_() * 8; if ((o.kind === 'qingqi' || o.kind === 'rickshaw') && !far && this.r_() < .4 && !K.crossing(o.s, 14)) o.rest = 1.6 + this.r_() * 1.8; else if (!far) o.home = clamp(o.home + (this.r_() - .5) * (o.hw < .5 ? 4 : 2.4), -w + o.hw + .3, w - o.hw - .3) }
      if (o.rest > 0) { o.rest -= dt; want = 0 }
      const stop = (at) => { const d = (at - o.s) * o.dir - o.hl; if (d > -.2) want = Math.min(want, Math.sqrt(Math.max(0, 2 * 4.2 * (d - .1)))) }
      for (const l of this.lights) { const at = o.dir > 0 ? l.s + (o.hw < .5 ? 1.2 * o.bold : -.5 - 1.4 * o.bold) : l.s + 2 * K.CROSS_MID + 1; const d = (at - o.s) * o.dir - o.hl; if (d < -.3 || d > 60) continue; if (l.state === 'red' && !(o.jump === l)) { if (o.hw < .7 && o.dir > 0 && !far && l.t < .4 && d < 9 && o.bold > .72 && l.on) o.jump = l; else stop(at) } else if (l.state === 'yellow' && d > 12) stop(at) }
      if (this.train && o.dir > 0 && o.s < RAIL) stop(RAIL)
      const p_ = this.police; if (p_ && p_.post && o.dir > 0 && !far && o.s < p_.s - 1) stop(p_.s - 2.5)
      // keep off the one in front, look for a gap beside it
      let block = null, gap = 1e9; const see = (p, v) => { const d = (p.s - o.s) * o.dir - p.hl - o.hl; if (d < -.3 || d > 22) return; if (Math.abs(p.t - o.t) < p.hw + o.hw + .16) { const v_ = Math.max(0, v); want = Math.min(want, v_ + Math.max(0, d - .9) * 1.1); if (d < gap) { gap = d; block = p } } }
      // whoever has stood too long squeezes through; a rider on the wrong side gives up and gets off the road
      o.still = Math.abs(o.v) < .25 && o.held && !this.lights.some((l) => l.state !== 'green' && l.s > o.s - 2 && l.s < o.s + 60) ? (o.still || 0) + dt : Math.max(0, (o.still || 0) - dt * .7); if (o.dir < 0 && !far && o.still > 1) { o.gone = true; continue } const firm = o.still < 3
      if (firm) for (const p of items) if (p !== o && !p.side && !!p.far === !!far && !p.gone) see(p, p.v * o.dir)
      if (!far) { see({ s: r.s, t: r.t, hl: r.hl + .1, hw: r.hw + .05 }, r.v * o.dir); for (const p of items) if (p.side && p.v > .9 && Math.abs(p.t - o.t) < p.hl + o.hw + .8 && !(o.jump)) { const d = (p.s - o.s) * o.dir - o.hl - p.hw; if (d > 0 && d < 12) want = Math.min(want, d * .7) } }
      if (block && gap < 9 && Math.abs(want) < o.full * o.dir * .8 && !far) { const reach = block.hw + o.hw + .35, L = block.t - reach, R = block.t + reach, ok = (t) => t > -w + o.hw + .25 && t < w - o.hw - .25 && !items.some((p) => p !== o && !p.side && !p.far && Math.abs(p.s - o.s - 2 * o.dir) < p.hl + o.hl + 3 && Math.abs(p.t - t) < p.hw + o.hw + .15) && !(Math.abs(r.s - o.s) < 5.15 + r.hl && Math.abs(r.t - t) < o.hw + .8); const a = ok(L), b = ok(R); if (a || b) o.home = a && (!b || Math.abs(L - o.t) < Math.abs(R - o.t)) ? L : R }
      o.held = want < .5
      if (horn && ahead > 0 && ahead < 26 && o.horn && Math.abs(o.t - r.t) < 1.7 && o.dir > 0 && !far) { o.look = 1; if (!o.told_) { o.told_ = 1; const t = o.t + (o.t < r.t ? -1.6 : 1.6); o.home = clamp(t, -w + o.hw + .3, w - o.hw - .3) } }
      const v = Math.abs(o.v), up = o.hw > .8 ? 1.9 : 3.2; let v1 = v < want ? Math.min(want, v + up * dt) : Math.max(want, v - 8.5 * dt); if (v1 < 0) v1 = 0; o.brake = want < v - .6 || (v1 < .3 && want < .5); o.v = v1 * o.dir; o.s += o.v * dt
      const th = far ? o.t : clamp(o.home, -w + o.hw + .2, w - o.hw - .2), st = clamp((th - o.t) * 1.6, -1, 1) * Math.min(1.7, v1 * .32) * (Math.abs(r.s - o.s) < o.hl + .55 + r.hl && Math.abs(r.t - o.t) < o.hw + .8 + r.hw && Math.sign(r.t - o.t) === Math.sign(th - o.t) && !far ? 0 : 1); o.yaw = (o.yaw || 0) + (st / Math.max(v1, 2) * o.dir - (o.yaw || 0)) * Math.min(1, dt * 6); o.t += st * dt
    }
    if (items.some((o) => o.gone)) this.items = items.filter((o) => !o.gone)
    // one or two on foot over the road, never close in front of you
    this.wait -= dt; if (this.wait < 0) { this.wait = 7 + this.r_() * 9; const at = r.s + 90 + this.r_() * 40; if (['old', 'circular', 'mughal'].includes(K.place(at)) && !K.crossing(at, 8)) { const sd = this.r_() < .5 ? -1 : 1; this.add('man', at, sd * (K.half(at) + .5), 1, { side: -sd * 1.5, v: 1.5 }) } }
  }
}

// ---- the police. Red light: a warden steps out behind the crossing and stops you. Ride round him and the next post is closed: that costs more. There is never anything to win by it
export class Police {
  constructor(event) { this.event = event; this.fines = 0; this.hold = 0; this.man = null; this.post = null; this.seen = new Set() }
  update(dt, R) {
    const r = R.r, T = R.traffic, s = r.s + .7
    T.lights.forEach((l, i) => { if (this.seen.has(i) || s < l.s + 1.6) return; this.seen.add(i); if (l.state === 'red' && l.on && !R.done) { this.event('red'); if (!this.man && !this.post) this.man = { s: l.s + K.CROSS_MID + 19 + Math.min(16, r.v), t: -K.half(l.s) - .4, l } } })
    if (this.hold > 0) { r.v = Math.max(0, r.v - 16 * dt); const m = this.man; if (m && !m.out) { const k = Math.min(1, dt * 3); m.s += (r.s + r.hl + 1.75 - m.s) * k; m.t += (r.t - 1.15 - r.hw - m.t) * k } // he stands where the rider can see him
      if (r.v < .05) { this.hold -= dt; if (this.hold <= 0) { this.hold = 0; R.safe = 1.6; this.event('go'); this.man && (this.man.out = 1); this.post && (this.post.open = 1) } } return }
    const m = this.man; if (m) {
      const ds = m.s - r.s
      if (m.out) { m.t += (-K.half(m.s) - 1.4 - m.t) * Math.min(1, dt * 1.5); if (ds < -60) this.man = null }
      else { if (ds < 46) m.t += clamp(r.t - m.t, -1, 1) * 3 * dt; m.t = clamp(m.t, -K.half(m.s) - .4, K.half(m.s) - .5)
        if (ds > -.5 && (ds < 1.15 + r.hl + r.v * r.v / 30) && Math.abs(r.t - m.t) < .95 + r.hw || (ds > -2 && ds < 8.15 + r.hl && r.v < 3)) { this.fines++; this.hold = 2.6; this.event('fine', 1) }
        else if (ds < -1.5) { m.out = 1; this.event('fled'); let at = m.s + 105; while (K.crossing(at, 14) || ['under', 'rail'].includes(K.place(at)) || ['under', 'rail'].includes(K.place(at + 14))) at += 10; if (at < K.zone('finish').a - 30) this.post = { s: at, open: 0, t: 0 }; else { this.fines += 2 } } }
    }
    const p = this.post; if (p) { const ds = p.s - r.s; T.police = { s: p.s, post: !p.open && ds < 90 }; p.t = clamp(p.t + dt * (p.open || ds > 75 ? -1.4 : 1.4), 0, 1); if (!p.open && ds < 2.15 + r.hl + r.v * r.v / 30) { this.fines += 2; this.hold = 4.2; this.event('fine', 2) } if (p.open && ds < -60) { this.post = null; T.police = null } }
  }
}
