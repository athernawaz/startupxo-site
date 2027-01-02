// THE FAMILY: who sits at the board and who watches. The blocky people and their faces come from Jaane Do!; new here: sitting at a board, reaching for the striker, and the flick of a finger
import * as THREE from 'three'
import { Kit, S, solid } from './kit.js'
import { trunk, hat, block, limb, DROP } from './folk.js'
import { Heads } from './faces.js'
import { Mind } from './mind.js'
export const WHO = {
  munni: { kurta: '#e0418a', pants: '#f2c230', head: 'hair', girl: 1, size: .68, skin: '#a4714e', age: 0, plaits: '#e0a31c' },
  chachu: { kurta: '#2b62ab', pants: '#2b62ab', head: 'hair', size: 1.03, skin: '#96623f', beard: 1, age: .35 },
  nano: { kurta: '#8a7fb8', pants: '#8a7fb8', cloth: '#f6f2e8', head: 'scarf', girl: 1, size: .9, skin: '#a4714e', age: 1, grey: 2, shawl: '#f6f2e8' },
  dada: { kurta: '#efece2', pants: '#efece2', head: 'cap', cloth: '#f7f3e8', size: .96, skin: '#8a5a3c', beard: 2, age: .95, grey: 2, shawl: '#6b4a2c' },
  ammi: { kurta: '#1d8a7a', pants: '#efe9da', cloth: '#f0b429', head: 'scarf', girl: 1, size: .94, skin: '#a4714e', age: .3 },
  baji: { kurta: '#c8263f', pants: '#2c3440', head: 'scarf', cloth: '#c8263f', girl: 1, size: .92, skin: '#b27d58', age: .1 },
  guddu: { kurta: '#1f9a58', pants: '#e8e6de', head: 'hair', size: .74, skin: '#8a5a3c', age: 0 },
}
const M = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), N = new THREE.Matrix4(), J = new THREE.Matrix4(), I = new THREE.Matrix4(), W = new THREE.Vector3(), C = new THREE.Color(), { sin, cos, min, max, abs, PI, hypot, atan2, asin } = Math
const lin = (c) => { C.set(c); return [C.r, C.g, C.b] }, one = (f) => { const k = new Kit(); f(k); return k.build() }, mesh = (f) => { const m = new THREE.Mesh(one(f), solid); m.castShadow = m.receiveShadow = true; return m }
// the hand that flicks. 0 0 0 is where the finger tip touches the striker, the shot goes to -z
const fist = (k, c) => { block(k, .004, .034, .083, .062, .046, .066, c, S.skin, .016); block(k, -.034, .026, .052, .018, .02, .05, c, S.skin, .008, 0, .5); for (const x of [-.006, .012, .03]) block(k, x, .03, .05, .015, .032, .03, c, S.skin, .007) }
const finger = (k, c) => { block(k, 0, 0, -.022, .0145, .0145, .046, c, S.skin, .006, -.12); block(k, 0, -.0095, -.0535, .0135, .0135, .03, c, S.skin, .006, -.42) }
export class People {
  constructor(scene) {
    this.g = new THREE.Group(); scene.add(this.g); this.heads = new Heads(this.g, 10, false); this.cast = []; this.made = new Map()
    const limbs = (geo, n) => { const m = new THREE.InstancedMesh(geo, solid, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); return m }
    this.arm = limbs(one((k) => block(k, 0, -.2, 0, .125, .46, .14, '#fff', S.cloth, .035)), 20); this.hand = limbs(one((k) => { block(k, 0, -.475, .0, .108, .12, .12, '#fff', S.skin, .035); block(k, .0, -.46, .068, .04, .08, .035, '#fff', S.skin, .015) }), 20)
    this.hands = [0, 1].map(() => { const g = new THREE.Group(); g.visible = false; scene.add(g); return g })
  }
  // the hand that plays belongs to this person; the one on this side of the screen also gets a sleeve
  dress(i, id, sleeve) { const w = WHO[id], g = this.hands[i]; g.traverse((o) => o.geometry?.dispose()); g.clear(); const s = w.size < .8 ? .85 : 1; g.scale.setScalar(s); g.add(mesh((k) => { fist(k, w.skin); if (sleeve) { limb(k, [.004, .046, .1], [.045, .15, .21], .05, .044, w.skin, S.skin, .018); limb(k, [.035, .125, .185], [.15, .42, .5], .088, .094, w.kurta, S.cloth, .03) } })); const f = mesh((k) => finger(k, w.skin)); f.position.set(0, .034, .066); g.add(f); g.userData = { f, t: 9, pull: 0 } }
  // list: { id, x, y, z, ry, play }. y = the height of the seat
  set(list) { for (const c of this.cast) { c.body.visible = c.hat.visible = false } this.cast = list.map((p, i) => { const w = WHO[p.id]; let m = this.made.get(p.id); if (!m) { m = { body: mesh((k) => trunk(k, { ...w, pose: 'sit' })), hat: mesh((k) => { hat(k, w.head, w.cloth, w.grey || 0); if (w.plaits) for (const d of [-1, 1]) { block(k, d * .175, .03, -.05, .03, .22, .18, '#15110e', S.hair, .012); k.tube([[d * .19, -.03, -.06], [d * .225, -.14, -.05], [d * .23, -.27, -.02]], [.04, .038, .026], '#15110e', S.hair, 8); k.ball(d * .228, -.235, -.03, .042, w.plaits, S.cloth, .6, 8) } }) }; for (const o of [m.body, m.hat]) { o.matrixAutoUpdate = false; o.frustumCulled = false; this.g.add(o) } this.made.set(p.id, m) } m.body.visible = m.hat.visible = true; return { ...p, ...m, w, mind: new Mind(i * 3 + 2, null), L: [...lin(w.skin), w.girl ? 0 : w.beard || 0, w.age, w.girl ? 1 : 0, (w.grey || 0) / 2, .137 * (i + 2) % 1], sleeve: new THREE.Color(w.kurta), skin: new THREE.Color(w.skin), lean: 0, reach: 0, mood: null, until: 0, clap: 0, talk: 0 } }) }
  feel(id, mood, sec = 2, clap = 0) { for (const c of this.cast) if (id === '*' || c.id === id || (id === 'watch' && !c.play)) { c.mood = mood; c.until = this.t + sec + (c.play ? 0 : .3 * c.mind.h(3)); c.clap = clap ? this.t + sec : 0 } }
  speak(id, sec) { for (const c of this.cast) if (c.id === id) c.talk = this.t + sec }
  put(m, c) { m.setColorAt(m.count, c); m.setMatrixAt(m.count++, J) }
  flick(i) { this.hands[i].userData.t = 0 }
  // look: a point in the world that everybody watches. reach: { id, x, y, z, a, pull } the hand of whoever plays at the other side
  update(t, dt, look, seat) {
    this.t = t; this.arm.count = this.hand.count = 0; this.heads.start(); const k = (r) => 1 - Math.exp(-dt * r)
    for (const g of this.hands) { const u = g.userData; if (!u.f) continue; u.t += dt; u.f.rotation.x = u.t < .22 ? .18 - .1 * min(1, u.t / .03) : -.1 + .0 * u.pull; u.f.rotation.x += u.t < .22 ? 0 : .85 * u.pull; u.f.position.y = .034 }
    for (const c of this.cast) {
      const w = c.w, s = w.size * .9, y = -DROP, m = c.mind, h = seat && seat.id === c.id ? seat : null, on = t < c.until, talk = t < c.talk ? 1 : 0, tt = t + m.h(4) * 9
      c.reach += ((h ? 1 : 0) - c.reach) * k(h ? 6 : 4); const clap = t < c.clap; c.lean += ((h ? h.lean ?? .34 : c.play ? .1 : clap ? -.04 : .03) - c.lean) * k(5)
      V2.set(look.x - c.x, look.y - c.y - 1.0 * s, look.z - c.z); const yaw = atan2(V2.x, V2.z) - c.ry, turn = atan2(sin(yaw), cos(yaw)), down = atan2(-V2.y, hypot(V2.x, V2.z)), up = on || talk ? 1 : 0; c.up = (c.up || 0) + (up - (c.up || 0)) * k(5); const gaze = [max(-1, min(1, turn * .6)), -max(-.3, min(.9, down * .9)) * (1 - c.up) + .05 * c.up]
      const e = m.step({ t, air: 0, rough: 0, rol: 0, stress: 0, talk, mood: on ? c.mood : null, gaze }, dt), bob = clap ? .018 * abs(sin(t * 9 + m.h(2) * 6)) : .004 * sin(tt * 1.3)
      E.set(c.lean + .012 * sin(tt * .9), c.ry + (c.play ? .0 : .02 * sin(tt * .5)), 0); M.compose(V.set(c.x, c.y - .37 * s + bob, c.z), Q.setFromEuler(E), W.set(s, s, s)); c.body.matrix.copy(M)
      const part = (d, rx, rz, sy = 1, noHand) => { E.set(rx, 0, rz); J.compose(V2.set(d * .265, 1.28 + y, 0), Q.setFromEuler(E), W.set(1, sy, 1)).premultiply(M); this.put(this.arm, c.sleeve); if (!noHand) this.put(this.hand, c.skin) }
      const rest = [-.62 - .03 * sin(tt), -.1], cl = .5 + .5 * sin(t * 17 + m.h(1) * 6), ta = talk * (.35 + .3 * sin(tt * 4.3))
      if (clap) { part(1, -1.35, -.28 - .22 * cl); part(-1, -1.35, .28 + .22 * cl) } else {
        if (h && c.reach < .15) { V2.set(h.x, h.y, h.z).applyMatrix4(I.copy(M).invert()); c.d = V2.x > .03 ? 1 : -1 } const d = c.d || -1 // the arm nearest to the striker plays, the other one rests on the knee
        part(-d, rest[0] - ta, -d * rest[1])
        if (h || c.reach > .03) { // the right arm goes to the striker
          I.copy(M).invert(); if (h) { c.to ??= new THREE.Vector3(); c.to.set(h.x, h.y, h.z) } V2.copy(c.to).applyMatrix4(I).sub(W.set(d * .265, 1.28 + y, 0)); const len = V2.length(); V2.divideScalar(len); const rz = asin(max(-1, min(1, V2.x))), rx = atan2(-V2.z, -V2.y), q = c.reach * c.reach * (3 - 2 * c.reach); part(d, rest[0] + (rx - rest[0]) * q, d * rest[1] + (rz - d * rest[1]) * q, 1 + (max(.7, min(2.3, len / .44)) - 1) * q, c.reach > .9) } else part(d, rest[0], d * rest[1]) }
      const nod = on ? .05 * sin(tt * 3) : -down * .55 * (1 - c.up) * 1; E.set(-nod * (on ? 1 : 1) - c.lean * .55 + m.nod * .15 + (talk ? .05 * sin(t * 8) : 0), max(-.95, min(.95, turn * .72)), .05 * sin(tt * .8)); J.compose(V2.set(0, 1.36 + y, 0), Q.setFromEuler(E), ONE); N.makeTranslation(0, .195, 0); J.multiply(N).premultiply(M); this.heads.put(J, e, c.L); c.hat.matrix.copy(J); c.at ??= new THREE.Vector3(); c.at.setFromMatrixPosition(J)
    }
    for (const m of [this.arm, this.hand]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true } this.heads.end()
  }
}
