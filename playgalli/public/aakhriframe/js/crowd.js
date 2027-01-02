// EVERYBODY AROUND THE TABLE: the ones who wait on the benches, the one who plays, the boy with the tea. They follow the balls and say what they think with their faces
import * as THREE from 'three'
import { People } from './people.js'
import { makeCue, H, WIDE } from './table.js'
const { sin, cos, PI, min, max, atan2, abs } = Math, M = new THREE.Matrix4(), A = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3()
const turn = (a) => atan2(sin(a), cos(a)), soft = (a, b, k) => a + (b - a) * k
export class Crowd {
  constructor(scene, place, small) { this.p = new People(scene, null, small); this.place = place; this.scene = scene; this.cues = new Map(); this.mood = null; this.until = 0; this.small = small; this.at = new Map() }
  free() { this.p.g.removeFromParent(); for (const c of this.cues.values()) c.removeFromParent() }
  feel(mood, sec = 1.8, who = null) { this.mood = mood; this.who = who; this.since = this.t; this.until = this.t + sec }
  cue(key) { let c = this.cues.get(key); if (!c) { c = makeCue(); this.scene.add(c); this.cues.set(key, c) } c.visible = true; return c }
  // others: [{ id, plays }], ball: where to look, shot: { x, y, angle, pull } of the one who bends over the table
  update(dt, t, { others, ball, shot, cam, T }) {
    this.t = t; const P = this.p, pl = this.place, near = (x, z) => (cam.x - x) ** 2 + (cam.z - z) ** 2 < (pl.calm ? 2.6 : 1.5); P.start(); for (const c of this.cues.values()) c.visible = false
    const on = t < this.until, gaze = (x, z, ry) => [max(-1, min(1, turn(atan2(ball.x - x, ball.z - z) - ry) * 1.1)), .25], face = (key, mood, g, talk) => { const m = P.mind(key, typeof key === 'string' && !key.startsWith('s') ? key : null); return [m, m.step({ t, air: 0, rough: 0, rol: 0, stress: 0, mood, gaze: g, talk }, dt)] }
    pl.seats.forEach(([x, z, ry], i) => { if (near(x, z) || this.small && i % 3 === 2) return; const id = [0, 3, 11, 6, 4, 1, 7, 10, 9][i % 9], key = 's' + i, late = on && t > this.since + (i * .37 % .35), g = gaze(x, z, ry), [m, e] = face(key, late ? this.mood : null, g, 0), cheer = late && (this.mood === 'whee' || this.mood === 'laugh'), up = m.up = soft(m.up || 0, cheer && i % 2 === 0 ? 1 : 0, min(1, dt * 7)); M.compose(V.set(x, .0 + up * abs(sin(t * 9)) * .05, z), Q.setFromEuler(E.set(0, ry + g[0] * .25, 0)), ONE); P.figure(id, 'sit', M, { lx: -.95 - 1.5 * up, lz: .02 + .3 * up * sin(t * 13), rx: -.95 - 1.45 * up, rz: .02 + .3 * up * sin(t * 13 + 1) }, e, [m.nod * .5 + .05 * sin(t * 1.7 + i), g[0] * .5, .05 * sin(t * .8 + i)]) })
    if (!this.small) (pl.far || []).forEach(([x, z, ry], i) => { const go = (t * .35 + i * 3.1) % 12 - 6, d = i % 2 ? 1 : -1; P.stand([1, 5, 8, 3, 2][i], i % 2 ? 'talk' : 'stand', x + go * d * .25, 0, z, ry, t, dt, 'sf' + i) })
    { const [x, z, ry] = pl.maid, w = sin(t * .25) * .5; if (!near(x, z)) { P.stand('chotu' === others.find((o) => o.id === 'chotu')?.id ? 9 : 'chotu', 'stand', x + w * .4, 0, z, ry, t, dt, 'sm') } }
    let n = 0; for (const o of others) { let s = this.at.get(o.id); if (!s) this.at.set(o.id, s = { x: 9, z: 0, ry: 0, b: 0 }); let to, bend = 0
      if (o.plays && shot) { const c = { x: shot.x - T.L / 2, z: T.W / 2 - shot.y }, dx = cos(shot.angle), dz = -sin(shot.angle); let d = .78; const X = T.L / 2 + WIDE + .2, Z = T.W / 2 + WIDE + .2; while (d < 3 && abs(c.x - dx * d) < X && abs(c.z - dz * d) < Z) d += .03; to = [c.x - dx * d + dz * .1, c.z - dz * d - dx * .1, atan2(dx, dz)]; bend = shot.down } else { const ok = (i) => { const q = pl.stands[i]; return Math.hypot(cam.x - q[0], cam.z - q[1]) > 2 && !others.some((u) => u !== o && !u.plays && this.at.get(u.id)?.spot === i) }; if (s.spot === undefined || !ok(s.spot)) { const i = pl.stands.findIndex((q, i) => ok(i)); s.spot = i < 0 ? n % pl.stands.length : i } n++; to = pl.stands[s.spot] }
      const first = s.x > 8, k = first ? 1 : min(1, dt * 4.5), ox = s.x, oz = s.z; s.x = soft(s.x, to[0], k); s.z = soft(s.z, to[1], k)
      // they walk around the table, not through it
      const X = T.L / 2 + WIDE + .19, Z = T.W / 2 + WIDE + .19; if (abs(s.x) < X && abs(s.z) < Z) { if (X - abs(s.x) < Z - abs(s.z)) s.x = (s.x < 0 ? -1 : 1) * X; else s.z = (s.z < 0 ? -1 : 1) * Z } const v = first ? 0 : Math.hypot(s.x - ox, s.z - oz) / max(dt, .001); s.ry += turn(to[2] - s.ry) * k; s.b = soft(s.b, v > .6 ? 0 : bend, min(1, dt * 5)); s.w = (s.w || 0) + v * dt * 5; if (near(s.x, s.z)) continue
      const mine = on && (this.who === null || this.who === o.id), g = o.plays ? [0, .1] : gaze(s.x, s.z, s.ry), [m, e] = face(o.id, mine ? this.mood : o.plays && s.b > .5 ? 'calm' : null, g, 0), tilt = s.b * 1.02, hip = .675, walk = sin(s.w) * min(1, v / 1.2) * .6
      M.compose(V.set(s.x, 0, s.z), Q.setFromEuler(E.set(0, s.ry, 0)), ONE); if (tilt > .01) { A.makeTranslation(0, hip, 0); M.multiply(A); A.makeRotationX(tilt); M.multiply(A); A.makeTranslation(0, -hip, 0); M.multiply(A) }
      const pull = shot?.pull || 0; P.figure(o.id, 'stand', M, s.b > .05 ? { lx: -1.42 * s.b - tilt, lz: -.12 * s.b, rx: (.42 + pull * 1.3) * s.b - tilt * .8, rz: .22, ll: -tilt + .18 * s.b, lr: -tilt - .22 * s.b } : { lx: -.06 - walk, lz: .05, rx: -.62, rz: .12, ll: walk, lr: -walk }, e, [m.nod * .2 - tilt * .82, o.plays ? 0 : g[0] * .6, 0])
      if (!(o.plays && s.b > .05)) { const c = this.cue(o.id), a = s.ry, hx = -.3, hz = .3; c.position.set(s.x + cos(a) * hx + sin(a) * hz, 1.43, s.z - sin(a) * hx + cos(a) * hz); c.quaternion.setFromEuler(E.set(PI, 0, .03)) } s.out = [s.x, s.z] }
    P.end()
  }
}
void H
