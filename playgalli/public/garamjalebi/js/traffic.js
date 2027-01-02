// WHAT IS ON THE ROAD: every meeting is written down here, so each trip is the same for everybody and can be learned. No three.js.
import * as K from './route.js'
import * as LHR from './lahore.js'
const { clamp } = K
// half length, half width, what the horn does: 1 moves aside, 0 does not care
export const KIND = {
  rickshaw: { hl: 1.35, hw: .68, horn: 1 }, truck: { hl: 3.9, hw: 1.2, horn: 0 }, tractor: { hl: 3.9, hw: 1.15, horn: 0 }, car: { hl: 1.7, hw: .75, horn: 1 }, dodhi: { hl: 1, hw: .5, horn: 1 }, cycle: { hl: .9, hw: .32, horn: 1 },
  cart: { hl: 2.3, hw: .85, horn: 0 }, buffalo: { hl: 1.15, hw: .42, horn: 0, animal: 1 }, goat: { hl: .5, hw: .22, horn: 1, animal: 1 }, camel: { hl: 1.3, hw: .45, horn: 0, animal: 1 }, caravan: { hl: 2.3, hw: .6, horn: 0, animal: 1 }, bus: { hl: 4.5, hw: 1.2, horn: 0 }, van: { hl: 2.35, hw: .85, horn: 1 }, hen: { hl: .2, hw: .15, horn: 1, soft: 1, animal: 1 }, man: { hl: .25, hw: .28, horn: 1, animal: 1 },
}
const L = -1.45, R = 1.45, z = (n) => K.zone(n)?.a ?? 0, C = z('canal'), F = K.zone('after')?.b ?? 0, V = z('village'), A = z('avenue')
// [kind, metre where you meet it, side t, speed along the road (- = towards you), sideways speed]
const same = (k, s, v, t = L) => [k, s, t, v, 0], meet = (k, s, v, t = R) => [k, s, t, -v, 0], cross = (k, s, t, v) => [k, s, t, 0, v]
const herd = (k, s, n, gap, v, from) => Array.from({ length: n }, (_, i) => cross(k, s + (i % 2) * 1.5 + i * .9, from + Math.sign(from) * i * gap, -Math.sign(from) * v))
// buffaloes on the way home in the evening, as at Sehti: they fill the other half of the road and the sand, a man walks behind
const drive = (s) => [[0, 1.2], [2.2, 2.6], [3.4, 1.0], [5.6, 1.9], [7.2, 3.9], [9.4, 1.2], [10.6, 3.2]].map(([d, t], i) => meet('buffalo', s + d, .8 + .02 * i, t)).concat([meet('man', s + 13.5, .85, 2.2)])
const VILLAGE = [
  { name: 'Chai with guests', ur: 'مہمانوں کی چائے', art: 'chai', sub: 'Easy', about: 'Mehmaan, guests, have come to Sehti. The chai is on the stove and only the jalebi are missing.', road: 'Afternoon, quiet roads.', go: 'The mehmaan are waiting. Chalo!', open: false, mud: false, warm: 192, items: [same('cycle', 75, 3), meet('rickshaw', 150, 6), same('caravan', 262, 1.3, -2.45), ...herd('hen', 200, 5, .9, 1.1, -3), meet('dodhi', C + 70, 11), same('cart', C + 170, 2.2), meet('bus', C + 300, 8), ...herd('goat', F + 60, 5, 1.1, .9, 4), same('tractor', F + 190, 5), meet('van', F + 300, 11), cross('hen', V + 30, -2.5, .9), cross('hen', V + 32, -3, 1), same('cycle', V + 110, 3), ...herd('buffalo', V + 200, 2, 3, .5, -3), meet('truck', A + 90, 9), same('rickshaw', A + 190, 8), meet('tractor', A + 330, 6), same('cycle', A + 405, 3), ...drive(A + 455)] },
  { name: 'Mehndi night', ur: 'مہندی کی رات', art: 'mehndi', sub: 'Medium', about: 'The henna is mixed and the dhol has started. No mehndi without something sweet.', road: 'Busy road, broken bridge.', go: 'The dhol has started. Chalo!', open: true, mud: false, warm: 182, items: [same('rickshaw', 60, 5), meet('cycle', 85, 3), ...herd('hen', 120, 5, .8, 1.2, 3), meet('rickshaw', 155, 6), same('caravan', 230, 1.3, -2.45), meet('car', 270, 9), meet('bus', C + 60, 9), same('tractor', C + 110, 5.5), meet('dodhi', C + 190, 12), ...herd('goat', C + 270, 7, .9, .9, -4), meet('rickshaw', C + 360, 8), same('dodhi', F + 40, 10), ...herd('buffalo', F + 90, 3, 2.6, .55, 4), meet('tractor', F + 190, 6), same('truck', F + 260, 9), meet('van', F + 330, 12), same('cycle', V - 30, 3), ...herd('hen', V + 30, 4, .8, 1.1, 3), meet('rickshaw', V + 85, 5), same('cart', V + 130, 2), ...herd('goat', V + 215, 4, 1, .9, 3.5), meet('bus', A + 50, 10), same('car', A + 110, 10), ...herd('camel', A + 190, 2, 4, .7, -4), meet('dodhi', A + 270, 12), same('cart', A + 340, 2.2), meet('rickshaw', A + 400, 8), ...drive(A + 458)] },
  { name: 'Winter dhund', ur: 'دھند کی صبح', art: 'dhund', sub: 'Hard', about: 'Dhund, thick winter fog. At home there is hot milk, waiting for your jalebi.', road: 'You see little, and there is mud.', go: 'Slowly in the dhund. Chalo!', open: true, mud: true, warm: 177, items: [same('cycle', 55, 3), meet('dodhi', 80, 8), same('dodhi', 110, 8), ...herd('hen', 135, 6, .7, 1.2, -3), meet('rickshaw', 190, 7), same('caravan', 250, 1.3, -2.45), meet('dodhi', 300, 11), same('cycle', C + 40, 3), meet('dodhi', C + 95, 13), ...herd('buffalo', C + 150, 3, 2.6, .5, -4), meet('bus', C + 240, 10), same('cart', C + 280, 2.2), meet('tractor', C + 370, 6), same('rickshaw', F + 40, 7), ...herd('goat', F + 85, 8, .8, .9, 4), meet('dodhi', F + 150, 13), same('tractor', F + 205, 5), meet('truck', F + 290, 10), same('dodhi', F + 340, 9), ...herd('buffalo', V + 25, 2, 3, .5, 3), meet('rickshaw', V + 85, 6), meet('cycle', V + 135, 3), same('cart', V + 175, 2), ...herd('hen', V + 225, 5, .8, 1.2, 3), meet('dodhi', A + 40, 13), same('truck', A + 105, 8), meet('van', A + 150, 11), ...herd('camel', A + 215, 2, 4, .7, 4), meet('truck', A + 290, 9), same('tractor', A + 345, 5), meet('dodhi', A + 395, 13), ...drive(A + 455)] },
]
// potholes [metre, side, radius], speed breakers [metre], mud [from, to, side, half width]
const HOLES = K.CITY ? LHR.HOLES : [[128, -1.6, .5], [215, .6, .5], [C + 45, -1.2, .6], [C + 130, 1.2, .55], [C + 222, -1.8, .6], [C + 330, -.4, .6], [F + 25, -1.3, .55], [F + 130, .8, .6], [F + 235, -1.6, .6], [F + 330, -1, .55], [V - 20, .9, .5], [A + 30, -1.4, .55], [A + 145, -.9, .6], [A + 240, 1.1, .55], [A + 325, -1.3, .55], [A + 435, .7, .55]]
export const BUMPS = K.CITY ? LHR.BUMPS : [V + 8, V + 218], TRIPS = K.CITY ? LHR.TRIPS : VILLAGE
export const holes = (n) => HOLES.filter((_, i) => n > 0 || i % 2 === 1), mud = (n) => TRIPS[n].mud ? [[C + 105, C + 119, -1.2, 1.3], [F + 165, F + 182, .9, 1.5], [V + 92, V + 104, -1, 1.2], [A + 165, A + 180, -.8, 1.5]] : []

class Road {
  constructor(n) { this.items = TRIPS[n].items.map(([kind, s, t, v, side], i) => ({ kind, ...KIND[kind], id: i, meet: s, s: 0, t, home: t, v: 0, full: v, side, on: false, gone: false, aside: 0, phase: i * 1.7, passed: false, look: 0, hit: false })) }
  update(dt, r, horn) {
    for (const o of this.items) {
      if (o.gone) continue
      if (!o.on) {
        // it starts so that the two of you meet where it is written, whatever your speed is
        const speed = Math.max(r.v, 8), far = o.full < 0 ? 190 : o.side ? 62 : 120
        if (o.meet - r.s > far * (o.side ? speed / 16 : 1)) continue
        o.on = true; o.v = o.full; o.s = o.side ? o.meet : clamp(o.meet + o.full * (o.meet - r.s) / speed * (o.full < 0 ? -1 : -.0), r.s + 30, K.LEN - 5)
      }
      const ahead = o.s - r.s
      if (ahead < -70 || o.s < 2 || Math.abs(o.t) > 30) { o.gone = true; continue }
      if (o.s > K.FINISH - 75 && o.full > 0 && !o.side) { o.t -= dt * 5; o.s += o.v * dt * .6; continue }
      if (o.hit) { o.v *= Math.exp(-3 * dt); continue }
      if (horn && ahead > 0 && ahead < 42) { if (o.horn) o.aside = Math.min(1, o.aside + dt * 4); o.look = 1 }
      o.phase += dt
      const w = K.half(o.s)
      if (o.side) {
        const fast = o.horn && o.aside ? 1 + 2.6 * o.aside : 1; if (Math.abs(o.t) > w + 1.6 && Math.sign(o.t) === Math.sign(o.side)) { o.s += (o.id % 3 - 1) * .2 * dt; continue }
        o.t += o.side * fast * dt * (.75 + .25 * Math.sin(o.phase * 1.3))
      } else {
        // keep off the one in front, and off the bike if it stands in the way
        let slow = 1; for (const p of this.items) if (p !== o && p.on && !p.gone && Math.sign(p.full || 1) === Math.sign(o.full) && !p.side) { const d = (p.s - o.s) * Math.sign(o.full) - p.hl - o.hl; if (d > 0 && d < 9 && Math.abs(p.t - o.t) < 1.2) slow = Math.min(slow, clamp((d - 3) / 6, 0, 1) * Math.abs(p.v / o.full) + clamp((d - 7) / 2, 0, 1)) }
        for (const p of this.items) if (p.side && p.on && !p.gone && Math.abs(p.t - o.t) < o.hw + p.hw + .5) { const d = (p.s - o.s) * Math.sign(o.full) - o.hl; if (d > 0 && d < 12) slow = Math.min(slow, clamp((d - 2) / 9, 0, 1)) }
        { const back = o.full > 0, d = (back ? r.s - o.s : o.s - r.s) - r.hl - o.hl; if (d > -.5 && d < 11 && (back || r.v < 1.5) && !r.down && Math.abs(r.t - o.t) < o.hw + r.hw + .35) { const s1 = clamp((d - 1.2) / 8, 0, 1); slow = Math.min(slow, back ? Math.max(s1, clamp(r.v / o.full, 0, 1)) : s1) } } // nobody runs into who stands or backs up
        o.v += (o.full * Math.min(slow, 1) * (Math.abs(K.curve(o.s)) > .012 ? .75 : 1) - o.v) * (1 - Math.exp(-3 * dt)); o.s += o.v * dt
        const want = o.home * (w / 2.9) + (o.aside ? Math.sign(o.home) * (w + .5 - Math.abs(o.home)) * o.aside : 0); o.t += (want - o.t) * (1 - Math.exp(-2.6 * dt)); o.aside = Math.max(0, o.aside - dt * .22)
      }
    }
  }
}
export const Traffic = K.CITY ? LHR.Traffic : Road
