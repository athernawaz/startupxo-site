// THE GHOST: your best ride, see-through, without shadow. And the stalls with fresh food
import * as THREE from 'three'
import * as K from './route.js'
import { Kit, S, air, solid } from './kit.js'
import { person } from './places.js'
import { STALLS } from './stall.js'

const mat = air(new THREE.MeshBasicMaterial({ color: 0xa8ddff, transparent: true, opacity: .3 })); mat.name = 'ghost'
export class Ghost {
  constructor(scene) { this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.g.visible = false; scene.add(this.g); this.is = -1; this.tape = null; this.was = null }
  // parts: the meshes of the vehicle and its rider, made once for each vehicle
  load(best, parts) { this.tape = best?.tape.start() || null; this.g.visible = false; this.lean = 0; if (!best || this.is === best.ride) return; this.is = best.ride; this.g.clear(); const o = parts(best.ride); o.traverse((m) => { if (m.isMesh) { m.material = mat; m.castShadow = m.receiveShadow = false; m.renderOrder = 8 } }); this.g.add(o) }
  update(dt, time, r, eye) {
    const q = this.tape; if (!q || time <= 0 || time > q.time + .4) { this.g.visible = false; return } const a = q.at(time), b = q.at(time + .2), p = K.at(a.s, a.t), v = Math.max(1, (b.s - a.s) * 5); if (v > 60) { this.g.visible = false; return }
    this.lean += (K.clamp(Math.atan(K.curve(a.s) * v * v / 9.81), -.6, .6) - this.lean) * (1 - Math.exp(-dt * 6)); this.g.position.set(p.x, p.y + a.y, p.z); this.g.rotation.set(-Math.atan(K.slope(a.s)), Math.PI - p.h - Math.atan((b.t - a.t) * 5 / v), this.lean)
    const near = Math.min(Math.hypot(p.x - r.x, p.z - r.z) - 1.5, this.g.position.distanceTo(eye) - 4); mat.opacity = .45 * K.smooth(0, 5, near); this.g.visible = mat.opacity > .01
  }
}

function sign(text) { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#b3261e'; x.fillRect(0, 0, 512, 160); x.strokeStyle = '#f6b02c'; x.lineWidth = 10; x.strokeRect(9, 9, 494, 142); x.fillStyle = '#fff3dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.font = '92px Rakkas, serif'; x.fillText(text, 256, 78, 460); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
export function stalls(scene, food) {
  const m = air(new THREE.MeshBasicMaterial({ map: sign(K.CITY ? 'تازہ کھانا' : 'تازہ جلیبی'), color: 0xb8b0a4 })); m.name = 'stall'; const men = []
  for (const s of STALLS) {
    const t = -(K.half(s) + (K.CITY ? 1.1 : 1.35)), p = K.at(s, t), y = K.ground(p.x, p.z), g = new THREE.Group(), k = new Kit(); g.position.set(p.x, y, p.z); g.rotation.y = Math.PI / 2 - p.h // +z looks at the road
    k.box(0, 0, 0, 1.7, .78, .62, '#1f6f78', S.planks); k.box(0, .78, 0, 1.84, .05, .74, '#e8c27a', S.planks); for (const x of [-.55, 0, .55]) k.cyl(x, .2, .315, .17, .02, '#f6b02c', S.paint)
    k.cyl(-.45, .83, .02, .3, .07, '#c9c6bc', S.metal, .34, 20); k.cyl(.42, .83, .02, .26, .05, '#c9c6bc', S.metal, .3, 20); k.cyl(0, 0, -.45, .03, 2.75, '#6b6259', S.metal)
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4, P = (q, r_, h) => [Math.cos(q) * r_, h, -.45 + Math.sin(q) * r_]; k.sheet((u, v) => { const q = a + (b - a) * u, e = .02 + 1.3 * v; return P(q, e, 2.78 - .5 * v * v - .05 * v) }, 3, 4, i % 2 ? '#f6b02c' : '#b3261e') }
    g.add(k.mesh()); const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .47), m); plate.position.set(0, .42, .34); plate.scale.setScalar(.98); g.add(plate)
    for (const [x, n] of [[-.45, 7], [.42, 5]]) for (let i = 0; i < n; i++) { const o = new THREE.Mesh(food, solid), a = i * 2.4, e = .24 * Math.sqrt((i + .3) / n); o.position.set(x + Math.cos(a) * e, .9 + (n - i) * .008, .02 + Math.sin(a) * e); o.rotation.set(.1, a, .1); g.add(o) }
    const q = new Kit(); person(q, { kurta: '#efe9da', pants: '#e6e0d0', head: 'cap', cloth: '#b3261e', pose: 'wave' }); const man = q.mesh(); man.position.set(.15, 0, -.72); g.add(man); man.ph = s; men.push(man); g.userData.s = s; scene.add(g); men.groups = [...(men.groups || []), g]
  }
  return { update(time, s) { for (const g of men.groups) g.visible = Math.abs(g.userData.s - s) < 240; for (const o of men) { o.rotation.y = .28 * Math.sin(time * 2.1 + o.ph); o.rotation.z = .05 * Math.sin(time * 5.2 + o.ph) } } }
}
