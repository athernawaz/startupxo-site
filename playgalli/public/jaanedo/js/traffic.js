// KARACHI TRAFFIC, without drawing. A fixed number of drivers lives around the bus: who falls far behind turns up again far ahead, so the road is always full.
// Everybody looks for the emptiest gap, brakes for whoever is in front, and now and then does what one does in Karachi: stops for a passenger, cuts in, or comes the wrong way.
// What keeps it fair: every narrow place leaves room for the bus, who cuts in always leaves time to brake, and nobody runs into a bus that stands still
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { abs, sin, sign, max, min, sqrt } = Math
// half width, half length, usual speed
export const KIND = { rickshaw: [.66, 1.35, 7.5], qingqi: [.66, 1.7, 6.5], moto: [.36, 1, 9.5], family: [.36, 1, 8], courier: [.36, 1, 11], car: [.82, 1.8, 9.5], van: [.9, 2.35, 9], loader: [.75, 1.9, 7.5], cart: [.9, 2.6, 2.6], truck: [1.2, 3.9, 6.5], citybus: [1.22, 4.95, 7], toofan: [1.06, 3.3, 13] }
const MIX = ['moto', 'rickshaw', 'car', 'moto', 'qingqi', 'van', 'family', 'car', 'moto', 'rickshaw', 'loader', 'courier', 'car', 'moto', 'rickshaw', 'citybus', 'family', 'car', 'moto', 'truck', 'qingqi', 'moto', 'van', 'rickshaw', 'car', 'courier', 'cart']
const TWO = { moto: 1, family: 1, courier: 1 }, HEAVY = { truck: 1, citybus: 1, toofan: 1 }, HW = 1.06, HL = 3.25, near_ = (g) => g.behind ? 190 : 65, far_ = (g) => g.behind ? -9 : 185
// narrow places. [kind, metres further, x]; the bus always fits through on one side
const KNOT = { truck: [['truck', 0, -.2], ['rickshaw', 19, -5.2]], vans: [['van', 0, -5], ['rickshaw', 5.5, -3.9], ['car', 12, -5.1]], carts: [['cart', 0, 4.9], ['loader', 8, 3.4], ['rickshaw', 42, -5.2], ['qingqi', 47, -4.9]] }
export const make = (g, kind, s, x) => { const [hw, hl, v] = KIND[kind], r = g.r; return { kind, two: !!TWO[kind], v, v0: v * (.74 + .3 * r()), s, x, x0: x, like: x, hw, hl, look: Math.floor(r() * 50), wob: 0, hit: 0, near: 0, ph: r() * 9, think: r() * .5, sit: 0, mood: 0, brake: 0 } }
// how far to the left and right one can drive here. Under and on the flyover everybody keeps their side
const edges = (road, c, s) => { const f = road.fly, k = f && s > f[0] - 45 && s < f[1] + 4; return k ? c.x > .2 ? [1.25 + c.hw, 6.1 - c.hw] : [-6 + c.hw, -.5 - c.hw] : [(c.wrong ? -7 : -6) + c.hw, 6.1 - c.hw] }
const open = (g, c, s, x, d = 1.5) => { for (const o of g.cars) if (o !== c && abs(o.s - s) < o.hl + c.hl + d && abs(o.x - x) < o.hw + c.hw + .15) return false; if (abs(g.b.s - s) < HL + c.hl + d + 2 && abs(g.b.x - x) < HW + c.hw + .3) return false; for (const o of g.screen || []) if (abs(o.s - s) < o.hl + c.hl + 2 && abs(o.x - x) < o.hw + c.hw) return false; for (const [a, b, l, r] of g.road.digs) if (s + c.hl > a - 2 && s - c.hl < b + 2 && x + c.hw > l - .3 && x - c.hw < r) return false; return true }
const put = (g, c, a, b) => { for (let i = 0; i < 7; i++) { const s = a + (b - a) * g.r(), f = g.road.fly, t = { ...c, s }, over = f && s > f[0] - 50 && s < f[1] + 6; t.x = over ? (!HEAVY[c.kind] && g.r() < .55 ? 2.2 + c.hw + g.r() * 1.5 : -2.1 - g.r() * 2.6) : 0; const [l, r] = edges(g.road, t, s), x = over ? clamp(t.x, l, r) : l + (r - l) * g.r(); if (open(g, c, s, x)) { c.s = s; c.x = c.x0 = c.like = x; c.v = c.v0 * .8 * (c.wrong ? -1 : 1); c.sit = c.mood = c.wob = 0; c.passed = false; return true } } return false }
export function fill(g) { g.floor = []; g.order = []
  const { def, road, b } = g, order = def.seed * 5, FAR = far_(g); g.cars = []; for (const [s, name] of g.behind ? [] : def.knots || []) for (const [kind, d, x] of KNOT[name]) { const c = make(g, kind, s + d, x); c.parked = true; c.v = c.v0 = 0; g.cars.push(c) }
  for (let i = 0; i < def.cars; i++) { const c = make(g, i % 4 === 3 ? ['moto', 'family', 'courier', 'moto'][(i >> 2) % 4] : MIX[(i + order) % MIX.length], 0, 0); if (!put(g, c, b.s + (g.behind ? -185 : i % 6 ? 12 : -60), b.s + FAR)) { c.s = -900; c.x = c.x0 = 0 } g.cars.push(c) }
  for (let i = 0; i < def.no; i++) { const c = make(g, TWO[MIX[i]] ? MIX[i] : 'moto', -900, -5); c.wrong = true; c.v0 = 5; c.v = -5; g.cars.push(c) } g.cutT = 9; g.stopT = 6; g.honkT = 2
}
// who drives near me: the list is in order along the road, so looking stops early
const round = (g, c, reach, f) => { const l = g.order, i = c.i ?? -1; if (i < 0 || l[i] !== c) { for (const o of l) if (o !== c && abs(o.s - c.s) < reach) f(o); return } for (let j = i + 1; j < l.length && l[j].s - c.s < reach; j++) f(l[j]); for (let j = i - 1; j >= 0 && c.s - l[j].s < reach; j--) f(l[j]) }
// metres of free road in front of c if it drove at x
function room(g, c, x, m, far = 45) {
  const dir = c.wrong ? -1 : 1; let q = far; const t = (s, X, hw, hl, v) => { if (abs(X - x) >= hw + c.hw + m) return; const d = dir * (s - c.s); if (d < -.2 * hl) return; const f = max(0, d - hl - c.hl) + clamp(dir * v, -4, 9) * 1.4; if (f < q) q = f }
  round(g, c, far + 8, (o) => t(o.s, o.x, o.hw, o.hl, o.v)); if (c !== g.b) { t(g.b.s, g.b.x, HW, HL, g.b.v); if (g.screen) for (const o of g.screen) t(o.s, o.x, o.hw, o.hl, g.b.v) } for (const p of g.floor) t(p.s, p.x, .5, .6, 0)
  for (const [a, b, l, r] of g.road.digs) if (b > c.s - 2 && a < c.s + far + 8) t((a + b) / 2, (l + r) / 2, (r - l) / 2, (b - a) / 2, 0); return q
}
// what stands still is seen from far away, so people change over in time
function dead(g, c, x) { const dir = c.wrong ? -1 : 1; let q = 0; const t = (s, X, hw, hl) => { const d = dir * (s - c.s) - hl - c.hl; if (d > -hl * 2 && d < 85 && abs(X - x) < hw + c.hw + .25) q = max(q, 24 * (1 - d / 95)) }; for (const o of g.cars) if (o.parked || o.mood > 0) t(o.s, o.x, o.hw, o.hl); for (const [a, b, l, r] of g.road.digs) t((a + b) / 2, (l + r) / 2, (r - l) / 2, (b - a) / 2); return q }
// is there somebody between here and there, right beside me?
function beside(g, c, x) { const a = min(c.x, x) - c.hw, e = max(c.x, x) + c.hw; let yes = false; round(g, c, 11, (o) => { if (abs(o.s - c.s) < o.hl + c.hl + .5 && o.x + o.hw > a && o.x - o.hw < e && !(abs(o.x - c.x) < .3)) yes = true }); if (yes) return true; if (c === g.b) return false; const b = g.b, d = c.s - b.s; return b.x + HW > a && b.x - HW < e && d < HL + c.hl + 2 + max(0, b.v - c.v) * 1.1 && d > -HL - c.hl - .5 }
// the best place across the road
export function gap(g, c, list, cost) { let best = c.x0 ?? c.x, top = -1e9; const m = c.two ? .12 : c.sit > 3 ? .08 : .25; for (const x of list) { let q = min(room(g, c, x, m), 40) - abs(x - c.x) * 1.3 - abs(x - (c.like ?? x)) * .4 - dead(g, c, x); if (cost) q -= cost(x); if (q > top && !(abs(x - c.x) > .3 && !(c.sit > 1.2) && beside(g, c, x))) { top = q; best = x } } return best }
function think(g, c) {
  const [l, r] = edges(g.road, c, c.s), list = [clamp(c.x0, l, r)], n = c.two ? 12 : 9; for (let i = 0; i <= n; i++) list.push(l + (r - l) * i / n); const q = g.zone; c.x0 = gap(g, c, list, q && c.s > q.s - 42 && c.s < q.s + 14 ? (x) => x < -1.6 ? 14 : 0 : null)
}
export function traffic(g, step) {
  g.lap = (g.lap || 0) + step; if (g.lap < 1 / 61) return; const dt = g.lap; g.lap = 0 // sixty times a second is enough
  const b = g.b, road = g.road, stop = g.stops.find((q) => q.s > b.s - 14), NEAR = near_(g), FAR = far_(g), people = g.P.filter((p) => ['run', 'slip', 'down'].includes(p.state)); g.floor = people.filter((p) => p.state !== 'down' || p.x > -6.6); const chosen = new Set(people.filter((p) => p.over).map((p) => p.over)); g.zone = stop && g.P.some((p) => p.state === 'wait' && p.stop === stop.i) ? stop : null
  g.order = g.cars.filter((c) => abs(c.s - b.s) < 320).sort((a, c) => a.s - c.s); g.order.forEach((c, i) => { c.i = i })
  // a slow bus that pushes its nose out, or blows its horn, is let in by whoever comes from behind
  const nose = b.v < 5 ? clamp(b.psi * 7 + b.in.steer * .7, -1.5, 1.5) : 0, loud = b.v < 7 && g.t - (g.tooted ?? -9) < 2.5 ? 1.2 : 0
  // and a bus that has run into a closed lane is let in without asking, on the side where the road is open
  let shut = 0; if (b.v < 4) { for (const [s0, s1, x0] of road.digs) if (b.x + HW > x0 - .1 && s0 - b.s > 0 && s0 - b.s < 22) shut = -1; for (const c of g.cars) if (c.parked && c.s - b.s > 0 && c.s - b.s < 20 + c.hl && abs(c.x - b.x) < c.hw + HW) shut = c.x > -1.5 && b.x < c.x + .4 ? -1 : 1 }
  const wave = (s) => { for (const [a, e, v] of road.def.crawl || []) if (s > a && s < e) return v * (.25 + 1.5 * max(0, .5 + .5 * sin(g.t * .6 + s * .05))); return 99 }
  for (const c of g.cars) {
    c.hit = max(0, c.hit - dt); c.near -= dt; c.wob *= 1 - 2 * dt; if (c.parked) { touch(g, c); continue } const d = c.s - b.s
    if (c.kind === 'toofan') g.rival(c, dt); else if (d < -NEAR || d > FAR + 22 || c.s > road.len + 70) { g.seat = (g.seat || 0) + 1; if (g.seat % 9 === 0) { if (c.wrong) put(g, c, b.s + 150, b.s + FAR + 10); else if (g.behind) put(g, c, b.s - 188, b.s - 130); else if (d < -NEAR || g.r() < .5) b.s + FAR - 20 < road.len + 60 && put(g, c, b.s + FAR - 20, b.s + FAR + 12); else put(g, c, b.s - NEAR + 2, b.s - NEAR + 22) } if (abs(c.s - b.s) > 400) continue }
    const dir = c.wrong ? -1 : 1, m = c.sit > 4 ? .06 : c.two ? .1 : .18; let v0 = c.v0
    // somebody waves at the side: a rickshaw stops for anybody, anywhere
    if (c.mood > 0) { c.mood -= dt; c.x0 = -5.3; if (c.x < -4.6) v0 = 0; else v0 = min(v0, 4) } else if (chosen.has(c)) v0 = max(v0, 9.5); else if ((c.think -= dt) <= 0 && c.kind !== 'toofan') { c.think = .3 + .35 * g.r(); if (c.cut > 0) c.cut -= .5; else think(g, c) }
    if (g.behind && d > 0) v0 = 14; v0 = min(v0, g.behind ? 99 : wave(c.s) * (c.two ? 1.6 : 1)); const [l, r] = edges(road, c, c.s + 4 * dir); c.x0 = clamp(c.x0, c.kind === 'toofan' ? -4.9 : l, r)
    // who is in front
    let free = 99, lead = 0; const sp = dir * c.v, see = (s, X, hw, hl, v) => { if (abs(X - c.x) >= hw + c.hw + m) return; const q = dir * (s - c.s) - hl - c.hl; if (q < -hl - c.hl * .6 || q > 40) return; const w = dir * v; if (q - (sp - w) * abs(sp - w) * .12 < free - (sp - lead) * abs(sp - lead) * .12) { free = q; lead = w } }
    round(g, c, 46, (o) => { if (!(o.wrong && !c.wrong && dir * (o.s - c.s) > 5)) { see(o.s, o.x, o.hw, o.hl, o.v); if (o.sit > 1 && abs(o.x0 - o.x) > .4 && dir * (o.s - c.s) > 1.5 && !(c.sit > 2.5)) see(o.s, o.x + clamp(o.x0 - o.x, -1.3, 1.3), o.hw, o.hl, o.v) } }); see(b.s, b.x, HW, HL, b.v); if ((loud || shut || abs(nose) > .3) && c.s < b.s - 1.5 && (loud || shut || c.sit < 5)) see(b.s, b.x + nose - loud * .4 + shut * 1.7, HW + loud * 1.3 + abs(shut) * .6, HL, b.v); if (g.screen) for (const o of g.screen) see(o.s, o.x, o.hw, o.hl, b.v); if (!chosen.has(c)) for (const p of g.floor) see(p.s, p.x, .5, .9, 0); for (const [a, e, x0, x1] of road.digs) if (e > c.s - 5 && a < c.s + 45) see((a + e) / 2, (x0 + x1) / 2, (x1 - x0) / 2, (e - a) / 2, 0)
    const A = c.two ? 3.2 : HEAVY[c.kind] ? 1.5 : 2.3, s0 = c.sit > 3 ? .5 : 1, want = s0 + max(0, sp * .5 + sp * (sp - lead) / (2 * sqrt(A * 5))), a = clamp(A * (1 - (sp / max(.4, v0)) ** 2 - (want / max(.15, free)) ** 2), -9, A); c.brake = a < -1.2 || sp < .4 && free < 6 ? 1 : max(0, c.brake - dt * 3); const nv = max(0, sp + a * dt); c.v = dir * (v0 < .1 && nv < .3 ? 0 : nv); c.s += c.v * dt
    c.sit = nv < .5 && c.mood <= 0 ? c.sit + dt : max(0, c.sit - dt * 2); const side = clamp((c.x0 - c.x) * 1.6, -1, 1) * (c.two ? 2.6 : HEAVY[c.kind] ? 1.3 : 1.9) * min(1, abs(c.v) / 3 + (c.sit > 1 ? .4 : .04)) * dt; if (abs(side) > 1e-5) { const X = c.x + side * 6; let ok = true; round(g, c, 10, (o) => { if (abs(o.s - c.s) < o.hl + c.hl && abs(o.x - X) < o.hw + c.hw + .08 && abs(o.x - X) < abs(o.x - c.x)) ok = false }); if (ok && abs(b.s - c.s) < HL + c.hl + .3 && abs(b.x - X) < HW + c.hw + .1 && abs(b.x - X) < abs(b.x - c.x)) ok = false; if (ok) c.x += side; c.tilt = (c.tilt || 0) + ((ok ? side / dt : 0) - (c.tilt || 0)) * min(1, dt * 5) }
    touch(g, c)
  }
  // nobody drives through anybody
  const l = g.order.sort((a, c) => a.s - c.s); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length && l[j].s - l[i].s < 9; j++) { const a = l[i], c = l[j], os = a.hl + c.hl - (c.s - a.s), ox = a.hw + c.hw - abs(a.x - c.x); if (os <= 0 || ox <= 0) continue; if (ox < .6 || ox < os * .5) { const k = (sign(c.x - a.x) || 1) * min(ox, 2.5 * dt); if (!a.parked) a.x = clamp(a.x - k / 2, -6.2 + a.hw, 6.2 - a.hw); if (!c.parked) c.x = clamp(c.x + k / 2, -6.2 + c.hw, 6.2 - c.hw) } else if (!a.parked) { a.s -= min(os, 3 * dt); if (!a.wrong) a.v = min(a.v, max(0, c.v)) } else c.s += min(os, 3 * dt) }
  if (g.screen) return
  // what Karachi does to you, once in a while and never without room to brake
  const near = (f) => g.order.filter((c) => !c.parked && !c.wrong && c.kind !== 'toofan' && !chosen.has(c) && c.mood <= 0 && f(c, c.s - b.s, c.x - b.x))
  if ((g.stopT -= dt) <= 0) { g.stopT = 3.5 + 4 * g.r(); const c = near((c, d) => ['rickshaw', 'qingqi'].includes(c.kind) && d > 25 && d < 130 && c.x < 1 && !road.stops.some((q) => c.s > q.s - 45 && c.s < q.s + 20) && !(road.fly && c.s > road.fly[0] - 20 && c.s < road.fly[1]) && !(road.def.knots || []).some((k) => abs(k[0] + 12 - c.s) < 40) && !road.digs.some((k) => c.s > k[0] - 35 && c.s < k[1] + 10))[0]; if (c) c.mood = 5 + 3 * g.r() }
  if (b.v > 5 && (g.cutT -= dt) <= 0) { g.cutT = (11 - road.def.no * 2) * (.7 + .6 * g.r()); const c = near((c, d, x) => !HEAVY[c.kind] && c.kind !== 'cart' && d > HL + c.hl + 3 + max(0, b.v - c.v) * 1.3 && d < 30 && abs(x) > 1.6 && abs(x) < 4.2 && c.v > 3 && !(road.split(c.s) && (c.x > .2) !== (b.x > .2)))[0]; if (c) { c.x0 = b.x + sign(c.x - b.x) * .4; c.cut = 2; c.like = b.x; g.say('cut', { c }) } }
  if ((g.honkT -= dt) <= 0) { const c = near((c, d) => abs(d) < 40 && c.sit > .6 && c.kind !== 'cart'); g.honkT = c.length ? .7 + 2.2 * g.r() : 1; if (c.length) g.say('honk', { c: c[Math.floor(g.r() * c.length)] }) }
}
// the bus and somebody else
function touch(g, c) {
  const b = g.b, road = g.road, ds = c.s - b.s, dx = c.x - b.x, ox = HW + c.hw - abs(dx), os = HL + c.hl - abs(ds), level = !road.split(c.s) || (c.x > .2) === (b.x > .2)
  if (ox > 0 && os > 0 && level) { const u = b.v - c.v, front = !(ox < os * .8 && ox < .9)
    if (!front) { const k = sign(dx) || 1, w = c.parked ? 0 : HEAVY[c.kind] ? .35 : .7; c.x += k * ox * w; c.x0 = clamp(c.x0 + k * .9, -6, 5.4); b.x -= k * ox * (1 - w); if (c.parked) b.v *= 1 - .015 } else if (ds > 0) { const w = c.parked ? 0 : HEAVY[c.kind] ? .15 : .4; c.s += os * w; b.s -= os * (1 - w); if (u > 0) { if (!c.parked && !c.wrong) c.v += u * w; b.v = c.parked ? min(0, -b.v * .12) : max(0, b.v - u * (1.05 - w)) } if (c.wrong) { c.v = 0; c.sit = 4 } } else if (!c.parked) { c.s -= os; c.v = c.wrong ? c.v : min(c.v, max(0, b.v) * .6) } else { b.s += os; b.v = max(0, b.v) }
    if (c.hit <= 0) { const hard = abs(u) + (front ? 0 : abs(b.v * sin(b.psi)) * 1.5 + 1); if (hard < 1.3) return; c.hit = 2.5; c.wob = c.parked ? .3 : 1; if (g.t - (g.lastHit || -9) > 1.5) { g.hits += ds > -2 ? 1 : 0; g.lastHit = g.t } g.stress += min(.3, hard * .03); b.vr += sign(dx) * .25; g.say('bump', { kind: c.kind, c, hard }) } }
  else if (!c.passed && abs(ds) < HL && level && u4(b, c)) { const q = abs(dx) - HW - c.hw; c.passed = true; if (q < .6 && q > 0) { g.tips += 10; g.say('close', { c }) } } else if (ds > 30) c.passed = false
}
const u4 = (b, c) => b.v - c.v > 4
