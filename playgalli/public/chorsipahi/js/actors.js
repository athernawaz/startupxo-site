// THE THIEF AND THE SIPAHI. Shaped in Blender (tools/people.py); here they get their movement. Every pose is a set of bone angles and they melt into each other.
// The models look along +z and are turned round for the run. Leg or arm forward: minus. Knee: plus. Elbow: minus. Body bent forward: plus
import * as THREE from 'three'
import { GLTFLoader } from '../vendor/gltf.js'
import { Kit, S, solid } from './kit.js'
const BONES = ['hips', 'spine', 'chest', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR'], sin = Math.sin, cos = Math.cos, max = Math.max
const load = async (u) => { for (let i = 0; ; i++) try { return await new GLTFLoader().loadAsync(u) } catch (e) { if (i > 2) throw e; await new Promise((ok) => setTimeout(ok, 400 * 2 ** i)) } }
// each pose: [x, y, z] per bone, and h = how much higher or lower the hips are
const POSE = {
  tuck: { h: .04, spine: [.25, 0, 0], head: [-.1, 0, 0], legL: [-1.25, 0, .05], shinL: [1.5, 0, 0], legR: [.35, 0, 0], shinR: [1.25, 0, 0], armR: [-1.1, 0, -.9], foreR: [-.9, 0, 0], armL: [-.6, 0, .9], foreL: [-1, 0, 0] },
  slide: { h: -.66, hips: [-1.12, 0, .12], spine: [.35, 0, 0], chest: [.2, 0, 0], head: [.55, 0, 0], legL: [-.28, 0, 0], shinL: [.18, 0, 0], legR: [-.75, 0, 0], shinR: [1.25, 0, 0], armR: [.9, 0, -.5], foreR: [-.3, 0, 0], armL: [-.3, 0, .6], foreL: [-.8, 0, 0] },
  fly: { h: 0, hips: [.3, 0, 0], head: [-.35, 0, 0], armR: [-2.95, 0, -.22], foreR: [-.12, 0, 0], armL: [-2.95, 0, .22], foreL: [-.12, 0, 0], legL: [.1, 0, .06], shinL: [.5, 0, 0], legR: [-.35, 0, -.06], shinR: [.9, 0, 0] },
  trip: { h: -.06, hips: [.35, 0, 0], spine: [.35, 0, 0], head: [-.5, 0, 0], armR: [-1.9, 0, -.9], foreR: [-.4, 0, 0], armL: [-1.5, 0, 1.1], foreL: [-.4, 0, 0], legL: [-1.0, 0, 0], shinL: [.5, 0, 0], legR: [.7, 0, 0], shinR: [1.1, 0, 0] },
  sit: { h: -.72, hips: [-.35, 0, 0], spine: [.2, 0, 0], head: [.1, 0, 0], legL: [-1.25, 0, .22], shinL: [.35, 0, 0], legR: [-1.1, 0, -.2], shinR: [.7, 0, 0], armR: [.65, 0, -.35], foreR: [-.1, 0, 0], armL: [.55, 0, .4], foreL: [-.15, 0, 0] },
  ears: { h: -.02, spine: [.12, 0, 0], head: [.3, 0, 0], armR: [-1.5, .1, -.62], foreR: [-2.25, 0, .25], armL: [-1.5, -.1, .62], foreL: [-2.25, 0, -.25], legL: [-.06, 0, .05], legR: [-.06, 0, -.05], shinL: [.12, 0, 0], shinR: [.12, 0, 0] },
  stand: { h: 0, chest: [-.05, 0, 0], armR: [.06, 0, -.1], foreR: [-.25, 0, 0], armL: [.06, 0, .1], foreL: [-.25, 0, 0], legL: [0, 0, .07], legR: [0, 0, -.07] },
  hip: { h: 0, chest: [-.1, 0, 0], armR: [-.5, 0, -.25], foreR: [-1.5, 0, 0], armL: [.45, 0, .75], foreL: [-.9, 0, -1.2], legL: [0, 0, .1], legR: [0, 0, -.1] },
  grab: { h: 0, spine: [.3, 0, 0], armR: [-1.5, 0, .1], foreR: [-.25, 0, 0], armL: [-1.1, 0, .15], foreL: [-.7, 0, 0], legL: [-.35, 0, 0], legR: [.3, 0, 0], shinR: [.2, 0, 0] },
}
export class Actor {
  constructor(g, hold) {
    this.g = new THREE.Group(); this.in = g.scene; this.g.add(this.in); this.b = {}; this.y0 = 0; this.ph = 0; this.w = { run: 0, stand: 1 }; this.t = Math.random() * 9; this.hold = hold; this.a = Object.fromEntries(BONES.map((n) => [n, [0, 0, 0]]))
    g.scene.traverse((o) => { if (o.isBone) this.b[o.name] = o; if (o.isMesh) { const q = o.geometry; if (q.attributes._ak) { q.setAttribute('aK', q.attributes._ak); q.deleteAttribute('_ak') } o.material = solid; o.castShadow = o.receiveShadow = true; o.frustumCulled = false } }); this.y0 = this.b.hips.position.y; this.g.rotation.order = 'YXZ'
  }
  run(ph, k = 1) { // k: how wild
    const a = {}, f = sin(ph), c = cos(ph), leg = (n, f, c) => { a['leg' + n] = [-.2 - .92 * k * f, 0, 0]; a['shin' + n] = [.18 + 1.45 * k * max(0, c) ** 1.15 + .25 * max(0, -f), 0, 0]; a['foot' + n] = [.15 + .35 * max(0, -f), 0, 0] }
    leg('L', f, c); leg('R', -f, -c); a.h = -.05 + .1 * k * f * f; a.hips = [.1, .16 * f * k, .05 * c]; a.spine = [.12, -.1 * f * k, 0]; a.chest = [.06, -.22 * f * k, 0]; a.head = [-.16, .16 * f * k, 0]; a.armL = [.15 + .95 * f * k, 0, .16]; a.armR = [.15 - .95 * f * k, 0, -.16]; a.foreL = [-1.35 + .35 * f, 0, 0]; a.foreR = [-1.35 - .35 * f, 0, 0]; return a
  }
  // want: name of the pose, v: speed for the steps, lean: to the side
  move(dt, want, v = 0, lean = 0, o = {}) {
    this.t += dt; this.ph = (this.ph + dt * (o.beat || 6.2831 * Math.min(3.7, .8 + v / 6.4))) % 6.2831; const w = this.w, fast = o.fast || 14; w[want] ??= 0; let sum = 0; for (const k in w) { w[k] += ((k === want ? 1 : 0) - w[k]) * Math.min(1, dt * fast); if (w[k] < .002 && k !== want) delete w[k]; else sum += w[k] }
    const A = this.a; for (const n of BONES) A[n][0] = A[n][1] = A[n][2] = 0; let h = 0
    for (const k in w) { const q = k === 'run' ? this.run(this.ph, o.wild ?? 1) : POSE[k], u = w[k] / sum; h += (q.h || 0) * u; for (const n of BONES) if (q[n]) for (let i = 0; i < 3; i++) A[n][i] += q[n][i] * u }
    const calm = ((w.stand || 0) + (w.hip || 0) + (w.ears || 0)) / sum; if (calm > .01) { A.chest[0] += .025 * sin(this.t * 1.9) * calm; A.head[1] += (o.look ?? .5 * sin(this.t * .7) * max(0, sin(this.t * .31 + 1))) * calm; A.hips[2] += .03 * sin(this.t * .8) * calm } if (w.trip) { A.armL[0] += .7 * sin(this.t * 24) * w.trip; A.armR[0] -= .7 * sin(this.t * 24) * w.trip } if (w.fly) { A.legL[0] += .2 * sin(this.t * 3) * w.fly; A.legR[0] -= .2 * sin(this.t * 3) * w.fly } if (o.shiver) A.head[2] += .1 * sin(this.t * 17) * o.shiver
    if (this.hold && o.hold !== 0) { const k = (o.hold ?? 1) * (1 - ((w.ears || 0) + (w.sit || 0)) / sum); for (const n in this.hold) for (let i = 0; i < 3; i++) A[n][i] += (this.hold[n][i] - A[n][i]) * k } o.more?.(A)
    for (const n of BONES) this.b[n].rotation.set(A[n][0], A[n][1], A[n][2]); this.b.hips.position.y = this.y0 * (1 + h); this.in.rotation.z = -lean
  }
}
// what is carried sits on the shoulder, and the hand keeps it there. at: place in the chest's own space
const CARRY = {
  aam: { at: [.4, .47, -.06], ry: 1.45, s: .62, arm: { armL: [-2.45, 0, .42], foreL: [-1.0, 0, -.25] } }, patang: { at: [0, .18, -.3], ry: 0, s: 1, arm: {} }, biryani: { at: [.33, .47, -.02], ry: 0, s: .95, arm: { armL: [-2.45, 0, .42], foreL: [-1.0, 0, -.25] } },
  cup: { at: [.3, .1, .28], ry: 0, s: .95, arm: { armL: [-.75, 0, .15], foreL: [-1.3, 0, -.3] } }, bakra: { at: [0, .3, -.06], ry: Math.PI / 2, s: .72, arm: { armL: [-2.0, 0, .5], foreL: [-1.5, 0, -.3] } },
}
export async function actors(scene, props, beasts) {
  const [a, b] = await Promise.all([load('assets/chor.glb'), load('assets/sipahi.glb')]), thief = new Actor(a), cop = new Actor(b), part = (g, to) => { const m = new THREE.Mesh(g, solid); m.castShadow = m.receiveShadow = true; to.add(m); return m }
  const goat = (() => { const k = new Kit(), B = beasts.goat1; for (const q of ['body', 'front', 'back']) { const d = B[q]; if (!d) continue; const g = new THREE.BufferGeometry(); k.put(d.P, d.N, d.I, [1, 1, 1], S.hair); const n = d.P.length / 3, at = k.c.length - n * 3; for (let i = 0; i < n * 3; i++) k.c[at + i] = d.D[i]; for (let i = 0; i < n; i++) k.k[k.k.length - n + i] = d.k[i]; void g } const g = k.build(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -g.boundingBox.min.y - .25, -c.z); return g })()
  const GEO = { aam: props.aam, patang: props.kite, biryani: props.biryani, cup: props.cup, bakra: goat }, carried = part(GEO.aam, thief.b.chest); part(props.stick, cop.b.foreR).position.set(-.0, -.27, .06); cop.b.foreR.children.at(-1).rotation.x = -1.2
  const big = part(props.patang, thief.g); big.visible = false; big.position.set(0, 2.75, .25); big.rotation.x = .55; big.scale.setScalar(2.3)
  // stars over the head after a crash
  const stars = new THREE.Group(); for (let i = 0; i < 5; i++) { const k = new Kit(); k.ball(0, 0, 0, .06, '#ffd84a', S.glow, 1, 6); const m = part(k.build(), stars); m.castShadow = false; m.position.set(cos(i * 1.2566) * .34, 0, sin(i * 1.2566) * .34) } stars.visible = false; stars.position.y = .42; thief.b.head.add(stars)
  scene.add(thief.g, cop.g)
  const me = { thief, cop, big, stars, carried, drop(v) { if (v === (carried.parent === thief.g)) return; if (v) { thief.g.add(carried); carried.position.set(-.8, carried.geometry === goat ? .2 : .27, .25); carried.rotation.set(0, carried.geometry === goat ? .5 : .2, 0); carried.scale.multiplyScalar(1.25) } else { thief.b.chest.add(carried); me.carry(me.k) } }, carry(k) { me.k = k; thief.b.chest.add(carried); const c = CARRY[k]; carried.geometry = GEO[k]; carried.position.set(...c.at); carried.rotation.set(k === 'patang' ? -.1 : 0, c.ry, 0); carried.scale.setScalar(c.s); thief.hold = c.arm; carried.visible = true } }; return me
}
export async function beasts() {
  const get = async () => { for (let i = 0; ; i++) try { const r = await fetch('assets/beasts.json'); if (!r.ok) throw new Error(r.status); return await r.json() } catch (e) { if (i > 2) throw e } }, { head: h, data } = await get(), b = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer, out = {}
  for (const n in h) { out[n] = {}; for (const q in h[n]) { const [o, v, t, ...m] = h[n][q], p = new Uint16Array(b, o, v * 3), nn = new Int8Array(b, o + v * 6, v * 3), c = new Uint8Array(b, o + v * 9, v * 4), off = o + v * 13 + (v * 13) % 2; const P = new Float32Array(v * 3), N = new Float32Array(v * 3), D = new Float32Array(v * 3), k = new Float32Array(v); for (let i = 0; i < v * 3; i++) { P[i] = m[i % 3] + p[i] / 65535 * (m[3 + i % 3] - m[i % 3]); N[i] = nn[i] / 127 } for (let i = 0; i < v; i++) { for (let j = 0; j < 3; j++) D[i * 3 + j] = (c[i * 4 + j] / 255) ** 2; k[i] = c[i * 4 + 3] } out[n][q] = { P, N, D, k, I: new Uint16Array(b, off, t * 3) } } }
  return out
}
