// THE RIDER: one skin over 17 bones. Every pose is given by where hips, hands and head are; arms and legs find their own way (two bones each), so the feet never leave the board
import * as THREE from 'three'
import { solid, stuff, Kit, S } from './kit.js'
import { U } from './light.js'
const V = (x, y, z) => new THREE.Vector3(x, y, z)
// colours by slot: kurta, shalwar, vest, skin, eyes, helmet, strap, gloves, puck, shoes, soles, scarf, hair
export const PEOPLE = [
  { name: 'Bilal', ur: 'بلال', c: ['#dfe6e6', '#dfe6e6', '#4a2a1c', '#a8704a', '#17110d', '#b3201a', '#161412', '#2a2420', '#e8b21e', '#8c5a2e', '#e9e2d0', '#1f8a84', null], deck: 0 },
  { name: 'Zara', ur: 'زارا', c: ['#c2185b', '#f0c25a', '#1f4f8a', '#b57d55', '#17110d', '#f2ead8', '#161412', '#2a2420', '#1f8a84', '#f4efe4', '#c2185b', '#f0c25a', '#1a120d'], deck: 1 },
  { name: 'Karim', ur: 'کریم', c: ['#6d8a5a', '#d9ceb2', '#2b2b33', '#9c6743', '#17110d', '#e0a31c', '#161412', '#2a2420', '#b3201a', '#3a3a42', '#e9e2d0', '#b8402c', null], deck: 2 },
]
let raw
export async function body() { if (raw) return raw; const b = await (await fetch('assets/rider.bin?v=1')).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; const I = new Uint16Array(b.slice(o, o += h.t * 2)), P = new Int16Array(b.slice(o, o += h.n * 6)), N = new Int8Array(b.slice(o, o += h.n * 3)), B = new Uint8Array(b.slice(o, o += h.n * 4)), W = new Uint8Array(b.slice(o, o += h.n * 4)), F = new Uint8Array(b.slice(o, o += h.n)); return raw = { h, I, P, N, B, W, F } }
const cloth = stuff('rider', (s) => { s.uniforms.uTime = U.time; s.uniforms.uWind = U.wind
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFl;').replace('#include <skinning_vertex>', `#include <skinning_vertex>
  { float w = uWind, t = uTime * (7. + 5. * w), p = position.y * 15. + position.x * 9. + position.z * 7.; float k = aFl * w; transformed.z += k * (.20 + .055 * sin(t + p)); transformed.x += k * .055 * sin(t * 1.27 + p * .8 + 1.); transformed.y += k * (.05 + .045 * sin(t * .9 + p * 1.1)); }`) })
const Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), a = V(), b = V(), c = V(), d = V(), e = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), ONE = V(1, 1, 1)
// turned so that the bone's own line goes along dir, and the front of the knee or elbow towards pole
function look(out, from, dir, pole0, pole) { const B = (x, p) => { const X = x.clone().normalize(), Z = p.clone().addScaledVector(X, -p.dot(X)).normalize(); return new THREE.Matrix4().makeBasis(X, new THREE.Vector3().crossVectors(Z, X), Z) }; const m = B(dir, pole).multiply(B(from, pole0).transpose()); return out.setFromRotationMatrix(m) }

export class Person {
  constructor(data, who) {
    const g = new THREE.BufferGeometry(), { h } = data, P = new Float32Array(h.n * 3), C = new Float32Array(h.n * 3), K = new Float32Array(h.n), col = new THREE.Color(), skip = new Set(); for (let i = 0; i < P.length; i++) P[i] = data.P[i] / 16000
    for (const p of h.parts) { const v = who.c[p.slot]; if (!v) { skip.add(p); continue } col.set(v); for (let i = p.v[0]; i < p.v[0] + p.v[1]; i++) { let s = 1; if (p.n === 'helmet' && Math.abs(P[i * 3]) < .016) { C[i * 3] = .8; C[i * 3 + 1] = .72; C[i * 3 + 2] = .5; K[i] = p.kind; continue } s = p.kind === 24 ? .8 : .62; const m = (col.r + col.g + col.b) / 3; C[i * 3] = (col.r * .86 + m * .14) * s; C[i * 3 + 1] = (col.g * .86 + m * .14) * s; C[i * 3 + 2] = (col.b * .86 + m * .14) * s; K[i] = p.kind; if (p.n === 'vest') { if (P[i * 3 + 1] < .965 || P[i * 3 + 1] > 1.39) { C[i * 3] = .42; C[i * 3 + 1] = .25; C[i * 3 + 2] = .06 } } if (p.n === 'kurta' && P[i * 3 + 1] < .552) { C[i * 3] *= .7; C[i * 3 + 1] *= .72; C[i * 3 + 2] *= .8 } } }
    const I = []; for (const p of h.parts) if (!skip.has(p)) for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) I.push(data.I[i])
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(data.N, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1)); g.setAttribute('aFl', new THREE.BufferAttribute(data.F, 1, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(data.B, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(data.W, 4, true)); g.setIndex(I)
    this.at = {}; this.bones = {}; const list = h.bones.map((q) => { const o = new THREE.Bone(); o.name = q.n; this.at[q.n] = V(...q.at); this.bones[q.n] = o; o.matrixAutoUpdate = false; return o }); this.skin = new THREE.SkinnedMesh(g, cloth); this.skin.frustumCulled = false; this.skin.castShadow = this.skin.receiveShadow = true
    // all bones hang directly on the body: their places are worked out here in body space
    this.root = new THREE.Group(); this.root.add(this.skin); list.forEach((o) => this.skin.add(o)); this.list = list; this.inv = list.map((o) => new THREE.Matrix4().makeTranslation(this.at[o.name].clone().negate())); this.skin.bind(new THREE.Skeleton(list, this.inv), new THREE.Matrix4())
    this.p = null
  }
  set(n, pos, rot) { this.bones[n].matrix.compose(pos, rot, ONE); this.bones[n].matrixWorldNeedsUpdate = true }
  limb(u, l, end, A, T, pole, pole0, eq) { const { at } = this, L1 = at[l].distanceTo(at[u]), L2 = at[end].distanceTo(at[l]); d.copy(T).sub(A); let D = Math.min(d.length(), (L1 + L2) * .998); d.normalize(); const cs = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), sn = Math.sqrt(Math.max(0, 1 - cs * cs)); e.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); const mid = A.clone().addScaledVector(d, L1 * cs).addScaledVector(e, L1 * sn), tip = A.clone().addScaledVector(d, D)
    const r1 = look(new THREE.Quaternion(), at[l].clone().sub(at[u]), mid.clone().sub(A), pole0, e), r2 = look(new THREE.Quaternion(), at[end].clone().sub(at[l]), tip.clone().sub(mid), pole0, e); this.set(u, A, r1); this.set(l, mid, r2); this.set(end, tip, eq || r2) }
  // p: hip [x, y, z], yaw, pitch and roll of hips, chest and head, hands, feet. x is the rider's left when the body looks to +z
  pose(p) {
    const E = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'YXZ')), { at } = this, hq = E(p.hr), cq = E(p.cr), sq = hq.clone().slerp(cq, .5), nq = cq.clone().slerp(E(p.nr), .5), kq = E(p.nr), hp = V(...p.hip)
    const step = (A, B, P, q) => at[B].clone().sub(at[A]).applyQuaternion(q).add(P), sp = step('hips', 'spine', hp, hq), cp = step('spine', 'chest', sp, sq), np = step('chest', 'neck', cp, cq), kp = step('neck', 'head', np, nq); this.set('hips', hp, hq); this.set('spine', sp, sq); this.set('chest', cp, cq); this.set('neck', np, nq); this.set('head', kp, kq)
    for (const [s, i] of [['L', 0], ['R', 1]]) { const A = step('hips', 'th' + s, hp, hq), f = p.feet[i], fq = E([0, f[3], 0]); this.limb('th' + s, 'sh' + s, 'fo' + s, A, V(f[0], f[1] + at.foL.y, f[2]), V(...(p.knee?.[i] || [Math.sin(f[3]), 0, Math.cos(f[3])])), V(0, 0, 1), fq); const B = step('chest', 'ua' + s, cp, cq); this.limb('ua' + s, 'fa' + s, 'ha' + s, B, V(...p.hands[i]), V(...(p.elbow?.[i] || [0, -1, -.3])).applyQuaternion(i === 2 ? hq : cq), V(0, -.6, -.8)) }
    this.skin.skeleton.update?.()
  }
}
// ---- poses. Board space: the board rolls towards -z. The rider stands across it, left foot in front, chest to the right (+x) and turned half forward
const B = .085, F = [[.02, B, -.30, 1.05], [-.02, B, .27, 1.5]], YAW = Math.PI / 2 // body looks to +x
// the numbers of a pose are written for a body that looks to +x, so the rider's left is -z (forward)
export const POSE = {
  stand: { hip: [-.03, .90, -.02], hr: [.10, 1.75, 0], cr: [.20, 2.1, 0], nr: [.05, 2.95, 0], hands: [[.20, 1.0, -.55], [.02, 1.02, .52]], feet: F },
  tuck: { hip: [-.13, .60, .05], hr: [.75, 2.2, 0], cr: [1.22, 2.75, 0], nr: [.18, 3.1, 0], hands: [[-.10, .62, .30], [.15, .60, .32]], feet: [[.02, B, -.30, 1.5], [0, B, .22, 1.9]], elbow: [[.4, .5, -1], [-.4, .5, -1]] },
  heel: { hip: [-.30, .66, .0], hr: [.35, 1.65, 0], cr: [.55, 1.95, 0], nr: [.1, 2.95, 0], hands: [[.34, .92, -.52], [.28, .98, .40]], feet: F }, // leans to the left, sits
  toe: { hip: [.20, .68, .02], hr: [.30, 1.75, 0], cr: [.65, 2.2, 0], nr: [.05, 2.95, 0], hands: [[.50, .72, -.46], [-.12, 1.02, .50]], feet: F },  // leans to the right, over the toes
  slideL: { hip: [-.58, .50, .05], hr: [.25, 1.75, .15], cr: [.35, 2.0, .25], nr: [.1, 2.9, .1], hands: [[.12, .98, -.50], [-1.05, .13, .20]], feet: F }, // hand down behind the back
  slideR: { hip: [.34, .52, .0], hr: [.55, 1.7, 0], cr: [1.0, 1.95, -.1], nr: [.1, 2.8, 0], hands: [[1.02, .13, -.18], [.12, 1.02, .55]], feet: [[.02, B, -.30, 1.3], [-.02, B, .27, 1.7]] },
  push: { hip: [-.02, .88, -.18], hr: [.25, 2.6, 0], cr: [.35, 2.75, 0], nr: [.05, 3.05, 0], hands: [[-.28, .95, .05], [.30, 1.02, -.42]], feet: [[.02, B, -.28, 2.6], [.20, .0, .1, 3.1]], knee: [[.3, 0, -1], [.2, 0, -1]] },
  cheer: { hip: [-.02, .92, -.02], hr: [.0, 1.7, 0], cr: [-.08, 2.0, 0], nr: [-.1, 2.8, 0], hands: [[.10, 1.78, -.42], [.0, 1.78, .38]], feet: F, elbow: [[0, -1, 0], [0, -1, 0]] },
  fall: { hip: [-.1, .32, .1], hr: [-.5, 1.7, .5], cr: [.3, 2.0, .7], nr: [.3, 2.3, .3], hands: [[.3, .5, -.6], [-.5, .25, .5]], feet: [[.5, .1, -.35, 1.1], [.45, .35, .3, 1.6]] },
}
const mixA = (p, q, k) => p.map((v, i) => Array.isArray(v) ? mixA(v, q[i], k) : v + (q[i] - v) * k), EL = [[0, -1, -.3], [0, -1, -.3]], KN = F.map((f) => [Math.sin(f[3]), 0, Math.cos(f[3])]), full = (p) => ({ ...p, elbow: p.elbow || EL, knee: p.knee || KN })
export const mix = (p, q, k) => { p = full(p); q = full(q); const o = {}; for (const n in p) o[n] = mixA(p[n], q[n], k); return o }
// ---- the board: a long deck with a truck-art picture below and grip above
export function board(art, n) {
  const k = new Kit(), g = new THREE.Group(), pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1, w = .118 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 4.5)), .5) * (1 - .12 * Math.cos(t * 3.14)); pts.push([0, B - .012 + .018 * t * t, t * .5, Math.max(.01, w), .0065, 5]) } k.loft(pts, '#2b2724', S.rubber, 16, 1); const c = ['#1f8a84', '#c2185b', '#e0a31c'][n]
  for (const z of [-.33, .33]) { k.box(0, B - .045, z, .055, .03, .075, '#cfcac0', S.metal); k.tube([[-.095, .042, z], [.095, .042, z]], .009, '#bdb8ae', S.metal, 8); k.box(0, .035, z, .1, .022, .026, '#cfcac0', S.metal) }
  const m = new THREE.Mesh(k.build(), solid); m.castShadow = true; g.add(m); const w = new Kit(); w.tube([[-.026, 0, 0], [-.02, 0, 0], [.02, 0, 0], [.026, 0, 0]], [.027, .035, .035, .027], c, S.paint, 16); w.tube([[-.0268, 0, 0], [.0268, 0, 0]], .012, '#ddd8cc', S.metal, 8); const wg = w.build(); g.wheels = [-.33, .33].flatMap((z) => [-.1, .1].map((x) => { const q = new THREE.Mesh(wg, solid); q.position.set(x, .037, z); q.castShadow = true; g.add(q); return q }))
  if (art) { const p = new THREE.PlaneGeometry(.2, .78); p.rotateX(Math.PI / 2); const u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (n + u.getX(i)) / 3 * .5 + .5, u.getY(i) * .5); const q = new THREE.Mesh(p, art); q.position.y = B - .0135; g.add(q) }
  return g
}
// puts rider and board where the rules say, and blends the poses softly
export class Skater {
  constructor(data, i, art) { this.who = PEOPLE[i]; this.g = new THREE.Group(); this.tilt = new THREE.Group(); this.g.add(this.tilt); this.deck = board(art, this.who.deck); this.man = new Person(data, this.who); this.tilt.add(this.deck, this.man.root); this.k = { tuck: 0, l: 0, sl: 0, sr: 0, push: 0, cheer: 0, fall: 0 }; this.t = Math.random() * 9; this.cur = full(POSE.stand) }
  update(r, place, dt, { down = 0, cheer = 0 } = {}) {
    this.t += dt; const k = this.k, soft = (n, v, s) => { k[n] += (v - k[n]) * Math.min(1, dt * s) }, b = r.beta; soft('tuck', r.tuck, 7); soft('l', Math.max(-1, Math.min(1, r.lean * 1.5)), 7); soft('sl', b < -.15 ? Math.min(1, -b * 1.1) : 0, 9); soft('sr', b > .15 ? Math.min(1, b * 1.1) : 0, 9); soft('push', r.v < 6.5 && !down && !cheer ? 1 : 0, 5); soft('cheer', cheer, 4); soft('fall', down ? 1 : 0, 9)
    let p = full(POSE.stand); const t = this.t; if (k.push > .02) { const s = Math.sin(t * 5), q = mix(POSE.push, POSE.push, 0); q.feet[1] = [.2, Math.max(0, -Math.cos(t * 5)) * .16, .05 + .34 * s, 3.1]; p = mix(p, q, k.push) }
    p = mix(p, k.l < 0 ? POSE.heel : POSE.toe, Math.abs(k.l) * .85 * (1 - k.push)); p = mix(p, POSE.tuck, k.tuck); p = mix(p, POSE.slideL, k.sl); p = mix(p, POSE.slideR, k.sr); if (k.cheer > .01) p = mix(p, POSE.cheer, k.cheer); if (k.fall > .01) p = mix(p, POSE.fall, k.fall)
    const sh = Math.min(1, r.v / 20); p.hip[1] += Math.sin(t * 9) * .004 * sh + Math.sin(t * 2.1) * .006; p.hands[0][1] += Math.sin(t * 2.7) * .025 * (1 - k.tuck); p.hands[1][1] += Math.sin(t * 2.3 + 1) * .025 * (1 - k.tuck) * (1 - k.sl)
    this.man.pose(p); this.g.position.set(place.x, place.y + .03, place.z); this.g.rotation.set(Math.atan(place.g) * Math.cos(r.psi), -(place.h + r.psi), 0, 'YXZ')
    // in a slide the board turns across while the body keeps looking down the road
    this.tilt.rotation.y = -b * .92; this.tilt.rotation.z = -k.l * .10 * (1 - k.push); this.man.root.rotation.y = b * .22; this.tilt.position.y = 0; for (const w of this.deck.wheels) w.rotation.x -= r.v * Math.cos(b) * dt / .037
    if (down) { this.deck.position.z -= dt * 3; this.deck.position.x += dt * .8; this.deck.rotation.y += dt * 3 } else { this.deck.position.multiplyScalar(0); this.deck.rotation.y = 0 }
  }
}
