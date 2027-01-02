// THE TRAFFIC OF LAHORE as models: many motorbikes, rickshaws, qingqis, cars, a city bus. What is near is built in full, what is far is drawn in one go per kind. No maker's names, no real companies
import * as THREE from 'three'
import * as K from './route.js'
import { Kit, S, solid } from './kit.js'
import { Movers, MAKE, driver, tyre, raw, rideman, sackAt, shade } from './movers.js'
import { person } from './places.js'
import { wheel, frame, front, WR, BACK, FRONT } from './bike.js'
const L = [1, -1], PAINT = ['#8f120f', '#1c1b1a', '#1d3f8f', '#8f120f', '#1c1b1a'], SHIRT = ['#d8d0bc', '#6f7f8d', '#2f4a6b', '#b9a98a', '#7a2f2a', '#3f5a48'], HELMET = [null, '#1c1b1a', null, '#8c1a14', null]
const pillion = (k, o, z = -.42) => { k.at(0, .34, z); person(k, { pose: 'sit', size: .92, ...o }); k.end() }
const bikeOf = (k, c) => { k.put(...raw(frame(c, { lite: true }))); k.put(...raw(front(c))) }
const lamps = (k, x, y, z, front_) => { for (const s of L) k.box(s * x, y, z, .24, .14, .05, front_ ? '#fff1cf' : '#c4120c', S.glow) }
Object.assign(MAKE, {
  moto(B, v) { const k = new Kit(); bikeOf(k, PAINT[v % 5]); rideman(k, B, { kurta: SHIRT[v % 6], pants: v % 2 ? SHIRT[v % 6] : '#2c3440', helmet: HELMET[v % 5], cloth: '#15110e' }); const w = wheel(WR, { spokes: 14, lugs: 0 }); return { k, wheels: [[w, 0, WR, FRONT], [w, 0, WR, BACK]] } },
  // three on one motorbike: father, mother sideways, a child in front
  family(B, v) { const k = new Kit(), c = ['#c8263f', '#1d8a7a', '#e0a31c'][v % 3]; bikeOf(k, PAINT[(v + 1) % 5]); rideman(k, B, { kurta: SHIRT[(v + 2) % 6], pants: SHIRT[(v + 2) % 6], helmet: '#1c1b1a' }); k.at(.05, .36, -.5, .9); person(k, { pose: 'sit', size: .9, head: 'scarf', kurta: c, pants: c, cloth: c, girl: true }); k.end(); k.at(0, .52, .2); person(k, { pose: 'sit', size: .56, head: 'hair', kurta: '#e8b91e' }); k.end(); const w = wheel(WR, { spokes: 14, lugs: 0 }); return { k, wheels: [[w, 0, WR, FRONT], [w, 0, WR, BACK]] } },
  courier(B, v) { const k = new Kit(), c = ['#e8751a', '#1d8a7a'][v % 2]; bikeOf(k, '#1c1b1a'); rideman(k, B, { kurta: c, pants: '#22262c', helmet: c }); k.box(0, .92, -.72, .46, .46, .46, c, S.paint); k.box(0, 1.36, -.72, .48, .05, .48, '#1c1b1a', S.paint); k.box(0, 1.1, -.955, .3, .1, .01, '#fff3dc', S.paint); const w = wheel(WR, { spokes: 14, lugs: 0 }); return { k, wheels: [[w, 0, WR, FRONT], [w, 0, WR, BACK]] } },
  // motorbike in front, a roofed bench cart behind it, people looking forwards and backwards
  qingqi(B, v) {
    const k = new Kit(), c = ['#1d5a8f', '#a5120f', '#0f6b4a'][v % 3]; k.at(0, 0, .75); bikeOf(k, '#8f120f'); rideman(k, B, { kurta: '#8d98a2', pants: '#8d98a2', cloth: '#efe9da' }); k.end()
    k.box(0, .42, -.72, 1.2, .1, 1.7, c, S.paint); k.box(0, .52, -.72, 1.14, .34, .3, '#22201d', S.cloth); k.box(0, .86, -.72, 1.14, .42, .08, '#22201d', S.cloth); for (const s of L) { k.box(s * .6, .5, -.72, .05, .5, 1.6, c, S.paint); for (const z of [.02, -1.46]) k.tube([[s * .58, .5, z], [s * .58, 1.82, z]], .022, '#d8d4c8', S.metal, 6); k.box(s * .62, .78, -.72, .02, .08, 1.5, '#e8b91e', S.paint) }
    k.loft([[0, 1.84, -1.6, .6, .03, 5], [0, 1.9, -1.3, .66, .07, 5], [0, 1.9, -.1, .66, .07, 5], [0, 1.84, .2, .6, .03, 5]], c, S.paint, 18, 3); for (let i = 0; i < 10; i++) for (const z of [-1.6, .2]) k.tube([[-.54 + i * .12, 1.84, z], [-.54 + i * .12, 1.7, z]], [.006, .018], ['#c8263f', '#e0a31c', '#efe9da'][i % 3], S.cloth, 5)
    for (const [x, z, r, o] of [[-.3, -.5, 0, { head: 'scarf', kurta: '#c8263f', pants: '#c8263f', cloth: '#c8263f' }], [.28, -.52, 0, { head: 'hair', kurta: '#6f7f8d' }], [-.28, -.94, Math.PI, { head: 'cap', kurta: '#e6e0d0' }], [.3, -.94, Math.PI, { head: 'scarf', kurta: '#7b3fa0', pants: '#7b3fa0', cloth: '#d8407f' }]].slice(0, 3 + v % 2)) { k.at(x, .32, z, r); person(k, { pose: 'sit', size: .88, ...o }); k.end() } lamps(k, .48, .46, -1.6)
    const w = wheel(WR, { spokes: 14, lugs: 0 }), t = tyre(.24, .06); return { k, wheels: [[w, 0, WR, FRONT + .75], [t, .62, .24, -.95], [t, -.62, .24, -.95]] }
  },
  suv(B, v) {
    const k = new Kit(), c = ['#efeee9', '#17181a', '#8b9094'][v % 3]
    k.loft([[0, .82, -2.12, .72, .3, 6], [0, .82, -2.05, .84, .38, 7], [0, .82, .6, .88, .4, 7], [0, .8, 1.5, .87, .36, 7], [0, .76, 2.0, .8, .29, 6], [0, .74, 2.1, .7, .22, 5]], c, S.paint, 30, 4); k.loft([[0, 1.3, -2.02, .68, .24, 6], [0, 1.4, -1.8, .74, .32, 6], [0, 1.4, .2, .73, .32, 6], [0, 1.24, .95, .68, .12, 5]], '#20292c', S.glass, 26, 3); k.loft([[0, 1.72, -2.0, .62, .04, 6], [0, 1.77, -1.6, .72, .06, 6], [0, 1.77, .0, .71, .06, 6], [0, 1.7, .35, .64, .03, 6]], c, S.paint, 24, 3)
    for (const s of L) { for (const z of [-1.95, -.95, -.1]) k.box(s * .72, 1.2, z, .08, .55, .1, c, S.paint); k.tube([[s * .7, 1.16, .92], [s * .66, 1.7, .3]], .035, c, S.paint, 6); k.box(s * .98, 1.12, .62, .2, .16, .1, c, S.paint) } lamps(k, .66, .86, -2.12); lamps(k, .62, .84, 2.04, 1); k.box(0, .5, 2.06, 1.5, .16, .12, '#2a2b2d', S.rubber); k.box(0, .5, -2.12, 1.5, .16, .12, '#2a2b2d', S.rubber); k.box(0, .72, -2.14, .46, .13, .02, '#efe9da', S.white)
    const w = tyre(.36, .1, '#b9bbbd'); return { k, wheels: [[w, .78, .36, 1.32], [w, -.78, .36, 1.32], [w, .78, .36, -1.3], [w, -.78, .36, -1.3]] }
  },
  citybus(B, v) {
    const k = new Kit(), c = v % 2 ? '#c4302a' : '#1c8a4e', q = K.random(3 + v), Z = 4.9
    k.box(0, .4, 0, 2.3, .4, 9.6, '#24272a', S.paint); k.box(0, .7, 0, 2.42, .85, 9.8, c, S.paint); k.box(0, 1.55, 0, 2.36, 1.15, 9.74, '#1f2a2e', S.glass); k.box(0, 2.66, 0, 2.42, .36, 9.8, '#f1efe8', S.paint); k.box(0, 3.0, -1, 1.7, .22, 4.6, '#dcdad2', S.paint); k.box(0, 1.5, 0, 2.43, .08, 9.8, '#f1efe8', S.paint)
    for (const s of L) { for (let i = 0; i <= 7; i++) k.box(s * 1.19, 1.55, -4.8 + i * 1.37, .05, 1.15, .09, '#24272a', S.paint); for (let i = 0; i < 9; i++) if (q() < .75) { const z = -4.2 + i * .95; k.ball(s * .86, 1.98, z, .11, '#8a5a3c', S.skin, 1.2, 8); k.box(s * .86, 1.5, z, .34, .36, .24, SHIRT[q() * 6 | 0], S.cloth) } k.box(s * 1.4, 1.9, Z + .1, .1, .4, .16, '#24272a', S.paint) } k.box(0, 2.62, Z + .01, 1.6, .3, .06, '#1a1a18', S.paint); k.box(0, 2.68, Z + .045, 1.3, .16, .02, '#f6b02c', S.glow); lamps(k, .95, .86, Z + .02, 1); lamps(k, 1, .9, -Z - .02)
    const w = tyre(.48, .13, '#8d9194'); return { k, wheels: [[w, 1.02, .48, 3.0], [w, -1.02, .48, 3.0], [w, 1.02, .48, -2.9], [w, -1.02, .48, -2.9]] }
  },
  loader(B, v) {
    const k = new Kit(), c = ['#e9e7e1', '#1d5a8f'][v % 2], q = K.random(7 + v); k.loft([[0, .82, .5, .7, .36, 7], [0, .82, 1.6, .7, .36, 7], [0, .76, 1.85, .64, .28, 6]], c, S.paint, 24, 3); k.loft([[0, 1.4, .55, .62, .3, 6], [0, 1.38, 1.2, .6, .28, 6], [0, 1.2, 1.65, .56, .08, 5]], '#26343a', S.glass, 20, 3); k.loft([[0, 1.7, .5, .6, .04, 6], [0, 1.72, 1.0, .6, .05, 6], [0, 1.68, 1.25, .54, .03, 6]], c, S.paint, 18, 2); k.box(0, .55, -.65, 1.42, .1, 2.3, '#3a3834', S.paint)
    for (const s of L) k.box(s * .72, .62, -.65, .05, .4, 2.3, c, S.paint); k.box(0, .62, -1.8, 1.42, .4, .05, c, S.paint); for (let i = 0; i < 12; i++) v % 2 ? k.box(-.44 + (i % 3) * .44, .66 + (i / 6 | 0) * .34, -1.5 + ((i / 3 | 0) % 2) * .8, .42, .33, .7, ['#c49a5a', '#b98a4a', '#d9c39a'][i % 3], S.plain, q() * .1) : sackAt(k, -.42 + (i % 3) * .42, .74 + (i / 6 | 0) * .24, -1.45 + ((i / 3 | 0) % 2) * .85, i); lamps(k, .58, .7, -1.83); lamps(k, .5, .74, 1.86, 1)
    const w = tyre(.28, .08); return { k, wheels: [[w, .62, .28, 1.2], [w, -.62, .28, 1.2], [w, .62, .28, -1.1], [w, -.62, .28, -1.1]] }
  },
})
const N = { moto: 5, family: 3, courier: 2, qingqi: 3, rickshaw: 3, car: 3, suv: 3, van: 1, citybus: 2, loader: 2, cycle: 1, cart: 1, man: 4 }
// simple shapes for two-wheelers far away
const FAR = {
  moto(k, v, kind) { const c = kind === 'courier' ? ['#e8751a', '#1d8a7a'][v % 2] : SHIRT[(kind === 'family' ? v + 2 : v) % 6]; for (const z of [FRONT, BACK]) k.ring(0, WR, z, WR - .03, .035, '#201e1b', S.rubber, 0, Math.PI / 2, 14, 5); k.loft([[0, .6, -.75, .06, .1], [0, .66, 0, .1, .17], [0, .78, .3, .09, .1], [0, .8, .55, .05, .08]], kind === 'courier' ? '#1c1b1a' : PAINT[(kind === 'family' ? v + 1 : v) % 5], S.paint, 8, 2); k.ball(0, .8, .6, .08, '#fff1cf', S.glow, 1, 6); k.box(0, .74, -.95, .12, .08, .03, '#c4120c', S.glow); k.at(0, .34, -.05); person(k, { pose: 'sit', head: 'hair', kurta: c, pants: '#2c3440' }); k.end(); if (kind === 'moto' && HELMET[v % 5] || kind !== 'moto') k.ball(0, 1.64, -.05, .14, kind === 'courier' ? c : HELMET[v % 5] || '#1c1b1a', S.paint, 1, 8); if (kind === 'courier') k.box(0, .92, -.72, .46, .46, .46, c, S.paint); if (kind === 'family') pillion(k, { head: 'scarf', kurta: ['#c8263f', '#1d8a7a', '#e0a31c'][v % 3], cloth: ['#c8263f', '#1d8a7a', '#e0a31c'][v % 3], pants: '#e6e0d0' }, -.5) },
}
const NEAR = 30, CAP = 26
export class CityMovers extends Movers {
  constructor(scene, B, pm) {
    super(scene, B, pm); this.inst = new Map(); this.pool = new Map(); const M = this.M = new THREE.Matrix4(); void M
    const q0 = Kit.q; Kit.q = .4
    for (const kind in N) for (let v = 0; v < N[kind]; v++) { const k = new Kit(), f = kind === 'family' || kind === 'courier' ? FAR.moto : FAR[kind]; let g; if (f) { f(k, v, kind); g = k.build() } else { const m = MAKE[kind](B, v); for (const [w, x, y, z] of m.wheels || []) { m.k.at(x, y, z); m.k.put(w.attributes.position.array, w.attributes.normal.array, w.index.array, [1, 1, 1], 0, w); m.k.end() } g = m.k.build() } const o = new THREE.InstancedMesh(g, solid, CAP); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.castShadow = false; scene.add(o); this.inst.set(kind + v, o) }
    Kit.q = q0
  }
  prepare(t) { this.t = t; for (const a of this.pool.values()) for (const g of a) { g.visible = false; g.o = null } }
  take(kind, v, o) { const id = kind + v; if (!this.pool.has(id)) this.pool.set(id, []); const a = this.pool.get(id); let g = a.find((q) => !q.o); if (!g) { if (a.length > 5) return null; g = this.model(kind, v); g.add(shade(o.hw + .25, o.hl + .3)); this.scene.add(g); a.push(g); this.warm?.() } g.o = o; return g }
  update(dt, time, far = 300) {
    if (!this.t) return; for (const o of this.inst.values()) o.count = 0; const e = this.E ||= new THREE.Object3D(); e.rotation.order = 'YXZ'
    for (const a of this.pool.values()) for (const g of a) if (g.o && (g.o.gone || Math.abs(g.o.s - this.eyeS) > NEAR + 5 || !this.t.items.includes(g.o))) { g.o.g = null; g.o = null; g.visible = false }
    for (const o of this.t.items) {
      const d = Math.abs(o.s - this.eyeS); if (o.gone || d > far) continue; o.v_ ??= o.id % N[o.kind]
      const p = K.at(o.s, o.t), y = K.ground(p.x, p.z, { s: o.s, t: o.t, d: Math.abs(o.t) }), back = o.dir < 0 && !o.side, h = o.side ? (o.side > 0 ? Math.PI / 2 - p.h : -Math.PI / 2 - p.h) : Math.PI - p.h - (o.yaw || 0) + (back ? Math.PI : 0), sl = o.side ? 0 : Math.atan(K.slope(o.s)) * (back ? 1 : -1); o.d_ = (o.d_ || 0) + Math.abs(o.v) * dt
      if (d < NEAR && !o.far && !o.g) o.g = this.take(o.kind, o.v_, o)
      const g = o.g; if (g) {
        g.visible = true; g.position.set(p.x, y, p.z); g.rotation.set(sl, h, 0, 'YXZ'); for (const w of g.wheels) w.rotation.x = o.d_ / w.r
        g.body.position.y = g.wheels.length > 2 ? .012 * Math.sin(time * 19 + o.id) * Math.min(1, Math.abs(o.v) / 4) : o.kind === 'man' ? Math.abs(Math.sin(time * 6)) * .03 * Math.min(1, Math.abs(o.v)) : 0; if (g.wheels.length === 2 && o.kind !== 'cart') g.rotation.z = -(o.yaw || 0) * .8 + .02 * Math.sin(time * 1.6 + o.id) * Math.min(1, Math.abs(o.v))
      } else { const m = this.inst.get(o.kind + o.v_); if (m.count >= CAP) continue; e.position.set(p.x, y, p.z); e.rotation.set(sl, h, 0); e.updateMatrix(); m.setMatrixAt(m.count++, e.matrix); m.instanceMatrix.needsUpdate = true }
    }
    for (const o of this.inst.values()) o.visible = o.count > 0
  }
}
