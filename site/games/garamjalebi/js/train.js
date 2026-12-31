// THE TRAIN at the level crossing, as in Ather's video: green engine, green and cream coaches, red and white arms. It is always gone before the rider is there, so nobody has to wait
import * as THREE from 'three'
import * as K from './route.js'
import { Kit, S, solid } from './kit.js'
const GREEN = '#17452f', CREAM = '#e6d7a0', LONG = 17.4, COACHES = 4, SPEED = 18
export class Train {
  constructor(scene) {
    const s = K.zone('rail').a + 2.5, p = K.at(s); this.s = s; this.box = new THREE.Group(); this.box.position.set(p.x, K.axisY(s), p.z); this.box.rotation.y = -p.h; scene.add(this.box)
    const mesh = (k) => { const m = k.mesh(); return m }, wheels = (k, xs) => { for (const x of xs) for (const z of [-.84, .84]) k.geo(new THREE.CylinderGeometry(.46, .46, .12, 14), '#1d1b19', S.metal, x, .46, z, Math.PI / 2) }
    this.train = new THREE.Group(); this.box.add(this.train)
    { const k = new Kit(); k.box(0, .8, 0, 16.4, .4, 2.6, '#25221f', S.metal); wheels(k, [-6.6, -5.1, -3.6, 3.6, 5.1, 6.6]); k.box(1.6, 1.2, 0, 12.6, 2.5, 2.1, GREEN, S.paint); k.box(-6.3, 1.2, 0, 3, 2.9, 2.8, GREEN, S.paint); k.box(-6.3, 4.1, 0, 3.2, .16, 2.9, '#123524', S.paint); k.box(1.6, 3.7, 0, 12, .25, 1.5, '#123524', S.paint); for (const z of [-1, 1]) { for (let i = 0; i < 11; i++) k.box(-3.4 + i * 1.05, 1.6, z * 1.06, .7, 1.5, .04, '#0f2c1e', S.metal); k.box(1.6, 1.32, z * 1.07, 12.4, .12, .04, CREAM, S.paint); k.box(-6.3, 2.7, z * 1.41, 1.3, .8, .03, '#26363a', S.glass); k.tube([[-4.6, 2.1, z * 1.3], [7.8, 2.1, z * 1.3]], .025, '#e9e6df', S.metal, 5) } k.box(-7.82, 2.9, 0, .04, .75, 2.2, '#26363a', S.glass); k.box(-7.84, 1.5, 0, .05, .3, 2.7, CREAM, S.paint); k.ball(-7.85, 3.9, 0, .2, '#fff1cf', S.glow, 1, 12); for (const z of [-.95, .95]) k.ball(-7.85, 1.65, z, .11, '#fff1cf', S.glow, 1, 10); this.train.add(mesh(k)) }
    { const k = new Kit(), r = K.random(4); k.box(0, .75, 0, 16.6, .4, 2.6, '#25221f', S.metal); wheels(k, [-6.6, -5, 5, 6.6]); k.box(0, 1.15, 0, 16.8, 1.05, 2.8, GREEN, S.paint); k.box(0, 2.2, 0, 16.8, .85, 2.8, CREAM, S.paint); k.box(0, 3.05, 0, 16.8, .55, 2.8, GREEN, S.paint); k.loft([[-8.4, 3.6, 0, .1, 1.4], [-8.38, 3.62, 0, .3, 1.4]], GREEN, S.paint, 6, 2); k.tube([[-8.4, 3.45, 0], [8.4, 3.45, 0]], [[1.38, .42], [1.38, .42]], '#b9b6a8', S.metal, 14, [0, 1, 0])
      for (const z of [-1, 1]) { for (let i = 0; i < 9; i++) { const x = -6 + i * 1.5; k.box(x, 2.22, z * 1.41, .98, .72, .03, '#d8d4c8', S.metal); k.box(x, 2.27, z * 1.425, .84, .62, .03, '#26302f', S.glass); if (r() < .6) { k.ball(x + .1, 2.52, z * 1.42, .13, '#8a5a3c', S.skin, 1.2, 8); k.ball(x + .1, 2.63, z * 1.415, .13, ['#efe9da', '#15110e', '#c8263f'][r() * 3 | 0], S.cloth, .8, 8) } } for (const x of [-7.7, 7.7]) { k.box(x, 1.2, z * 1.41, .8, 2.1, .04, '#1c1712'); k.tube([[x - .5, 1.2, z * 1.45], [x - .5, 2.9, z * 1.45]], .025, '#e8b91e', S.metal, 5) } k.box(0, 1.98, z * 1.415, 16.4, .07, .02, '#e8b91e', S.paint) }
      const m = mesh(k); for (let i = 0; i < COACHES; i++) { const o = i ? m.clone() : m; o.position.x = LONG * (i + 1); this.train.add(o) } }
    this.tail = LONG * COACHES + 8.6
    // the arms: one over the lane on each side, they lift as soon as the last coach is through
    this.arms = [[-6.6, -1], [6.6, 1]].map(([d, sd]) => { const w = K.half(s), k = new Kit(); for (let i = 0; i < 12; i++) k.box(i * .6 + .3, 0, 0, .6, .13, .07, i % 2 ? '#efe9da' : '#c4231c', S.paint); k.box(-.45, -.12, 0, .7, .4, .3, '#3a3834', S.metal); const g = new THREE.Group(), a = mesh(k); g.add(a); g.position.set(sd * (w + .75), 1.05, -d); if (sd > 0) g.rotation.y = Math.PI; const post = new Kit(); post.box(0, -1.4, 0, .22, 1.5, .22, '#efe9da', S.white); g.add(mesh(post)); this.box.add(g); return a })
    this.start()
  }
  get busy() { return this.v > 0 && this.x + this.tail > -8 }
  start() { this.x = -46; this.v = 0; this.up = 0; this.place() }
  place() { this.train.position.x = this.x; this.train.visible = this.x > -420; for (const a of this.arms) a.rotation.z = this.up * 1.28 }
  // near = how much of it should be drawn at all, r = the rider
  update(dt, r, far) {
    const d = this.s - r.s; this.box.visible = Math.abs(d) < far; if (!this.box.visible && !this.v) return
    if (!this.v && d < 330 && d / Math.max(r.v, 13) < 9.5) this.v = SPEED
    if (d < 45 && this.x + this.tail > -5) this.x = -this.tail - 5 // someone who is put down right here, after a fall or in a test
    if (this.v) this.x -= this.v * dt; if (this.x + this.tail < -5) this.up = Math.min(1, this.up + dt * .9); this.place()
  }
}
