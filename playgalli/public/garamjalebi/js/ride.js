// THE RIDE: all rules and all movement. No three.js, so node can play the whole game without a picture (tests/ride.mjs).
import * as K from './route.js'
import { Traffic, TRIPS, BUMPS, holes, mud } from './traffic.js'
import { Police } from './lahore.js'
import { Stalls } from './stall.js'
import { PINDS } from './stops.js'
const { clamp, smooth, mix } = K, ease = (rate, dt) => 1 - Math.exp(-rate * dt), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const T = { step: 1 / 240, g: 9.81, pull: 5.4, top: 29, brake: 8.6, drag: .0022, roll: .3, grip: 10.4, lean: .84, key: 21, flip: 28, hard: 13, hw: .3, hl: .85, time: 1, low: 0, rev: 2.4, circle: 2.9 }, SWEETS = 12
// how the village takes it: 2 dances, 1 waves, 0 is angry
export const mood = (n) => n >= 9 ? 2 : n >= 4 ? 1 : 0
export const GOAL = { 1: [6, .78], 2: [9, .62] } // jalebi and share of the warm time for one star more

export class Ride {
  constructor(event = () => {}) { this.event = event; this.keys = { gas: 0, brake: 0, steer: 0, horn: 0 }; this.r = { x: 0, y: 0, z: 0, h: 0, pitch: 0, lean: 0, v: 0, vx: 0, vy: 0, vz: 0, s: 0, t: 0, air: 0, airT: 0, dive: 0, wheel: 0, down: 0, slip: 0, side: 1 }; this.ride({}) ; this.start(0) }
  ride(bike) { this.b = { ...T, soft: 0, ...bike }; this.r.hw = this.b.hw; this.r.hl = this.b.hl; this.wide = this.b.hw - T.hw } // what is different on each motorbike
  start(trip) {
    this.trip = trip; this.rule = { ...TRIPS[trip], warm: TRIPS[trip].warm * this.b.time, open: TRIPS[trip].open && !this.b.low }; this.traffic = new Traffic(trip); this.holes = holes(trip).map(([s, t, r]) => ({ s, t, r })); this.bumps = BUMPS.map((s) => ({ s })); this.mud = mud(trip)
    this.police = K.CITY ? new Police((n, d) => this.event(n, d)) : null; this.stalls = new Stalls((n, d) => this.event(n, d)); this.time = 0; this.falls = 0; this.close = 0; this.sweets = SWEETS; this.done = false; this.safe = 0; this.sore = 0; this.reset(K.START, 0)
  }
  get warm() { return clamp(1 - this.time / this.rule.warm, 0, 1) }
  get stars() { const time = this.time, most = 3 - Math.min(2, this.police?.fines ?? 0); return Math.min(most,  !this.done ? 0 : this.sweets >= GOAL[2][0] && time <= this.rule.warm * GOAL[2][1] ? 3 : this.sweets >= GOAL[1][0] && time <= this.rule.warm * GOAL[1][1] ? 2 : 1) }
  reset(s, v) {
    const p = K.at(s, -1.2); Object.assign(this.r, { x: p.x, y: K.axisY(s), z: p.z, h: p.h, pitch: Math.atan(K.slope(s)), lean: 0, v, s, t: -1.2, air: 0, airT: 0, dive: 0, down: 0, slip: 0, vx: Math.sin(p.h) * v, vz: -Math.cos(p.h) * v, vy: 0 })
    this.stick = this.stickV = this.yaw = this.leanV = this.wait = 0
  }
  lose(n, why) { n = Math.min(n, this.sweets); if (this.done) return; this.sweets -= n; this.event('lose', { n, why }) }
  fall(why, side = 1) { const r = this.r; if (r.down || this.done) return; this.falls++; r.down = why === 'splash' ? .9 : 1.25; r.side = side; this.why = why; this.fallV = r.v; this.event(why === 'splash' ? 'splash' : 'crash', why); this.lose(why === 'splash' ? 3 : 2, why) }
  up() { let s = this.r.s; if (this.rule.open && s > K.GAP.a - 26 && s < K.GAP.b + 3) s = this.why === 'splash' ? K.GAP.b + 5 : K.GAP.a - 40; this.reset(clamp(s, K.START, K.LEN - 30), 7); this.safe = 2.2; this.event('up') }
  // the last village or place on the way, and going back to it. The clock goes on and the tray stays as it is
  get last() { let q = PINDS[0]; for (const o of PINDS) if (o.s < this.r.s - 15) q = o; return q }
  home() { if (this.done || this.r.down || this.police?.hold) return false; this.reset(clamp(this.last.s, K.START, K.LEN - 30), 0); this.safe = 2.2; this.event('up'); return true }
  update(dt) { dt = Math.min(dt, .1); const n = Math.max(1, Math.round(dt / T.step)); this.traffic.update(dt, this.r, this.keys.horn); for (let i = 0; i < n; i++) this.step(dt / n); this.police?.update(dt, this); this.stalls.update(dt, this, SWEETS); if (!this.r.down) this.meet() }
  step(dt) {
    const r = this.r, k = this.police?.hold ? { gas: 0, brake: 0, steer: 0 } : this.keys
    if (!this.done && (this.time > 0 || Math.abs(r.v) > .3 || k.gas)) this.time += dt
    this.safe = Math.max(0, this.safe - dt); this.sore = Math.max(0, this.sore - dt)
    if (r.down) { r.down -= dt; const f = ease(this.why === 'splash' ? 3 : 2.1, dt); r.v -= r.v * f; r.x += Math.sin(r.h) * r.v * dt; r.z -= Math.cos(r.h) * r.v * dt; this.place(); const m = K.room(r.s) - .3; if (Math.abs(r.t) > m) { const p = K.at(r.s, clamp(r.t, -m, m)); r.x = p.x; r.z = p.z } const fl = this.why === 'splash' ? K.WATER - .5 : this.floor(); r.vy -= T.g * dt; r.y = Math.max(fl, r.y + r.vy * dt); if (r.y === fl) r.vy = 0; if (r.down <= 0) { r.down = 0; this.up() } return }
    // a key is 0 or 1, a hand is not: a damped spring in between
    const want = this.done ? 0 : clamp(k.steer, -1, 1), w = !want || Math.sign(want) === Math.sign(this.stick) ? this.b.key : this.b.flip
    this.stickV += (w * w * (want - this.stick) - 2 * w * this.stickV) * dt; this.stick = clamp(this.stick + this.stickV * dt, -1, 1)
    if (!r.air) {
      const th = Math.atan(this.grade()), off = Math.max(0, Math.abs(r.t) - K.half(r.s)); r.pitch += (th - r.pitch) * ease(20, dt)
      const slick = this.mud.some(([a, b, t, h]) => r.s > a && r.s < b && Math.abs(r.t - t) < h); r.slip += ((slick ? 1 : 0) - r.slip) * ease(slick ? 9 : 3, dt)
      let a = -T.g * Math.sin(th) - T.drag * r.v * r.v - Math.min(r.v * 4, T.roll + smooth(0, 1.4, off) * 4.6)
      if (k.gas && !this.done) a += k.gas * this.b.pull * clamp(1.06 - (r.v / this.b.top) ** 1.6, 0, 1)
      if (k.brake || this.done) a -= Math.min(this.b.brake * (this.done ? .7 : k.brake) * (this.done ? 1 : 1 - .45 * r.slip), r.v / dt)
      if (!k.gas && !k.brake) a -= Math.min(1.1, r.v * 2)
      // backwards: keep braking when it stands still. Letting go stops it, riding on takes it forward again
      const back = k.brake && !k.gas && !this.done; this.wait = back && r.v < .05 ? this.wait + dt : 0
      if (r.v < 0 || this.wait > .22) {
        const v0 = r.v, to = back ? -this.b.rev * k.brake : 0; r.v = r.v > to ? Math.max(to, r.v - this.b.rev * 1.1 * dt) : Math.min(to, r.v + (k.gas ? 11 : 7) * dt); a = (r.v - v0) / dt
        const g = K.GAP; if (r.v < 0 && (r.s < 4 + r.hl || (this.rule.open && r.s > g.a && r.s - r.hl < g.b + .6))) r.v = 0
        r.dive += (clamp(-a / T.brake, -.5, 1) - r.dive) * ease(7, dt)
      } else { r.dive += (clamp(-a / T.brake, -.5, 1) - r.dive) * ease(7, dt); r.v = Math.max(0, r.v + a * dt) }
      // the lean makes the turn. Without a key the bike settles along the road, a little towards our own side
      const limit = Math.min(T.g * Math.tan(T.lean * smooth(0, 5, r.v) + .12), T.grip * (1 - .5 * r.slip)), turn = wrap(K.heading(r.s) - r.h), free = 1 - Math.min(1, Math.abs(this.stick) * 4)
      const most = limit / Math.max(r.v, 1), hold = Math.min(2, most * .95) // let go, and it straightens up at once
      const yaw = (r.v < 0 ? this.stick * r.v / (this.b.circle * 1.25) + K.curve(r.s) * r.v + clamp(turn * 1.3, -.5, .5) * free * smooth(.3, 1.5, -r.v) : this.stick * Math.min(most, r.v / this.b.circle) + K.curve(r.s) * r.v * mix(.42, .9, free) + clamp(turn * 3.6, -hold, hold) * free * smooth(.5, 4, r.v)) + Math.sin(this.time * 7) * .22 * r.slip
      this.yaw += (yaw - this.yaw) * ease(13 - 8 * r.slip, dt); r.h += this.yaw * dt
      this.leanV += (169 * (clamp(Math.atan(this.yaw * r.v / T.g), -.95, .95) - r.lean) - 26 * this.leanV) * dt; r.lean += this.leanV * dt
      const flat = r.v * Math.cos(th), vy = r.v * Math.sin(th); r.vx = Math.sin(r.h) * flat; r.vz = -Math.cos(r.h) * flat
      const s0 = r.s; r.x += r.vx * dt; r.z += r.vz * dt; this.place(); this.edge()
      const floor = this.floor(), free_ = r.y + (vy - T.g * dt) * dt
      if (free_ > floor + .04 && r.v > 4) { r.vy = vy; this.lift() } else { r.y = r.v < 4 ? Math.max(floor, r.y - 6 * dt) : floor; r.vy = vy; if (!K.CITY && floor < 0 && r.y < K.WATER - .2 && r.s > K.GAP.a && r.s < K.GAP.b) return this.fall('splash') }
      for (const h of this.holes) if (!h.hit && s0 < h.s && r.s >= h.s && Math.abs(Math.abs(r.t - h.t) - this.wide) < h.r + (this.wide ? .02 : .12)) { h.hit = true; r.dive = .9; if (r.v > 8 + this.b.soft) this.lose(1, 'hole'); this.event('jolt', 1) }
      for (const b of this.bumps) if (!b.hit && s0 < b.s && r.s >= b.s) { b.hit = true; if (r.v > 9.5 + this.b.soft * .4) { r.vy = Math.max(r.vy, 1.1 + r.v * .07); this.lift(); this.lose(1, 'bump') } this.event('jolt', r.v / 15) }
    } else {
      r.airT += dt; r.vy -= T.g * dt
      const p = K.at(r.s), side = this.stick * 3.4, help = Math.abs(this.stick) < .3 ? -(r.vx * Math.cos(p.h) + r.vz * Math.sin(p.h)) * 1.1 : 0
      r.vx += Math.cos(p.h) * (side + help) * dt; r.vz += Math.sin(p.h) * (side + help) * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; this.place(); this.edge()
      const vh = Math.hypot(r.vx, r.vz), floor = this.floor(); r.h += wrap(Math.atan2(r.vx, -r.vz) - r.h) * ease(3, dt); r.lean += (this.stick * .25 - r.lean) * ease(4, dt); r.pitch += (Math.atan2(r.vy, vh) * .6 - r.pitch) * ease(4, dt)
      if (r.y <= floor) {
        const th = Math.atan(this.grade()), hit = vh * Math.sin(th) - r.vy * Math.cos(th)
        if ((floor < K.WATER && !K.CITY) || floor - r.y > .7) { r.y = Math.min(r.y, floor); return this.fall('splash') }
        r.y = floor; r.air = 0; r.v = Math.max(0, vh * Math.cos(th) + r.vy * Math.sin(th)); this.yaw = 0; r.dive = clamp(hit / 6, 0, 1); if (r.airT > .16) this.event('land', hit); if (hit > 6.5) this.lose(1, 'land')
      }
    }
    r.wheel += r.v * dt / .31
    if (!this.done && r.s >= K.FINISH && !r.air) { this.done = true; this.event('finish', this.time) }
  }
  // walls and hedges: a light touch scrapes, a straight hit throws you off
  edge() {
    const r = this.r, m = K.room(r.s) - this.wide; if (Math.abs(r.t) <= m) return
    const sg = Math.sign(r.t), into = r.v * Math.sin(wrap(r.h - K.heading(r.s))) * sg, soft = !K.CITY && !['bazaar', 'village', 'home', 'bridge'].includes(K.place(r.s)), p = K.at(r.s, sg * m)
    if (into > (soft ? 8.5 : 6.5) && !this.safe) { r.x = p.x; r.z = p.z; r.t = sg * m; return this.fall('wall', sg) }
    r.x = p.x; r.z = p.z; r.t = sg * m; if (into > 0) r.h -= sg * Math.min(.5, into / Math.max(r.v, 3)) * .9; r.v *= .9985; if (into > 1.6 && !this.sore) { this.sore = 1.4; r.v *= .85; this.event('scrape', sg); if (!soft) this.lose(1, 'wall') }
  }
  meet() {
    const r = this.r; if (this.done) return
    for (const o of this.traffic.items) {
      if (!o.on || o.gone || o.hit) continue
      const hl = o.side ? o.hw : o.hl, hw = o.side ? o.hl : o.hw, ds = o.s - r.s, dt = o.t - r.t, gapS = Math.abs(ds) - hl - r.hl, gapT = Math.abs(dt) - hw - r.hw
      if (gapS < 0 && gapT < 0 && !(r.air && r.y > K.axisY(r.s) + 1.3)) {
        if (o.soft) { o.hit = true; this.event('cluck', o); continue }
        if (this.safe || this.police?.hold) continue
        const speed = Math.abs(r.v - (o.side ? 0 : o.v))
        if (r.v < 0 && ds < 0) { r.v = 0; if (!this.sore) { this.sore = 1.2; this.event('jolt', .3) } continue } // backing up to somebody only stops you
        if (gapT > -.24 && !o.side) { if (!this.sore) { this.sore = 1.2; r.v *= .9; if (!K.CITY || speed > 5) this.lose(1, 'brush'); this.event('scrape', Math.sign(dt)); if (K.CITY) o.home = o.t + Math.sign(dt) * 1.1 } r.h -= Math.sign(dt) * .02 }
        else if (K.CITY && !o.side && (ds < 0 || speed < 7)) { const a = K.heading(r.s), q = -(Math.sign(dt) || 1) * .02; r.x += Math.cos(a) * q; r.z += Math.sin(a) * q; if (ds > .6) r.v = Math.max(0, Math.min(r.v, Math.max(0, o.v) - .4)); if (!this.sore) { this.sore = 1.2; this.event('jolt', .4) } }
        else if (speed < 4.5 || r.v < .8) { // slow, or standing or backing up yourself: a bump and no fall
          r.v = Math.max(0, Math.min(r.v, (o.side ? 0 : Math.max(0, o.v)) - .4)); if (!this.sore) { this.sore = 1.2; this.event('jolt', .4) } }
        else { if (!o.animal) o.hit = o.full < 0; this.fall('traffic', -Math.sign(dt) || 1) }
      } else if (!o.passed && ds < -hl) { o.passed = true; if (gapT < (K.CITY ? .4 : .75) && r.v > 9 && (!K.CITY || r.v - (o.side ? 0 : o.v) > 6) && !o.far && !o.soft && !this.safe) { this.close++; this.event('close', o) } }
    }
  }
  lift() { const r = this.r; r.air = 1; r.airT = 0; this.event('lift') }
  place() { const l = K.locate(this.r.x, this.r.z, this.r.s); this.r.s = l.s; this.r.t = l.t }
  floor() { const r = this.r, g = K.GAP; if (r.s > g.a && r.s < g.b) return this.rule.open ? -.3 : mix(K.axisY(g.a), K.axisY(g.b), (r.s - g.a) / (g.b - g.a)); return Math.abs(r.t) < K.half(r.s) ? K.axisY(r.s) : K.ground(r.x, r.z, { s: r.s, t: r.t, d: Math.abs(r.t) }) }
  grade() { const r = this.r, g = K.GAP, c = Math.cos(wrap(r.h - K.heading(r.s))); return (!this.rule.open && r.s > g.a && r.s < g.b ? (K.axisY(g.b) - K.axisY(g.a)) / (g.b - g.a) : K.slope(r.s)) * c }
}
