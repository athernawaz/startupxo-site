// THE RULES: how the bus drives, leans and jumps, who gets on, who falls off and how everybody arrives all the same. No drawing here; tests/ride.mjs plays it without a picture
import { Road, random, noise, EDGE, WALL, LEFT } from './road.js'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { abs, sin, cos, sign, max, min, hypot } = Math
// where people are on the bus, in the order they fill it: [kind, x, y, z]. z is forward, y from the floor
export const SPOTS = (() => { const o = [], seat = [], aisle = [], roof = [], door = [[-1.16, .0, -1.55], [-1.16, 0, -1.05], [-1.18, .0, -2.02], [-1.14, .0, -.62]].map((p) => ['door', ...p])
  for (const z of [1.5, .75, 0, -2.3]) for (const x of [.72, -.72]) seat.push(['seat', x, .1, z]); for (let i = 0; i < 8; i++) aisle.push(['aisle', i % 2 ? .2 : -.2, 0, .42 - i * .36]); for (let i = 0; i < 20; i++) roof.push(['roof', [-.68, 0, .68, -.34, .34][i % 5], 0, 1.1 - (i / 5 | 0) * 1.05 - (i % 5 > 2 ? .5 : 0)])
  o.push(...seat.slice(0, 6), ...door.slice(0, 2), ...roof.slice(0, 4), ...seat.slice(6), ...aisle.slice(0, 4), ...roof.slice(4, 10), ...aisle.slice(4), ...door.slice(2), ...roof.slice(10)); return o })()
export const FLOOR = .82, ROOF = 2.78, HL = 3.25, HW = 1.06
// half width, half length, usual speed
export const KIND = { rickshaw: [.66, 1.35, 7.5], qingqi: [.66, 1.7, 6.5], moto: [.36, 1, 10], family: [.36, 1, 8], courier: [.36, 1, 12], car: [.82, 1.8, 10], van: [.9, 2.35, 9.5], loader: [.75, 1.9, 7.5], cart: [.9, 2.6, 2.4], truck: [1.2, 3.9, 6.5], citybus: [1.22, 4.95, 7], toofan: [1.06, 3.3, 13] }
const K = 15.4, C = 2.5, ZF = 1.85, XW = .86
export class Game {
  constructor(def, o = {}) {
    this.def = def; this.road = o.road || new Road(def); this.rail = !!o.rail; this.r = random(o.seed || def.seed * 7 + 3); this.ev = []; this.t = 0; this.fare = 0; this.tips = 0; this.falls = 0; this.slips = 0; this.late = 0; this.hits = 0; this.stress = 0; this.pot = def.pot ? 100 : null; this.flat = 0; this.safe = 0; this.done = false
    this.b = { s: 62, x: -3.4, psi: 0, v: 0, y: 0, vy: 0, pit: 0, vp: 0, rol: 0, vr: 0, h: [0, 0, 0, 0], on: 4, air: 0, in: { gas: 0, brake: 0, steer: 0 }, felt: 9.8, lat: 0 }; const b = this.b; b.s = this.start = 24; b.y = this.road.ground(b.s, b.x) - 0; this.wheels(b, (i, h) => { b.h[i] = h })
    // the people
    this.P = []; this.stops = def.stops.map((q, i) => ({ ...q, i, seen: false })); for (const q of this.stops) for (let i = 0; i < q.n; i++) this.P.push({ id: this.P.length, who: q.who?.[i] || null, look: Math.floor(this.r() * 97), state: 'wait', stop: q.i, s: q.s - 4.5 + (i % 7) * 1.5 + this.r() * .5, x: -7.7 - (i / 7 | 0) * .9 - this.r() * .5, spot: -1, t: 0, wait: this.r() })
    this.all = this.P.length; this.spots = new Array(SPOTS.length).fill(null); this.next = 0; this.out = 0
    // the other traffic
    this.cars = []; const kinds = ['rickshaw', 'moto', 'car', 'qingqi', 'family', 'van', 'rickshaw', 'loader', 'moto', 'car', 'cart', 'courier', 'rickshaw', 'truck', 'moto', 'citybus'], L = this.road.len
    for (let i = 0; i < def.cars; i++) { const kind = kinds[(i * 5 + def.seed) % kinds.length], s = 105 + (L - 230) * (i + .2 + .6 * this.r()) / def.cars; this.cars.push(this.car(kind, s, [-4.1, -.9, 1.7, 4.4][i * 3 % 4])) }
    for (let i = 0; i < def.no + 1; i++) { const c = this.car(['moto', 'family', 'courier'][i % 3], 260 + (L - 420) * (i + .5) / (def.no + 1), -2); c.wrong = true; c.v0 = -6; c.v = 0; this.cars.push(c) } // the one who drives against everybody
    if (def.rival) { const c = this.toofan = this.car('toofan', 40, 2.6); c.v = 0; c.v0 = 13; c.stop = 0; c.rest = 4; this.cars.push(c) }
    this.amma = this.P.find((p) => p.who === 'amma') || null; this.ask = null; this.asked = 0
  }
  car(kind, s, x) { const [hw, hl, v] = KIND[kind]; return { kind, v: v * (.85 + .3 * this.r()), v0: v * (.85 + .3 * this.r()), s, x, x0: x, hw, hl, look: Math.floor(this.r() * 50), wob: 0, hit: 0, near: 0, ph: this.r() * 9 } }
  say(type, o = {}) { this.ev.push({ type, ...o }) }
  get on() { return this.P.filter((p) => p.state === 'on' || p.state === 'board').length }
  get load() { let roof = 0, n = 0; for (const p of this.P) if (p.state === 'on') { n++; if (SPOTS[p.spot][0] === 'roof') roof++ } return { n, roof } }
  wheels(b, f) { const c = cos(b.psi), s = sin(b.psi); for (let i = 0; i < 4; i++) { const z = i < 2 ? ZF : -ZF, x = i % 2 ? XW : -XW, S = b.s + z * c - x * s, X = b.x + z * s + x * c; f(i, this.road.ground(S, X, b.x > .2), S, X) } }
  // ---- one small step of time
  step(dt) {
    if (this.done) { this.finish(dt); return } this.t += dt; const b = this.b, road = this.road, q = b.in, { n, roof } = this.load, m = 1 + n * .009, grip = b.on / 4
    // forwards
    const edge = b.x < EDGE - .2, top = this.flat > 0 ? 7 : edge ? 11 : 23, wet = road.wet(b.s, b.x) > 0; let a = 0; if (q.gas) a += q.gas * 4.3 / m * max(-1, 1 - b.v / top); if (b.v > top) a -= (b.v - top) * .8; if (q.brake) a += b.v > .25 ? -9.5 * q.brake : b.v > -4 ? -2.6 * q.brake : 0; else if (!q.gas) a -= sign(b.v) * min(abs(b.v) / dt, .9); if (b.v < 0 && q.gas) a += 5; if (wet) a -= b.v * .16; const was = b.v; b.v += a * dt * (.25 + .75 * grip); if (was > .25 && b.v < 0 && q.brake) b.v = 0; if (abs(b.v) < .05 && !q.gas && !q.brake) b.v = 0
    // steering. The bus helps a little to stay along the road
    const v = b.v, kap = q.steer * min(.105, 6.2 / (v * v + 1)), yaw = v * kap * grip, kr = road.kAt(b.s), ds = v * cos(b.psi) / (1 - kr * clamp(b.x, -12, 8)); b.psi += (yaw - kr * ds * .42 - b.psi * (abs(q.steer) < .1 ? 1.5 : .35) * min(1, abs(v) / 5) * grip) * dt; b.psi = clamp(b.psi, -.75, .75); b.s += ds * dt; b.x += v * sin(b.psi) * dt; b.lat = v * yaw + v * v * kr * .55
    // kerbs and walls
    const fly = road.split(b.s + 3) || road.split(b.s - 3), lim = fly && b.x > .2 ? [1.45, WALL - HW] : fly ? [LEFT + HW, -1.05] : [LEFT + HW, WALL - HW]; for (const e of [0, 1]) if (e ? b.x > lim[1] : b.x < lim[0]) { const hard = abs(v * sin(b.psi)); b.x = lim[e]; if (hard > .4) { this.stress += hard * .09; b.v *= 1 - min(.25, hard * .05); b.vr += (e ? -1 : 1) * hard * .12; this.say('scrape', { hard }) } b.psi *= -.2 }
    if (b.s < this.start - 14) { b.s = this.start - 14; b.v = max(0, b.v) } if (b.s > road.goal + 12) { b.s = road.goal + 12; if (b.v > 3) this.say('bump', { kind: 'bollard' }); b.v = min(0, b.v) }
    for (const [s0, s1, x0, x1] of road.digs) if (b.s + HL > s0 && b.s - HL < s1 && b.x + HW > x0 && b.x - HW < x1) { const front = b.s + HL - s0, sideL = b.x + HW - x0; if (front < sideL * 2.2 && v > 0) { b.s = s0 - HL; if (v > 2) { this.say('bump', { kind: 'dig', hard: v }); this.stress += v * .05; this.hits++ } b.v = min(0, -v * .18) } else { b.x = x0 - HW; b.psi = min(b.psi, 0); b.v *= 1 - dt } }
    // four springs
    let F = 0, tp = 0, tr = 0, on = 0; this.wheels(b, (i, h) => { const z = i < 2 ? ZF : -ZF, x = i % 2 ? XW : -XW, hd = clamp((h - b.h[i]) / dt, -4.5, 4.5); b.h[i] = h; const c = b.y + z * sin(b.pit) - x * sin(b.rol), cd = b.vy + z * b.vp * cos(b.pit) - x * b.vr * cos(b.rol), comp = h + .16 - c; if (comp <= 0) return; on++; const f = clamp(K * comp * (1 + max(0, comp - .3) * 3) + C * (hd - cd), 0, 26); F += f; tp += f * z; tr -= f * x })
    const hc = 1.0 + .035 * roof + .01 * n; b.on = on; b.felt = F; b.vy += (F - 9.8) * dt; b.y += b.vy * dt; b.vp += (tp / 3.6 - b.vp * .8 + a * .05 * (on ? 1 : 0)) * dt; b.pit = clamp(b.pit + b.vp * dt, -.5, .5); b.vr += ((tr * .9 - b.lat * hc * (on ? .78 : 0) + 9.8 * hc * sin(b.rol) * .62) / (1.1 + .012 * n) - b.vr * (this.rail ? 1.1 : .9)) * dt; b.rol = clamp(b.rol + b.vr * dt, -.55, .55); if (abs(b.rol) >= .55) b.vr = 0
    if (on === 0) b.air += dt; else { if (b.air > .22) { this.say('land', { t: b.air }); this.tips += 20 } b.air = 0 }
    // what the people feel
    const jolt = max(0, F - 16) * .34 + max(0, abs(b.rol) - .2) * 2.6 + max(0, abs(b.lat) - 4.4) * .16; this.stress = max(0, this.stress + jolt * dt * (this.rail ? .72 : 1) - dt * (this.stress > .6 ? .2 : .13)); if (F > 27 && !(this.thud > 0)) { this.thud = .35; this.stress += clamp((F - 20) * .034, .2, .55) * (this.rail ? .7 : 1); this.say('thud', { hard: clamp((F - 24) / 30, .1, 1) }) } this.thud -= dt
    if (this.pot !== null && this.P.some((p) => p.who === 'khala' && p.state === 'on')) { const was = this.pot; this.pot = max(0, this.pot - (max(0, F - 19) * 1.7 + max(0, abs(b.rol) - .22) * 22) * dt); if (Math.ceil(was / 10) > Math.ceil(this.pot / 10)) this.say('spill') }
    if (this.stress >= 1) { const hang = this.P.filter((p) => p.state === 'on' && ['roof', 'door'].includes(SPOTS[p.spot][0]) && !p.who); if (hang.length) { this.stress = .35; this.fall(hang[Math.floor(this.r() * hang.length)]) } else { this.stress = .8; } }
    if (this.flat > 0) { this.flat -= dt; if (this.flat <= 0) this.say('wheel') } else for (const [s, x] of road.def.gutters) if (abs(b.v) > 2) this.wheels(b, (i, h, S, X) => { if (this.flat <= 0 && hypot(S - s, X - x) < .52) { this.flat = 5; this.stress += .25; this.say('flat') } })
    this.people(dt); this.traffic(dt); if (this.amma) this.request(dt)
  }
  // ---- people
  fall(p) { const b = this.b, c = this.P.filter((q) => q.state === 'down').length; this.spots[p.spot] = null; p.from = p.spot; p.spot = -1; p.state = 'air'; p.t = 0; p.s0 = b.s; p.x0 = b.x; p.s = b.s + b.v * .55 - 2 + this.r() * 3; p.x = -7.6 - (c % 3) * .8; p.soft = this.falls % 4; this.falls++; this.say('fall', { p }) }
  board(p) { const i = this.spots.findIndex((q) => !q); if (i < 0) return false; this.spots[i] = p; p.spot = i; p.state = 'board'; p.t = 0; p.s0 = p.s; p.x0 = p.x; this.say('board', { p }); return true }
  people(dt) {
    const b = this.b, road = this.road; for (const p of this.P) { if (p.state === 'board') { p.t += dt * (this.rush || 2.4); if (p.t >= 1) { p.state = 'on'; if (!p.paid) { p.paid = true } } } else if (p.state === 'air') { p.t += dt * .95; if (p.t >= 1) { p.state = 'down'; p.t = 0; this.say('landed', { p }) } } else if (p.state === 'down') p.t += dt }
    this.runners(dt)
    // nobody is left behind: whoever you drive away from takes a rickshaw to the next stop
    let moved = 0; for (const p of this.P) if ((p.state === 'wait' || p.state === 'down') && b.s - p.s > 100) { const nx = this.stops.find((q) => q.s > b.s + 30); p.state = 'wait'; p.rick = true; this.late++; moved++; if (nx) { p.stop = nx.i; p.s = nx.s + 5 + this.r() * 4; p.x = -7.6 - this.r() * 1.6; p.to = nx.name } else { p.state = 'rick'; p.to = road.end.name } p.say = p.to } if (moved) this.say('rick', { n: moved, to: this.stops.find((q) => q.s > b.s + 30)?.name || road.end.name })
    for (const q of this.stops) if (!q.seen && b.s > q.s - 95) { q.seen = true; this.say('stop', { q }) }
    // getting on: stand still, close to the edge
    this.at = null; const near = abs(b.v) < 1.1 && b.x < -2.2 ? this.P.filter((p) => (p.state === 'wait' || p.state === 'down' || p.state === 'run') && abs(p.s - b.s) < 11) : []; if (near.length) { this.gate = (this.gate || 0) - dt; this.at = near.length; if (this.gate <= 0) { near.sort((p, q) => hypot(p.s - b.s + 1.3, p.x - b.x) - hypot(q.s - b.s + 1.3, q.x - b.x)); this.gate = b.x < -4.2 ? .17 : .3; if (this.board(near[0]) && near.length === 1) this.say('full') } }
    // the end
    if (abs(b.s - road.goal) < 12 && abs(b.v) < .6 && b.x < -2 && !this.P.some((p) => p.state === 'board' || p.state === 'air')) { b.v = 0; this.done = true; this.rest = 0; for (const p of this.P) if (['wait', 'down', 'run', 'slip'].includes(p.state)) { p.state = 'rick'; p.rick = true; this.late++ } this.say('end') }
  }
  // a slow bus is a bus one can still catch. Whoever dares runs beside it and jumps for the door. The faster it rolls, the more of them miss the step.
  // Who slips lies flat in the road; a car that comes goes right over them, and they get up dusty and cross. Nobody is hurt
  runners(dt) {
    const b = this.b, road = this.road, slow = b.v > 1.2 && b.v < 8 && b.x < -1.6 && !this.done; let n = 0; for (const p of this.P) if (p.state === 'run') n++
    if (slow) for (const p of this.P) if (n < 3 && (p.state === 'wait' || p.state === 'down' && p.t > 2) && p.id % 4 !== 1 && !['amma', 'khala', 'karim', 'master'].includes(p.who) && p.s - b.s > -9 && p.s - b.s < 9 && this.spots.some((q) => !q)) { if ((p.lag = (p.lag ?? .05 + p.wait * .6) - dt) > 0) continue; p.lag = undefined; p.from = p.state; p.state = 'run'; p.soft = undefined; p.t = 0; p.v = 0; p.reach = 0; n++; this.say('run', { p }) }
    for (const p of this.P) {
      if (p.state === 'run') { p.t += dt; const S = b.s - 1.35, X = b.x - 1.6, ds = S - p.s, tired = p.t > 5.5 || b.v > 8 || abs(ds) > 15 || b.x > -1; if (tired) { p.state = 'down'; p.tired = true; p.t = 9; p.v = 0; continue } if (abs(b.v) < 1.1) { p.v *= 1 - min(1, 5 * dt); continue }
        p.v += clamp(clamp(b.v + ds * 1.3, 0, 6.9) - p.v, -9 * dt, 7 * dt); p.s += p.v * dt; p.x += clamp((abs(ds) < 3 ? X : min(X, b.x - 2.7)) - p.x, -4 * dt, 4 * dt); const close = abs(ds) < .6 && abs(X - p.x) < .3; p.reach = clamp(p.reach + (close ? 5 : -2) * dt, 0, 1)
        if (p.reach >= 1) { const risk = .05 + max(0, b.v - 2.6) * .13 + (b.felt > 17 ? .3 : 0) + abs(b.rol) * .6; if (this.r() > risk && this.board(p)) { p.leap = true; this.tips += 5; this.say('leap', { p }) } else { p.state = 'slip'; p.t = 0; p.v = b.v * .7; p.turn = (this.r() - .5) * 1.2; p.under = p.passed = p.asked = false; p.over = null; this.slips++; this.say('slip', { p }) } } }
      else if (p.state === 'slip') { p.t += dt; p.s += p.v * dt; p.v *= 1 - min(1, 3.5 * dt); let c = p.over; if (!c && !p.under && p.t > .3 && p.t < 1.5) { c = this.cars.filter((c) => !c.wrong && ['car', 'van', 'truck', 'citybus', 'loader'].includes(c.kind) && c.s < p.s - c.hl - 1 && p.s - c.s < 60 && !(road.split(c.s) && c.x > .2)).sort((a, q) => q.s - a.s)[0]; if (!c && !p.asked) { p.asked = true; if (this.r() < .7 && !road.split(p.s)) { c = this.cars.find((c) => ['car', 'van', 'loader'].includes(c.kind) && !c.wrong && (c.s < b.s - 90 || c.s > b.s + 240)); if (c) { c.s = p.s - 34; c.x = clamp(p.x + 1, -6, 5); c.v = 10 } } } if (c) { p.over = c; c.v0 = max(c.v0, 9.5) } }
        if (c) { c.x0 = clamp(p.x, -6.1, 5);  if (abs(c.s - p.s) < c.hl && !p.under) { p.under = abs(c.x - p.x) < .55; if (p.under) this.say('under', { p, c }) } if (c.s - c.hl > p.s + .8 || p.t > 7) { p.over = null; p.passed = true } }
        if (!p.over && p.t > (p.passed ? 0 : 1.9)) { p.state = 'down'; p.t = 1.1; p.tired = p.passed = false; this.say('up', { p }) } }
      else if (p.state === 'down' && p.x > -7.4 && p.t > 1.3) p.x -= 1.9 * dt }
  }
  // Amma Jee never says where she gets off
  request(dt) { const p = this.amma, b = this.b; if (p.state !== 'on' || this.asked === 3) return; const at = [1120, 1440][this.asked]; if (!this.ask && at && b.s > at) { this.ask = { s: b.s, n: this.asked }; this.say('ask', { n: this.asked }) } if (this.ask) { if (abs(b.v) < .5 && b.x < -2.2) { if (this.asked === 0) { this.ask = null; this.asked = 1; this.say('nothere') } else { this.ask = null; this.asked = 3; this.spots[p.spot] = null; p.spot = -1; p.state = 'out'; p.s = b.s - 1.5; p.x = -7.8; this.out++; this.pleased = true; this.say('amma') } } else if (b.s - this.ask.s > 120) { this.ask = null; this.asked++; if (this.asked > 1) this.asked = 3; this.say('missed') } } }
  finish(dt) { this.rest += dt; const b = this.b; b.v = 0; b.vr += (-b.rol * 30 - b.vr * 5) * dt; b.rol += b.vr * dt; if (this.rest > .5) { this.gate = (this.gate || 0) - dt; if (this.gate <= 0) { this.gate = .13; const p = this.P.find((q) => q.state === 'on') || this.P.find((q) => q.state === 'rick'); if (p) { if (p.spot >= 0) this.spots[p.spot] = null; p.spot = -1; p.state = 'out'; const i = this.out++; p.s = this.road.goal - 6 + (i % 9) * 1.5; p.x = -7.5 - (i / 9 | 0) * 1.0; p.t = 0; this.fare += p.rick ? 20 : 50; this.say('out', { p }) } else if (!this.over) { this.over = this.rest; this.say('over') } } } }
  result() { const d = this.def, g = [['all', true]]; if (d.id === 'one') g.push(['rick', this.late === 0], ['time', this.t < d.time]); else if (d.id === 'two') g.push(['pot', this.pot >= 60], ['falls', this.falls + this.slips <= 3]); else g.push(['toofan', !!this.won], ['amma', !!this.pleased]); const marks = clamp(10 - this.falls * .5 - this.slips * .25 - this.late * .25 - this.hits * .5 - max(0, this.t - d.time) * .02, 1, 9.5); return { goals: g, stars: g.filter((q) => q[1]).length, marks: Math.floor(marks * 2) / 2, money: this.fare + this.tips } }
  // ---- traffic: everybody keeps a lane, brakes behind others and gets out of the way in the end
  traffic(dt) {
    const b = this.b, road = this.road; for (const c of this.cars) {
      if (c.kind === 'toofan') this.rival(c, dt); const d = c.s - b.s; if (abs(d) > 260 && c.kind !== 'toofan') continue
      c.hit = max(0, c.hit - dt); c.wob *= 1 - 2 * dt; let want = c.v0
      if (c.wrong) { if (d > 90 || d < -30) { want = 0 } const e = c.x - b.x; if (d > 0 && d < 32 && abs(e) < 2.3) c.x0 = clamp(b.x + (b.x > -1 ? -3.6 : 3.6), -5.6, road.split(c.s) ? -1 : 5.5) } else {
        for (const o of this.cars) if (o !== c && !o.wrong && abs(o.x - c.x) < o.hw + c.hw + .25) { const g = o.s - c.s - o.hl - c.hl; if (g > -1 && g < 9 && o.s > c.s) want = min(want, o.v * clamp(g / 5, 0, 1)) }
        if (abs(b.x - c.x) < HW + c.hw + .3) { const g = b.s - c.s - HL - c.hl; if (g > -1 && g < 10 && b.s > c.s) { want = min(want, max(0, b.v) * clamp(g / 5, 0, 1)); if (c.near <= 0 && b.v < 1.5 && b.x > -3.4) { c.near = 4; this.say('honk', { c }) } } }
        if (c.kind !== 'toofan') { for (const [s0, s1, x0, x1] of road.digs) if (c.s + c.hl > s0 - 26 && c.s - c.hl < s1 && c.x + c.hw > x0 - .3) c.x0 = min(c.x0, x0 - 1 - c.hw); if (road.fly && c.s > road.fly[0] - 50 && c.s < road.fly[1] + 5) c.x0 = c.x0 > 0 ? max(2.3, c.x0) : min(-2.2, c.x0) } }
      c.near -= dt; c.v += clamp(want - c.v, -7 * dt, 2.5 * dt); c.s += c.v * dt; c.x += clamp(c.x0 - c.x, -1, 1) * dt * (c.wrong ? 3.2 : 1.6) * min(1, abs(c.v) / 3); if (c.s > road.goal - 20 && !c.wrong && c.kind !== 'toofan') c.s = -400
      // touching
      const ds = c.s - b.s, dx = c.x - b.x, ox = HW + c.hw - abs(dx), os = HL + c.hl - abs(ds), level = !road.split(c.s) || (c.x > .2) === (b.x > .2); if (ox > 0 && os > 0 && level) {
        if (ox < os * .8 && ox < .9) { const k = sign(dx) || 1; c.x += k * ox * .7; c.x0 = clamp(c.x0 + k * .9, -6, 5.4); b.x -= k * ox * .3; } else if (ds > 0) { const u = b.v - c.v; c.s += os * .8; if (u > 0) { c.v = max(c.v, b.v * .9 + 1); b.v = max(0, b.v - u * .55) } } else { c.s -= os; c.v = min(c.v, b.v * .6) }
        if (c.hit <= 0) { const hard = abs(b.v - c.v) + 2; c.hit = 2.5; c.wob = 1; if (this.t - (this.lastHit || -9) > 1.5) { this.hits += ds > -2 ? 1 : 0; this.lastHit = this.t } this.stress += min(.3, hard * .03); b.vr += sign(dx) * .25; this.say('bump', { kind: c.kind, c, hard }) } }
      else if (!c.passed && abs(ds) < HL && level && b.v - c.v > 4) { const gap = abs(dx) - HW - c.hw; c.passed = true; if (gap < .75 && gap > 0) { this.tips += 10; this.say('close', { c }) } } else if (ds > 30) c.passed = false
    }
  }
  rival(c, dt) {
    const b = this.b, road = this.road, q = this.stops[c.stop], d = c.s - b.s; if (c.rest > 0) { c.rest -= dt; c.v0 = 0; c.v = max(0, c.v - 8 * dt); if (c.rest <= 0 && q) { c.stop++ } return }
    if (c.s > road.goal + 30) { c.v0 = 0; if (!this.lost && !this.won) { this.lost = true; this.say('lost') } return } if (b.s > road.goal - 14 && !this.lost && !this.won) { this.won = true; this.say('won') }
    c.v0 = clamp(13.2 - d * .045, 9, 19); const fly = road.fly, up = c.s > fly[0] - 60 && c.s < fly[1] + 8, stop = q && !up && c.s > q.s - 70 && c.s < q.s + 20, free = !this.P.some((p) => p.state === 'wait' && p.stop === q?.i) || abs(b.s - (q?.s || 0)) < 9; if (q && c.s > q.s + 20) c.stop++
    if (stop && !free) { c.x0 = -3.9; c.v0 = clamp((q.s + 1 - c.s) * .6, 0, c.v0); if (abs(c.s - q.s - 1) < 2.5 && c.v < 1.5) { c.rest = 3.2; const L = this.P.filter((p) => p.state === 'wait' && p.stop === q.i && !p.who && !p.rick).slice(0, 4); for (const p of L) { p.state = 'stolen'; this.all-- } if (L.length) { this.P = this.P.filter((p) => p.state !== 'stolen'); this.say('stolen', { n: L.length, q }) } } }
    else c.x0 = up ? 3.7 : clean(this.road, c.s, c.x, [3.8, 1.8, 0, -2], this, c)
  }
  // the horn: who is in front of you moves over, and whoever waits looks up
  horn() { const b = this.b; if (this.t - (this.tooted ?? -9) < .6) return; this.tooted = this.t; for (const c of this.cars) { const d = c.s - b.s; if (d > 0 && d < 34 && abs(c.x - b.x) < 2.6 && c.kind !== 'toofan') { const up = this.road.split(c.s); c.x0 = clamp(c.x + (c.x >= b.x && c.x < 3 || c.x < -3.4 ? 2.6 : -2.6), up && c.x > .2 ? 1.9 : -5.4, up && c.x < .2 ? -1.6 : 4.9); c.v0 += .6 } } }
  // helps when somebody is stuck: put the bus back on its wheels in the middle of a free place
  home() { const b = this.b; b.psi = 0; b.v = 0; b.rol = b.vr = b.pit = b.vp = 0; b.x = -3.4; b.y = this.road.ground(b.s, b.x); this.wheels(b, (i, h) => { b.h[i] = h }) }
}
// the best of a few places across the road for the next metres
export function clean(road, s, x, list, g, me) { let best = x, low = 1e9; if (g.blind) return road.digs.some((d) => s > d[0] - 60 && s < d[1] + 5) ? -3 : [-3, 1.2][Math.floor(s / 170) % 2]; for (const c of list) { let q = abs(c - x) * .35; for (let d = 4; d < 30; d += 2) { const w = 1.3 - d * .025; for (const e of [-.86, .86]) { const h = road.ground(s + d, c + e, x > .2); q += max(0, .06 - (h - (x > .2 ? road.deck(s + d) : 0))) * 5 * w } for (const [s0, s1, x0, x1] of road.digs) if (s + d > s0 - 4 && s + d < s1 + 4 && c + 1.4 > x0) q += 14 } for (const o of g.cars) if (o !== me && abs(o.x - c) < o.hw + 1.5) { const d = o.s - s; if (d > -3 && d < 26) q += o.wrong ? 2 : 6 * (1 - d / 30) } if (q < low) { low = q; best = c } } return best }
// a driver for the tests and for the first page. skill 0..1
export function pilot(g, o = {}) {
  const b = g.b, road = g.road, q = b.in, people = g.P.filter((p) => (p.state === 'wait' || p.state === 'down') && (p.state === 'wait' ? g.stops[p.stop].s + (p.rick ? 6 : 0) : p.s) > b.s - 3.5 && (!road.split(p.s) || b.x < .2)), near = people.sort((p, r) => p.s - r.s)[0]; let want = o.v || 13, x
  const low = b.x < .2 || !road.split(b.s), list = road.split(b.s + 12) || road.split(b.s) ? (low ? [-3, -4.5, -6.5] : [2.4, 3.6, 4.8]) : [-4.6, -3, -1.2, .6, 2.4, 4.2]; if (road.fly && b.s > road.fly[0] - 60 && b.s < road.fly[0] + 20 && b.x < 2) list.splice(0, 9, -3, -4.5); g.pt = (g.pt || 0) - 1 / 60; if (g.pt <= 0) { g.pt = .25; g.px = clean(road, b.s + 2, b.x, list, g) } x = g.px ?? b.x
  const q0 = near && near.state === 'wait' ? g.stops[near.stop].s : near?.s, target = near ? q0 : road.goal; if (o.stop !== false && target - b.s < 62) { x = target - b.s < 40 ? -4.4 : x; want = min(want, max(0, target - b.s) * .42 + (target - b.s > 2.5 ? 1.2 : 0)); if (abs(target - b.s) < 2.6) want = b.x < -2.4 ? 0 : 2.2 } if (g.ask && !near) { x = -4.4; want = min(want, max(0, 9 - (b.s - g.ask.s) * .25)) }
  if (g.blind) { /* the careless one */ } else if (g.stress > .6) want = min(want, 8); let rough = 0; for (let d = 3; d < 14; d += 1) for (const e of [-.86, .86]) rough = max(rough, abs(road.ground(b.s + d, b.x + e) - road.ground(b.s + d - 1, b.x + e))); if (rough > .12 && !g.blind) want = min(want, 8.5 - 5 * (rough - .12)); q.gas = b.v < want ? 1 : 0; q.brake = b.v > want + .8 || want === 0 && b.v > .05 ? clamp((b.v - want) * .4, .25, 1) : 0
  g.jam = abs(b.v) < .3 && want > 1 ? (g.jam || 0) + 1 / 60 : g.jam > 2 ? g.jam - .02 : 0; if (g.jam > 2) { q.gas = 0; q.brake = 1; q.steer = .4; g.jam = b.v > -1 && g.jam < 2.02 ? 4 : g.jam - 1 / 60; if (g.jam < 2.1) g.jam = 0; return }
  if (want === 0 && b.v <= .25) { q.brake = 0; q.gas = 0; b.v = abs(b.v) < .3 ? 0 : b.v } const aim = clamp((x - b.x) * .16, -.3, .3) - b.psi; q.steer = clamp(aim * 4 + road.kAt(b.s + 4) * 6 * 1, -1, 1)
}
void noise
