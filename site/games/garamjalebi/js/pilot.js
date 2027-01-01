// the autopilot for tests: the same keys as a person. It looks where everything will be when it gets there, picks a free line, and brakes when there is none
import * as K from './route.js'
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export function pilot(R, skill = 1) {
  const r = R.r, k = R.keys, w = K.half(r.s); k.horn = 0
  if (R.done) { k.steer = k.gas = 0; return }
  const lanes = [], wd = R.wide || 0, ln = r.hl - .85; for (let t = -w + .45 + wd; t <= w - .4 - wd; t += .2) lanes.push({ t, cost: Math.abs(t + (K.CITY ? 0 : 1.3)) * (K.CITY ? .1 : .35) + Math.abs(t - r.t) * .5, room: 1e9 })
  for (const o of R.traffic.items) {
    if (!o.on || o.gone || o.soft || o.far) continue
    const hl = (o.side ? o.hw : o.hl) + ln, hw = (o.side ? o.hl : o.hw) + .3 + .4 + wd, ds = o.s - r.s; if (ds < -hl - 1.2 || ds > 90) continue
    if (ds < 38 && o.horn) k.horn = 1
    const vs = o.side ? 0 : o.v; if (K.CITY && o.side && o.v < .9) continue; const close = Math.max(.5, r.v - vs), a = Math.max(0, (ds - hl - 1.4) / close), b = Math.max(0, (ds + hl + 1.2) / close); if (a > 3.6) continue
    const f = o.side ? (o.horn && (o.aside || ds < 42) ? 2.7 : .75) : 1, t0 = o.t + o.side * f * a * (o.horn ? .75 : 1), t1 = o.t + o.side * f * Math.min(b, a + 1.5), hm = K.CITY && !o.side && ds < 25 ? K.clamp(o.home, o.t - 1.2, o.t + 1.2) : t0, lo = Math.min(t0, t1, hm) - hw, hi = Math.max(t0, t1, hm) + hw
    for (const l of lanes) if (l.t > lo && l.t < hi) { l.cost += 40 / (1 + a); l.room = Math.min(l.room, ds - hl - 1.6) } else if (l.t > lo - .3 && l.t < hi + .3) l.cost += .6
  }
  for (const h of R.holes) if (h.s > r.s + 1 && h.s < r.s + 30) for (const l of lanes) if (Math.abs(Math.abs(l.t - h.t) - wd) < h.r + .3) l.cost += 14
  // a hungry test rider stops for fresh food
  const shop = R.hungry && R.sweets < 10 ? R.stalls.next(r.s) : null, left = shop ? shop.s - r.s : 1e9; if (left < 45) for (const l of lanes) l.cost += Math.max(0, l.t + w - wd - 1.6) * 6
  const best = lanes.reduce((a, b) => (b.cost < a.cost ? b : a)), reach = Math.max(5, r.v * .62)
  const turn = wrap(K.heading(Math.min(K.LEN - 1, r.s + 1.5 + r.v * .14)) - r.h) + Math.atan((best.t - r.t) / reach)
  k.steer = K.clamp(turn * 4.2, -1, 1)
  let most = 26 * skill; for (let q = 0; q < r.v * 2.6 + 6; q += 2) most = Math.min(most, Math.sqrt(7.2 / Math.max(Math.abs(K.curve(Math.min(r.s + q, K.LEN - 1))), 1e-4) + 11 * q))
  if (best.room < 1e8) most = Math.min(most, Math.sqrt(Math.max(0, 12 * (best.room - 1))))
  for (const b of R.bumps) if (b.s > r.s && b.s - r.s < 40) most = Math.min(most, Math.sqrt(75 + 11 * (b.s - r.s)))
  if (K.CITY && !R.rude) for (const l of R.traffic.lights) { const d = l.s - 1 - r.s; if (d > -1 && d < 70 && (l.state === 'red' && l.on || l.state === 'yellow' && d > 9)) most = Math.min(most, Math.sqrt(Math.max(0, 11 * (d - .6)))) }
  if (left < 70) most = Math.min(most, Math.sqrt(60 + 10 * Math.max(0, left - 5)))
  k.brake = r.v > most + .4 ? 1 : 0; k.gas = !k.brake && r.v < most ? 1 : 0
}
