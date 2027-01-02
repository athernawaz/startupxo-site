// SHEHZADI, and the rival Toofan. A Karachi minibus from boxes, soft bodies and painted panels. It looks along +z, so +x is its left side, where the door is.
// stage 0: rust and one lamp. 1: two lamps. 2: painted by Mistri Naseem, with the peacock. 3: a rail on the roof and the full crown
import * as THREE from 'three'
import { Kit, S, solid } from './kit.js'
import { Pics } from './folk.js'
import { ART } from './art.js'
import { driver, tyre } from './vehicles.js'
import { FLOOR, ROOF, HL } from './rules.js'
const L = [1, -1], part = ([u, v, w, h], a, b) => [u + w * a, v, w * (b - a), h]
export function makeBus(B, mat, stage = 0, rival = false) {
  const k = new Kit(), p = new Pics(), red = rival ? '#17181d' : stage > 1 ? '#a8141a' : '#84502f', trim = rival ? '#f6b21b' : stage > 1 ? '#f0b323' : '#b89a72', top = rival ? '#d3201c' : stage > 1 ? '#f2e8d0' : '#a48a68', art = rival ? ART.toofan : stage > 1 ? ART.side : ART.side2, M = (x, y, z, r, rx = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, r, 0, 'YXZ')).setPosition(x, y, z), chrome = stage > 0 || rival ? '#e4e0d6' : '#8b7f72', paint = S.paint, iron = stage > 1 || rival ? S.paint : S.plain
  // frame, floor, lower body
  k.box(0, .46, 0, 1.5, .26, 6.1, '#201c19', S.plain); k.box(0, FLOOR - .1, 0, 2.0, .1, 6.3, '#3a2a1c', S.planks); k.box(0, .74, HL - .04, 2.06, .9, .08, red, iron); k.box(0, .74, -HL + .04, 2.06, .9, .08, red, iron)
  const door = [-2.25, -.75]; for (const s of L) { const parts = s > 0 ? [[-HL, door[0]], [door[1], HL]] : [[-HL, HL]]; for (const [a, b] of parts) { k.box(s * 1.02, .72, (a + b) / 2, .08, .92, b - a, red, iron); const u = (z) => s > 0 ? .5 - z / HL / 2 : .5 + z / HL / 2; const q = s > 0 ? [u(b), u(a)] : [u(a), u(b)]; p.add(M(s * 1.066, 1.19, (a + b) / 2, s * Math.PI / 2), b - a, .82, part(art, q[0], q[1])); k.box(s * 1.07, 1.6, (a + b) / 2, .05, .07, b - a, trim, paint); k.box(s * 1.06, .7, (a + b) / 2, .05, .08, b - a, trim, paint) }
    // pillars, window bars, roof edge
    for (const z of [-3.2, -2.25, -.75, .2, 1.15, 2.1, 3.1]) { if (s < 0 && z === -2.25) continue; k.box(s * 1.0, 1.6, z, .09, .94, .1, red, iron) } k.box(s * 1.0, 2.48, 0, .1, .2, 6.42, red, iron); if (!rival) k.box(s * 1.04, 1.86, s > 0 ? 1.1 : 0, .025, .03, s > 0 ? 3.9 : 6.3, chrome, S.metal)
    k.box(s * .98, .3, 1.85, .1, .5, 1.1, '#15120f', S.plain); k.box(s * .98, .3, -1.85, .1, .5, 1.1, '#15120f', S.plain); k.box(s * 1.0, .66, 2.5, .2, .1, .1, chrome, S.metal)
    // mirrors
    k.tube([[s * 1.0, 2.35, 3.15], [s * 1.34, 2.3, 3.3]], .016, chrome, S.metal, 6); k.box(s * 1.38, 1.96, 3.3, .17, .36, .05, rival ? '#d3201c' : trim, paint) }
  // seats
  for (const z of [1.5, .75, 0, -2.3]) for (const s of L) { k.box(s * .68, FLOOR + .3, z, .6, .14, .44, '#6d1b20', S.cloth); k.box(s * .68, FLOOR + .42, z - .24, .6, .5, .08, '#6d1b20', S.cloth) } k.tube([[.25, 2.44, -3], [.25, 2.44, 2.2]], .02, chrome, S.metal, 6); k.tube([[-.25, 2.44, -3], [-.25, 2.44, 2.2]], .02, chrome, S.metal, 6)
  // door: step, two poles
  k.box(1.14, .42, -1.5, .34, .06, 1.46, '#6c675e', S.metal); for (const z of [-2.17, -.83]) k.tube([[1.07, .45, z], [1.07, 2.5, z]], .022, chrome, S.metal, 7)
  // the roof
  k.loft([[0, 2.66, -HL - .02, .96, .05, 5], [0, 2.7, -HL + .4, 1.07, .08, 6], [0, 2.7, HL - .5, 1.07, .08, 6], [0, 2.66, HL - .05, .98, .05, 5]], top, iron, 26, 4); for (let i = 0; i < 9; i++) k.box(0, ROOF - .01, -2.9 + i * .7, 1.9, .03, .05, '#6b5a44', S.plain)
  const rail = (h, c, n) => { for (const s of L) { k.tube([[s * .99, ROOF + h, -3.1], [s * .99, ROOF + h, 1.9]], .024, c, S.metal, 7); for (let i = 0; i < n; i++) k.tube([[s * .99, ROOF - .05, -3.1 + i * 5 / (n - 1)], [s * .99, ROOF + h, -3.1 + i * 5 / (n - 1)]], .018, c, S.metal, 5) } k.tube([[-.99, ROOF + h, -3.1], [.99, ROOF + h, -3.1]], .024, c, S.metal, 7) }; if (rival) rail(.22, '#d3201c', 7); else { rail(.2, '#7d6f5c', 7); if (stage > 2) { rail(.46, '#f0b323', 9); rail(.34, '#e4e0d6', 9) } }
  // the front: glass, grille, lamps, bumper, crown
  k.at(0, 1.66, HL - .06, 0, -.1); k.box(0, 0, 0, 1.9, .84, .03, '#3a4d52', S.glass); k.box(0, 0, .02, .05, .84, .03, red, iron); for (const s of L) k.box(s * .94, 0, .01, .1, .84, .05, red, iron); k.end(); for (let i = 0; i < 6; i++) k.box(0, .82 + i * .09, HL + .01, 1.1, .035, .04, chrome, S.metal); k.box(0, .42, HL + .1, 2.14, .24, .16, rival ? '#d3201c' : chrome, rival ? S.paint : S.metal); k.box(0, .42, -HL - .08, 2.1, .2, .12, chrome, S.metal)
  for (const s of L) { const live = stage > 0 || rival || s < 0; if (live) k.ball(s * .78, 1.04, HL + .01, .15, '#fff0c8', S.glow, 1, 16); else k.ball(s * .78, 1.04, HL - .07, .13, '#1a1410', S.plain, 1, 12); k.ring(s * .78, 1.04, HL + .05, .16, .022, live ? chrome : '#6a4a34', live ? S.metal : S.plain); k.box(s * .88, .96, -HL - .02, .2, .13, .05, '#c4120c', S.glow); k.box(s * .74, .3, -2.6, .42, .36, .03, '#171412', S.rubber) }
  if (rival) { k.loft([[0, 2.62, 2.4, 1.04, .1, 5], [0, 2.9, 3.1, 1.08, .26, 5], [0, 2.92, 3.3, 1.0, .26, 4]], '#d3201c', paint, 22, 4); p.add(M(0, 2.92, 3.44, 0, -.05), 1.8, .44, ART.toofanB); p.add(M(0, 1.2, -HL - .012, Math.PI), 2.0, .62, ART.toofanB) }
  else { if (stage > 1) { const H = stage > 2 ? .42 : .3; k.loft([[0, 2.64, 2.3, 1.05, .1, 5], [0, 2.78 + H * .4, 3.05, 1.12, .12 + H * .6, 5], [0, 2.8 + H * .5, 3.34, 1.04, .1 + H * .6, 4]], '#f0b323', paint, 26, 4); for (let i = 0; i < 7; i++) k.ball(-.9 + i * .3, 2.94 + H * 1.05 - Math.abs(i - 3) * .045, 3.3, .06, ['#e8318a', '#16a3a8', '#f2f0e6'][i % 3], S.glow, 1, 8); p.add(M(0, 2.82 + H * .35, 3.47, 0, -.04), 1.9, .46, ART.route); for (let i = 0; i < 16; i++) k.tube([[-1.02 + i * .136, 2.5, 3.36], [-1.02 + i * .136, 2.33, 3.38]], [.007, .024], ['#e0a31c', '#1d8a7a', '#efe9da', '#e8318a'][i % 4], S.cloth, 5); for (let i = 0; i < 18; i++) k.tube([[-1.0 + i * .117, .44, HL + .17], [-1.0 + i * .117, .26, HL + .17], [-1.0 + i * .117, .2, HL + .17]], [.006, .008, .02], '#e4e0d6', S.metal, 5) } else { k.box(0, 2.72, HL - .2, 1.7, .44, .07, '#3a2c1c', S.plain); p.add(M(0, 2.94, HL - .16, 0), 1.6, .4, ART.route) }
    if (stage > 1) { p.add(M(0, 1.22, -HL - .012, Math.PI), 2.0, .92, ART.back) } else p.add(M(0, 1.2, -HL - .012, Math.PI), 2.0, .5, ART.horn); k.box(0, 1.62, -HL, 1.7, .06, .08, trim, paint) }
  for (let i = 0; i < 3; i++) k.tube([[-1.0 + .0, 1.75 + i * .2, -HL + .02], [1.0, 1.75 + i * .2, -HL + .02]], .016, chrome, S.metal, 5); k.tube([[-.85, .5, -3.1], [-.98, .46, -3.4]], .05, '#3a332c', S.metal, 8)
  // the steering wheel stands on the right, as everywhere in Pakistan. Shabbo in a blue shalwar kameez, Pappu in red
  k.at(-.5, 0, 2.15); k.ring(0, 1.68, .38, .2, .016, '#1a1716', S.rubber, 1.05, 0, 22, 6); k.end(); driver(k, B, -.5, 1.56, 1.98, rival ? { kurta: '#c02a22', pants: '#1a1a1e', cloth: '#15110e' } : { kurta: '#2a5fa8', pants: '#2a5fa8', cloth: '#1d8a7a', shawl: '#e0a31c' })
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; const body = g.body = new THREE.Group(); body.rotation.order = 'YXZ'; g.add(body); const put = (geo, m, to) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; to.add(o); return o }; put(k.build(), solid, body); put(p.build(), mat, body)
  const w = tyre(.42, .12, rival ? '#d3201c' : stage > 1 ? '#f0b323' : '#8a7f70'); g.wheels = [[.86, 1.85], [-.86, 1.85], [.86, -1.85], [-.86, -1.85]].map(([x, z]) => { const o = put(w, solid, g); o.position.set(x, .42, z); o.rotation.order = 'YXZ'; return o }); return g
}
const o = {}
// puts a bus where the rules say it is
export function poseBus(g, road, b, dt, time, shake = 1) {
  road.at(b.s, b.x, o); const jig = (b.v < .5 ? .004 : .002) * shake * Math.sin(time * 61); g.position.set(o.x, 0, o.z); g.rotation.y = Math.PI - o.h - b.psi; g.body.position.y = b.y + jig; g.body.rotation.set(-b.pit, 0, b.rol); g.roll = (g.roll || 0) + b.v * dt / .42; g.turn = (g.turn || 0) + ((b.in?.steer || 0) * .42 - (g.turn || 0)) * Math.min(1, dt * 9)
  g.wheels.forEach((w, i) => { const j = i, h = b.h ? b.h[j] : 0, x = i % 2 ? .86 : -.86, z = i < 2 ? 1.85 : -1.85, low = b.y + z * Math.sin(b.pit) - x * Math.sin(b.rol) - .2; w.position.x = -x; w.position.y = Math.max(h, low) + .42; w.rotation.set(g.roll, i < 2 ? -g.turn : 0, 0) }); g.updateMatrixWorld(true); return o
}
