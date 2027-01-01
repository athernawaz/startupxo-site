// DUST, SPARKS AND GLITTER with three.quarks, and what flies about when something is hit with Rapier. Rapier is big, so it comes only after the first run has started; until then a simple throw does the job
import * as THREE from 'three'
import * as Q from '../vendor/quarks.js'
import { solid, U } from './kit.js'
import { LANE } from './rules.js'
const V4 = (...a) => new THREE.Vector4(...a), R = Math.random
const soft = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, '#ffff'); g.addColorStop(.45, '#fff8'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) }
const star = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 31; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r) } x.fill(); return new THREE.CanvasTexture(c) }
export class Fx {
  constructor(scene) {
    this.scene = scene; this.b = new Q.BatchedRenderer(); this.b.frustumCulled = false; scene.add(this.b); const S = soft(), T = star(), mat = (map, add) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })
    const grow = (a, b) => new Q.SizeOverLife(new Q.PiecewiseBezier([[new Q.Bezier(a, a + (b - a) * .6, b, b), 0]])), fade = (A, B, a) => new Q.ColorOverLife(new Q.Gradient([[new THREE.Vector3(...A), 0], [new THREE.Vector3(...B), 1]], [[a, 0], [a * .7, .4], [0, 1]])), dust = mat(S), glow = mat(S, 1), shine = mat(T, 1)
    const make = (n, o) => Array.from({ length: n }, () => { const s = new Q.ParticleSystem({ worldSpace: true, looping: false, duration: .6, emissionOverTime: new Q.ConstantValue(0), startColor: new Q.ConstantColor(V4(1, 1, 1, 1)), ...o }); s.emitter.visible = true; scene.add(s.emitter); this.b.addSystem(s); s.pause(); s.emitter.position.y = -50; return s }), burst = (n) => [{ time: 0, count: new Q.ConstantValue(n), cycle: 1, interval: .01, probability: 1 }], I = (a, b) => new Q.IntervalValue(a, b)
    this.kind = {
      dust: make(4, { material: dust, startLife: I(.35, .8), startSpeed: I(.6, 2.6), startSize: I(.35, .8), emissionBursts: burst(12), shape: new Q.HemisphereEmitter({ radius: .3, thickness: 1, arc: 6.283 }), behaviors: [grow(.5, 2.1), fade([.62, .52, .4], [.66, .58, .46], .34)] }),
      coin: make(8, { material: shine, startLife: I(.16, .36), startSpeed: I(1, 4), startSize: I(.14, .34), startRotation: I(0, 6.28), emissionBursts: burst(7), shape: new Q.SphereEmitter({ radius: .25, thickness: 1, arc: 6.283 }), behaviors: [grow(1, .2), fade([1.6, 1.15, .35], [1.5, .6, .1], 1)] }),
      gift: make(3, { material: shine, startLife: I(.4, .9), startSpeed: I(2, 6.5), startSize: I(.2, .5), startRotation: I(0, 6.28), emissionBursts: burst(34), shape: new Q.SphereEmitter({ radius: .4, thickness: 1, arc: 6.283 }), behaviors: [grow(1, .1), fade([1.3, 1.5, .6], [.4, 1.5, 1.2], 1), new Q.GravityForce(new THREE.Vector3(0, -40, 0), 1)].slice(0, 2) }),
      spark: make(3, { material: glow, renderMode: Q.RenderMode.StretchedBillBoard, rendererEmitterSettings: { speedFactor: .03, lengthFactor: 1.5 }, startLife: I(.15, .5), startSpeed: I(3, 10), startSize: I(.05, .11), emissionBursts: burst(26), shape: new Q.HemisphereEmitter({ radius: .2, thickness: 1, arc: 6.283 }), behaviors: [fade([3, 1.8, .7], [2, .5, .1], 1)] }),
    }
    // steps: dust from the feet all the time, more when the run gets faster. Steam over the chai
    this.feet = new Q.ParticleSystem({ worldSpace: true, looping: true, duration: 1, material: dust, emissionOverTime: new Q.ConstantValue(0), emissionOverDistance: new Q.ConstantValue(.55), startLife: I(.35, .7), startSpeed: I(.3, 1), startSize: I(.22, .42), startColor: new Q.ConstantColor(V4(1, 1, 1, 1)), shape: new Q.HemisphereEmitter({ radius: .16, thickness: 1, arc: 6.283 }), behaviors: [grow(.5, 2), fade([.64, .55, .42], [.66, .58, .46], .2)] }); scene.add(this.feet.emitter); this.b.addSystem(this.feet)
    this.i = {}; this.bits = []; this.world = null
  }
  play(k, x, y, z) { const a = this.kind[k], i = this.i[k] = ((this.i[k] || 0) + 1) % a.length, s = a[i]; s.emitter.position.set(x, y, z); s.emitter.updateMatrixWorld(true); s.restart(); s.play() }
  async physics() { if (this.R || this.asked) return; this.asked = true; try { const R_ = (await import('../vendor/rapier.js')).default; await R_.init(); this.R = R_; this.world = new R_.World({ x: 0, y: -16, z: 0 }); this.floor = this.world.createCollider(R_.ColliderDesc.cuboid(30, .5, 400).setTranslation(0, -.42, 0).setFriction(.9)) } catch { this.R = null } }
  // the thing that was hit flies off: fruit and planks from crates and carts, the rest in one piece
  hit(t, line, props, z0) {
    const x = t.lane * LANE, z = -t.a, v = t.hit?.v || 14, list = []; if (this.floor) this.floor.setTranslation({ x: 0, y: -.42, z }); void z0
    if (t.k === 'crate' || t.k === 'cart') { const c = t.k === 'cart' ? [0xf07a14, 0xf58a1e] : [0xf5a81c, 0xe98a1e]; for (let i = 0; i < 16; i++) list.push([props.fruit, x + (R() - .5) * 2, .5 + R() * .9, z + (R() - .5) * .7, 'ball', c[i % 2]]); for (let i = 0; i < 7; i++) list.push([props.plank, x + (R() - .5) * 1.8, .3 + R(), z + (R() - .5) * .6, 'plank']) } else list.push([line.mesh(t), x, .1, z, 'one'])
    for (const [g, a, b, c, k, col] of list) { let m = solid; if (col) { m = this.tint?.[col] || ((this.tint ||= {})[col] = (() => { const q = new THREE.MeshStandardMaterial({ color: col, roughness: .5 }); q.name = 'fruit'; return q })()) } const o = new THREE.Mesh(g, m); o.castShadow = true; o.position.set(a, b, c); this.scene.add(o); const q = { o, t: 0, v: new THREE.Vector3((R() - .5) * 7 + (a - x) * 2, 3 + R() * 5, -v * (.45 + R() * .6)), w: new THREE.Vector3(R() * 12 - 6, R() * 8 - 4, R() * 12 - 6) }; if (k === 'one') { q.v.set((R() - .5) * 5, 6.5, -v * .95); q.w.set(-5, 1, 2) }
      if (this.world) { const D = this.R.RigidBodyDesc.dynamic().setTranslation(a, b, c).setLinvel(q.v.x, q.v.y, q.v.z).setAngvel(q.w).setLinearDamping(.15).setAngularDamping(.5), body = this.world.createRigidBody(D), C = this.R.ColliderDesc; this.world.createCollider((k === 'ball' ? C.ball(.11) : k === 'plank' ? C.cuboid(.4, .06, .03) : C.cuboid(1.1, .3, .25).setTranslation(0, .5, 0)).setRestitution(k === 'ball' ? .5 : .25).setDensity(k === 'ball' ? .6 : 1), body); q.b = body } this.bits.push(q) }
  }
  update(dt, p, on) {
    this.feet.emitter.position.set(p.x, p.y + .12, -p.s + .25); this.feet.emissionOverDistance.value = on ? .5 : 0; if (dt <= 0) return
    if (this.bits.length) { if (this.world) { this.world.timestep = Math.min(.033, dt); this.world.step() } for (const q of this.bits) { q.t += dt; if (q.b) { const a = q.b.translation(), r = q.b.rotation(); q.o.position.set(a.x, a.y, a.z); q.o.quaternion.set(r.x, r.y, r.z, r.w) } else { q.v.y -= 16 * dt; q.o.position.addScaledVector(q.v, dt); if (q.o.position.y < .12) { q.o.position.y = .12; q.v.y *= -.4; q.v.x *= .7; q.v.z *= .7 } q.o.rotation.x += q.w.x * dt; q.o.rotation.z += q.w.z * dt } } this.bits = this.bits.filter((q) => { if (q.t < 4 && q.o.position.z < -p.s + 12) return true; this.scene.remove(q.o); if (q.b) this.world.removeRigidBody(q.b); return false }) }
    this.b.update(Math.min(dt, .05))
  }
  clear() { for (const q of this.bits) { this.scene.remove(q.o); if (q.b) this.world.removeRigidBody(q.b) } this.bits = [] }
}
void U
