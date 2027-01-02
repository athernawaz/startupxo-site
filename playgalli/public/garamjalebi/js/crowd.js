// THE PEOPLE OF THE VILLAGE at the end of the ride. They see the tray from far away: many jalebi and they dance, some and they wave, almost none and they shake their fists
import * as THREE from 'three'
import * as K from './route.js'
import { Kit, S, solid } from './kit.js'
import { person } from './places.js'
const WHO = [['cap', '#efe9da', 1], ['scarf', '#c8263f', .95], ['hair', '#e0a31c', .62], ['turban', '#6f7f8d', 1], ['scarf', '#7b3fa0', .64], ['hair', '#1d8a7a', .7], ['turban', '#efe9da', 1.02], ['scarf', '#d8407f', .93], ['wool', '#8b7a64', .98], ['hair', '#4b5a48', .97], ['scarf', '#1d8a7a', .95], ['cap', '#b9a98a', .66]]
const SKIN = '#8a5a3c', INK = '#1a100a'
function face(k, mood, s) {
  k.at(0, 0, 0); for (const d of [-1, 1]) { k.ball(d * .036 * s, 1.652 * s, .108 * s, .012 * s, '#f4efe6', S.plain, 1, 8); k.ball(d * .036 * s, 1.652 * s, .117 * s, .0075 * s, INK, S.plain, 1, 6); const a = mood === 0 ? [-.022, .012] : mood === 2 ? [.012, .004] : [.004, .002]; k.tube([[d * .016 * s, (1.682 + a[0]) * s, .115 * s], [d * .036 * s, (1.684 + (mood === 2 ? .008 : 0)) * s, .114 * s], [d * .06 * s, (1.68 + a[1]) * s, .1 * s]], .0065 * s, INK, S.plain, 5) }
  const m = { 0: [-.022, .004, -.022], 1: [.004, -.004, .004], 2: [.012, -.016, .012] }[mood], p = [-.034, 0, .034].map((x, i) => [x * s, (1.592 + m[i]) * s, (i === 1 ? .121 : .112) * s]); k.tube(p, mood === 2 ? [.005 * s, .014 * s, .005 * s] : .006 * s, mood === 2 ? '#4a1510' : '#5a2a20', S.plain, 6); k.end()
}
export class Crowd {
  constructor(scene) {
    this.mood = -1; this.scene = scene; this.t = 0
    this.all = WHO.map(([head, c, size], i) => {
      const look = { head, kurta: c, pants: head === 'scarf' ? c : '#e6e0d0', cloth: head === 'scarf' ? c : ['#efe9da', '#b8402c', '#d9b24a'][i % 3], girl: head === 'scarf', size, pose: 'bare' }, g = new THREE.Group(), mk = (geo) => { const m = new THREE.Mesh(geo, solid); m.castShadow = m.receiveShadow = true; return m }
      const geos = [0, 1, 2].map((m) => { const k = new Kit(); person(k, look); face(k, m, size); return k.build() }), body = mk(geos[1]); g.add(body)
      const arms = [-1, 1].map((d) => { const k = new Kit(), s = size; k.tube([[0, 0, 0], [d * .05 * s, -.27 * s, .01 * s], [d * .035 * s, -.52 * s, .07 * s]], [.068 * s, .062 * s, .05 * s], c, S.cloth, 8); k.ball(d * .035 * s, -.57 * s, .08 * s, .046 * s, SKIN, S.skin, 1.2, 8); const a = mk(k.build()); a.position.set(d * .19 * s, 1.39 * s, 0); g.add(a); return a })
      const side = i % 2 ? 1 : -1, s0 = K.FINISH - 26 + i * 4.6, p = K.at(s0, side * ((K.CITY ? 5 : 3.55) + (i * .37) % .7)); Object.assign(g, { body, arms, geos, home: [p.x, p.z], s0, ph: i * 1.7, size }); g.visible = false; scene.add(g); return g
    })
  }
  start() { this.mood = -1; this.ring = null; this.t = 0; for (const g of this.all) { g.visible = false; g.position.set(g.home[0], 0, g.home[1]) } }
  set(mood) { if (mood === this.mood) return; this.mood = mood; for (const g of this.all) g.body.geometry = g.geos[mood] }
  // the bike will stop here: everybody comes. Where the camera stands stays free
  gather(r) { const wide = Math.max(0, (r?.hl || .85) - .85); this.ring = [...this.all].sort((a, b) => a.s0 - b.s0).map((g, i) => { const n = this.all.length; return { g, a: Math.PI + (i / (n - 1) - .5) * 3.7, q: 1.85 + wide * .8 + (i % 3) * .55, x: g.position.x, z: g.position.z } }) }
  update(dt, r, fx) {
    const on = r.s > K.FINISH - 170; if (!on || this.mood < 0) { if (this.all[0].visible) for (const g of this.all) g.visible = false; return } this.t += dt; const t = this.t, m = this.mood
    if (this.ring) for (const o of this.ring) { const st = r.v * r.v / 12, a = r.h + o.a; o.x = r.x + Math.sin(r.h) * st + Math.sin(a) * o.q; o.z = r.z - Math.cos(r.h) * st - Math.cos(a) * o.q; const dx = o.x - o.g.position.x, dz = o.z - o.g.position.z, d = Math.hypot(dx, dz), v = Math.min(d, [3.2, 3.6, 6][m] * dt); if (d > .02) { o.g.position.x += dx / d * v; o.g.position.z += dz / d * v } o.g.walk = d > .1 }
    for (const g of this.all) {
      g.visible = true; const w = g.walk && this.ring, p = g.ph, y = K.ground(g.position.x, g.position.z), hop = m === 2 ? Math.abs(Math.sin(t * 6.2 + p)) * .2 : w ? Math.abs(Math.sin(t * 9 + p)) * .05 : 0; g.position.y = y + hop
      const face = Math.atan2(r.x - g.position.x, r.z - g.position.z); g.rotation.set(m === 0 ? .07 + .05 * Math.sin(t * 5 + p) : 0, face + (m === 2 ? .25 * Math.sin(t * 3.1 + p) : m === 0 ? .06 * Math.sin(t * 11 + p) : 0), m === 2 ? .07 * Math.sin(t * 6.2 + p) : 0, 'YXZ')
      const [a, b] = g.arms
      if (m === 2) { a.rotation.set(0, 0, -2.65 - .3 * Math.sin(t * 9 + p)); b.rotation.set(0, 0, 2.65 + .3 * Math.sin(t * 9 + p + 1)) }
      else if (m === 1) { a.rotation.set(.12 * Math.sin(t * 2 + p), 0, -.05); b.rotation.set(-.1, 0, 2.6 + .32 * Math.sin(t * 7 + p)) }
      else { const k = g.ph % 3 < 1.5; a.rotation.set(k ? -1.45 + .1 * Math.sin(t * 6 + p) : -.2, 0, k ? .1 : -.55); b.rotation.set(-2.35 + .5 * Math.max(-.4, Math.sin(t * 10 + p)), 0, .12) }
      if (m === 2 && Math.random() < dt * (this.ring ? 5 : 2)) { const c = [[.85, .12, .2], [.95, .55, .06], [.95, .85, .8], [.85, .2, .5]][Math.random() * 4 | 0]; fx.puff(g.position.x, y + 1.9 * g.size, g.position.z, { vx: (r.x - g.position.x) * .5 + Math.random() - .5, vz: (r.z - g.position.z) * .5 + Math.random() - .5, vy: 2 + Math.random() * 1.4, c, a: .95, r0: .028, r1: .035, life: 1.9, g: 2.6, drag: .7 }) }
    }
  }
}
