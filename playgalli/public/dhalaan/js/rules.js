// THE RULES: how the board rolls, turns and slides, who else is on the road, and the points. No drawing here; tests/ride.mjs plays it with a bot.
import { Road, HALF, EDGE, rnd, noise } from './road.js'
export const KIND = { truck: [1.22, 4.1], van: [.95, 2.5], jeep: [.86, 2.1], bike: [.4, 1.05], bus: [1.2, 4.9], goat: [.24, .55], yak: [.45, 1.1] }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), to = (v, t, r) => v + clamp(t - v, -r, r)
export const kmh = (v) => v * 3.6

// one person on a board: the player and the two friends use the same
export class Rider {
  constructor(s, x) { this.s = s; this.x = x; this.v = 6; this.psi = 0; this.w = 0; this.beta = 0; this.tuck = 0; this.hold = 0; this.dir = 1; this.sliding = false; this.lean = 0; this.in = { steer: 0, tuck: 0, slide: 0 } }
  move(road, dt, pull = 1) {
    const i = this.in, k = road.kAt(this.s), g = road.grade * (this.s > road.len ? 0 : 1), v = this.v, off = Math.abs(this.x) > HALF
    // the slide: a tap turns the board a little and tightens the line, holding turns it right across and brakes
    if (i.slide && v > 4 && !this.sliding) { this.sliding = true; this.hold = 0; this.dir = Math.abs(i.steer) > .2 ? Math.sign(i.steer) : Math.abs(k) > .004 ? Math.sign(k) : this.dir }
    if (this.sliding) { this.hold += dt; if (!i.slide && this.hold > .22 || v < 3) this.sliding = false }
    this.beta = this.sliding ? to(this.beta, this.dir * (.55 + .8 * clamp((this.hold - .15) / .5, 0, 1)), 5.5 * dt) : to(this.beta, 0, 5 * dt)
    const b = Math.abs(Math.sin(this.beta)); this.tuck = to(this.tuck, i.tuck && !this.sliding ? 1 : 0, 3.2 * dt)
    const grip = (this.sliding ? 13 : 7.6 - 2.6 * this.tuck) * (off ? .6 : 1), want = i.steer * Math.min(this.sliding ? 1.9 : 1.25, grip / Math.max(v, 4)); this.w += (want - this.w) * Math.min(1, dt * 9)
    const ds = v * Math.cos(this.psi) / Math.max(.3, 1 - k * this.x) * dt
    // the board helps a little: it follows a third of every bend, and straightens when nobody steers
    this.psi = clamp(this.psi + this.w * dt - k * ds * .68 - this.psi * (Math.abs(i.steer) < .05 ? .9 : .15) * dt, -1.1, 1.1)
    this.s += ds; this.x += v * Math.sin(this.psi) * dt
    const drag = .0125 - .0062 * this.tuck, a = 9.81 * g * 1.25 * pull + .25 - drag * v * v * .125 * 1.0 - .0016 * v * v * (1 - this.tuck) - 6.2 * b * Math.min(1, v / 6) - (off ? 3.4 : 0) - Math.abs(this.w) * v * .05
    this.v = clamp(v + a * dt, 2.5, 34); this.lean = this.w * v / 9.81
  }
}
// where a good rider would steer: used by the friends, by the first page and by the tests
export function pilot(r, road, lane, skill = 1) {
  const i = r.in, v = r.v, look = 6 + v * .55, k = road.kAt(r.s + v * .35); let worst = 99
  for (let d = 0; d < v * 2.6 + 12; d += 4) { const q = Math.abs(road.kAt(r.s + d)); if (q > .002) worst = Math.min(worst, Math.sqrt(Math.sqrt((6.2 * skill / q) ** 2 + 0) + 2 * 4.6 * Math.max(0, d - 6))) }
  const x = clamp(lane, -3.1, 3.1), aim = Math.atan2(x - r.x, look); i.steer = clamp((aim - r.psi) * 3.4 + k * v * .68 / Math.min(1.25, (r.sliding ? 13 : 7.6) / Math.max(v, 4)), -1, 1)
  i.slide = v > worst + (r.sliding ? -.6 : .5) ? 1 : 0; if (i.slide && Math.abs(k) < .004) r.dir = 1; i.tuck = worst > v + 5 && v < 25 * skill ? 1 : 0
}

export class Game {
  constructor(def, { friends = true } = {}) {
    this.road = new Road(def); this.def = def; this.p = new Rider(6, -1.7); this.t = 0; this.pts = 0; this.mul = 1; this.mulT = 0; this.ev = []; this.down = 0; this.safe = 0; this.done = false; this.falls = 0; this.top = 0; this.close = 0; this.slide = 0; this.slideBest = 0; this.slideAll = 0; this.past = [] ; this.chain = 0; this.fast = 0
    this.hist = []; this.ht = 0; const R = rnd(def.seed); this.cars = []
    // cars begin to move when the rider comes near, so the same road always plays the same way
    const L = this.road.len, n = def.cars; for (let j = 0; j < n; j++) { const q = R(), same = j % 3 === 1, kind = same ? (q < .6 ? 'truck' : q < .8 ? 'jeep' : 'bike') : q < .36 ? 'truck' : q < .56 ? 'van' : q < .74 ? 'jeep' : q < .88 ? 'bike' : 'bus', s0 = 190 + (L - 420) * (j + .2 + .6 * R()) / n
      this.cars.push({ id: j, kind, look: Math.floor(R() * 1000), dir: same ? 1 : -1, s: same ? s0 : s0 + 90, x: same ? -1.95 : 1.95, v: (same ? { truck: 7.5, jeep: 9.5, bike: 10 } : { truck: 9, van: 13, jeep: 12, bike: 13, bus: 10 })[kind], on: false, gap: 99, seen: false }) }
    // a herd that stands at the side and on half of the road
    const H = def.id === 'passu' ? [.47, 'yak', 4] : def.id === 'attabad' ? [.58, 'goat', 9] : [.63, 'goat', 11]; { let at = L * H[0]; for (let d = 0; d < 200; d++) if (Math.abs(this.road.kAt(at + d)) < .002 && Math.abs(this.road.kAt(at + d - 50)) < .006) { at += d; break } this.herd = at; for (let j = 0; j < H[2]; j++) this.cars.push({ id: 100 + j, kind: H[1], look: Math.floor(R() * 99), dir: 0, still: true, s: at + R() * (H[1] === 'yak' ? 16 : 12), x: 1.1 + j % 4 * (H[1] === 'yak' ? 1.3 : .9) + R() * .5, v: 0, turn: R() * 6.28, on: true, gap: 99 }) }
    this.cars = this.cars.filter((c) => c.still || Math.abs(c.s - this.herd) > 70)
    this.pals = friends ? [0, 1].map((j) => { const r = new Rider(17 + j * 9, j ? 1.2 : -2.2); r.id = j; r.skill = [.9, .99][j]; r.past = false; r.v = 7; return r }) : []
  }
  say(type, data = {}) { this.ev.push({ type, ...data }) }
  add(n, type, data) { const q = Math.round(n * this.mul / 10) * 10; this.pts += q; this.mul = Math.min(5, this.mul + (data?.up ?? .5)); this.mulT = 7; if (type) this.say(type, { ...data, pts: q }) }
  fall(why) { if (this.down || this.safe > 0 || this.done) return; this.falls++; this.pts = Math.max(0, this.pts - 300); this.down = 1.5; this.mul = 1; this.mulT = 0; this.slide = 0; this.say('fall', { why }) }
  step(dt) {
    const { p, road } = this; if (this.down) { this.t += dt; this.down -= dt; p.v = Math.max(0, p.v - 14 * dt); p.s += p.v * dt; p.beta *= .96; this.traffic(dt); this.friends(dt); if (this.down <= 0) { this.down = 0; const h = this.hist[Math.max(0, this.hist.length - 26)] || { s: 6, x: -1.7, v: 6 }; this.hist.length = Math.max(1, this.hist.length - 26); Object.assign(p, { s: h.s, x: clamp(h.x, -2.6, 2.6), v: clamp(h.v, 6, 13), psi: 0, w: 0, beta: 0, sliding: false, tuck: 0 }); this.safe = 2.4; this.say('back') } return }
    if (!this.done) this.t += dt; this.safe = Math.max(0, this.safe - dt)
    // at the chai stop the board turns across and stops in front of the bench
    if (this.done) { const D = road.len - 1 - p.s, a = Math.max(1.6, p.v * p.v / (2 * Math.max(.6, D))); p.v = Math.max(0, p.v - a * dt); if (D > 3 && p.v < 2) p.v = 2; this.rest = p.v; p.s += p.v * dt; p.x += (-1.7 - p.x) * Math.min(1, dt * 1.2); p.sliding = p.v > 4; p.beta = to(p.beta, p.sliding ? p.dir * 1.2 : 0, 4 * dt); p.psi *= Math.exp(-3 * dt); p.tuck = to(p.tuck, 0, 3 * dt); p.w = p.lean = 0; this.traffic(dt); this.friends(dt); return }
    const was = p.sliding; p.move(road, dt); this.top = Math.max(this.top, p.v)
    if ((this.ht += dt) > .1) { this.ht = 0; this.hist.push({ s: p.s, x: p.x, v: p.v }); if (this.hist.length > 90) this.hist.shift() }
    // points: long slides, high speed in the tuck, close passes, overtaking friends. Each one raises the multiplier for a while
    if (p.sliding && p.v > 7) { this.slide += p.v * dt * Math.abs(Math.sin(p.beta)); this.slideAll += p.v * dt } else if (was && !p.sliding || this.slide && !p.sliding) { if (this.slide > 7) { this.slideBest = Math.max(this.slideBest, this.slide); this.add(this.slide * 14, 'slide', { m: Math.round(this.slide) }) } this.slide = 0 }
    if (p.v > 20.8 && p.tuck > .6) { this.fast += dt; if (this.fast > 2) { this.fast = 0; this.add(80, 'fast', { up: .1 }) } } else this.fast = Math.max(0, this.fast - dt)
    if (this.mulT > 0 && (this.mulT -= dt) <= 0) { this.mul = 1 }
    if (Math.abs(p.x) > EDGE) this.fall(p.x < 0 ? 'edge' : 'wall')
    this.traffic(dt); this.friends(dt)
    if (p.s >= road.len - 34) { this.done = true; if (this.slide > 7) this.add(this.slide * 14, 'slide', { m: Math.round(this.slide) }); this.slide = 0; this.say('end') }
  }
  traffic(dt) { const { p, road } = this
    for (const c of this.cars) {
      if (!c.still) { if (!c.on && c.s - p.s < (c.dir < 0 ? 260 : 190)) c.on = true; if (c.on) { let v = c.v; if (c.dir > 0) for (const o of this.cars) if (o !== c && o.dir > 0 && o.s > c.s && o.s - c.s < 16) v = Math.min(v, o.v); c.s += c.dir * v * dt } c.now = c.on ? c.v : 0 }
      const [hw, hl] = KIND[c.kind], ds = c.s - p.s; if (Math.abs(ds) > hl + 14) { if (ds < -40 || ds > 40) c.gap = 99; continue }
      const gap = Math.abs(c.x - p.x) - hw - .25; if (Math.abs(ds) < hl + .5) { if (gap < 0) { if (this.safe <= 0 && !this.down && !this.done) { c.seen = true; this.fall(c.kind) } } else c.gap = Math.min(c.gap, gap) }
      else if (c.gap < 90 && !c.seen && Math.sign(ds) < 0) { if (c.gap < 1.15 && !this.down && !this.done && p.v > 7) { c.seen = true; if (c.still ? !this.herdSeen : true) { if (c.still) this.herdSeen = true; this.close++; this.add(c.gap < .5 ? 350 : 200, 'close', { kind: c.kind, tight: c.gap < .5, side: Math.sign(c.x - p.x) }) } } c.gap = 99 }
    } }
  friends(dt) { const { p, road } = this
    for (const r of this.pals) { const ahead = r.s - p.s, lane = this.lane(r, r.id ? .6 : -2.3); if (r.s > road.len - 30) { r.v = Math.max(0, r.v - 7 * dt); r.in.slide = 0; r.in.steer = clamp((2.4 + r.id * 1.1 - r.x) * .2 - r.psi * 2, -1, 1); const v = r.v; r.move(road, dt); r.v = Math.min(v, r.v); if (v < .4) { r.v = 0 } continue }
      pilot(r, road, lane, r.skill); r.move(road, dt, ahead > 60 ? .45 : ahead < -45 ? 1.5 : ahead < -12 ? 1.12 : .92); if (ahead > 70) r.v = Math.min(r.v, Math.max(8, p.v * .9)); if (Math.abs(r.x) > 4.4) r.x = clamp(r.x, -4.4, 4.4)
      if (!r.past && ahead < -2.5 && !this.down && !this.done) { r.past = true; this.add(300, 'past', { id: r.id }) } else if (r.past && ahead > 14) r.past = false
    } }
  // a free line past everything ahead
  lane(r, like) { let best = like, cost = 1e9; for (let x = -3; x <= 3.01; x += .5) { let c = Math.abs(x - like) * .5 + Math.abs(x - r.x) * .35; for (const o of this.cars) { const [hw, hl] = KIND[o.kind], d = o.s - r.s; if (!(o.on || o.still) || d < -hl - 2 || d > 75 + (o.dir < 0 ? 45 : 0)) continue; const g = Math.abs(x - o.x) - hw - .3; if (g < .35) c += (g < .05 ? 60 : 14) * (1.3 - d / 130) } if (c < cost) { cost = c; best = x } } return best }
  result() { const g = [['end', true], ['points', this.pts >= this.def.points], ['clean', this.falls === 0]]; return { goals: g, stars: g.filter((a) => a[1]).length } }
}
