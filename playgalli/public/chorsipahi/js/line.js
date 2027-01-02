// WHAT STANDS ON THE LINE: trains, obstacles, rupees and power-ups, drawn where the rules say they are. Every shape is one instanced draw, however many of them stand there
import * as THREE from 'three'
import { solid } from './kit.js'
import { LANE, COACH, RAMP, front } from './rules.js'
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), O = new THREE.Vector3(1, 1, 1), Z = new THREE.Vector3(), E = new THREE.Euler(), FAR = 230
export class Line {
  constructor(scene, trains, props) {
    this.scene = scene; this.all = []; const mk = (g, n, cast = true) => { const m = new THREE.InstancedMesh(g, solid, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); this.all.push(m); return m }
    this.sets = trains.sets.map((s) => ({ nose: mk(s.nose, 12), cars: s.cars.map((g) => mk(g, 30)) })); this.ramp = mk(trains.ramp, 10); this.coin = mk(props.coin, 260, false); this.low = [0, 1, 2].map((i) => mk(props['low' + i], 20)); this.bar = [0, 1, 2].map((i) => mk(props['bar' + i], 20)); this.crate = mk(props.crate, 24); this.cart = mk(props.cart, 24); this.gift = Object.fromEntries(['magnet', 'khussa', 'chai', 'patang'].map((k) => [k, mk(props[k], 4)]))
  }
  put(m, x, y, z, ry = 0, s = 1, rx = 0) { if (m.count >= m.instanceMatrix.count) return; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0)), O.setScalar(s)); m.setMatrixAt(m.count++, M) }
  draw(c, p, time) {
    for (const m of this.all) m.count = 0; const s = p.s
    for (const t of c.things) {
      const a = front(t, s), x = t.lane * LANE; if (a > s + FAR || a + t.b - t.a < s - 30) continue
      if (t.k === 'train') { const q = this.sets[t.look]; for (let i = 0; i < t.coaches; i++) { const z = -(a + COACH * (i + .5)); if (-z > s + FAR + 8) break; this.put(!i && (t.run || !t.ramp && t.id % 3) ? q.nose : q.cars[(t.id + i) % q.cars.length], x, t.run ? .015 * Math.sin(time * 31 + i) : 0, z) } }
      else if (t.k === 'ramp') this.put(this.ramp, x, 0, -(t.a + RAMP / 2)); else if (!t.hit) { const m = t.k === 'low' ? this.low[t.id % 3] : t.k === 'bar' ? this.bar[t.id % 3] : this[t.k]; this.put(m, x, .1, -t.a) }
    }
    for (const q of c.coins) { if (q.s > s + 120) break; if (q.s < s - 9) continue; let x = q.lane * LANE, y = q.y + .05, z = -q.s, k = 1; if (q.got) { const u = (p.t - q.got) / .13; if (u >= 1) continue; x += (p.x - x) * u; y += (p.y + 1 - y) * u; z += (-s - z) * u; k = 1 - u * .6 } this.put(this.coin, x, y, z, time * 3.4 - q.s * .16, k * 1.12) }
    for (const q of c.gifts) if (!q.got && q.s < s + 200 && q.s > s - 9) this.put(this.gift[q.k], q.lane * LANE, q.y + .25 + .12 * Math.sin(time * 3), -q.s, time * 1.7, q.k === 'patang' ? 1.5 : 1.35)
    for (const m of this.all) if (m.count) m.instanceMatrix.needsUpdate = true; void Z
  }
  mesh(t) { const m = t.k === 'low' ? this.low[t.id % 3] : t.k === 'bar' ? this.bar[t.id % 3] : this[t.k]; return m.geometry }
}
