// DUST, STEAM, SPLASHES, LOST SWEETS, BIRDS AND KITES
import * as THREE from 'three'
import * as K from './route.js'
import { U, AIRGLSL, gain, air, Kit, S } from './kit.js'
import { sweet, SPOTS as PILE, RING, plate } from './bike.js'
const SPOTS = K.CITY ? RING : PILE
const N = 260, R = Math.random, V = (...q) => new THREE.Vector3(...q)
export class Fx {
  constructor(scene) {
    this.scene = scene; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3])
    this.a = new Float32Array(N * 4); this.b = new Float32Array(N * 4); g.setAttribute('aP', new THREE.InstancedBufferAttribute(this.a, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(this.b, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = N
    this.light = { value: new THREE.Color(1, 1, 1) }
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAir: U.air, uMist: U.mist, uLow: U.low, uSkyGain: gain, uL: this.light },
      vertexShader: 'attribute vec4 aP, aQ; varying vec2 q; varying vec4 c; varying vec3 r; void main(){ q = position.xy; c = aQ; vec4 v = viewMatrix * vec4(aP.xyz, 1.); r = aP.xyz - cameraPosition; v.xy += position.xy * aP.w; gl_Position = projectionMatrix * v; }',
      fragmentShader: `varying vec2 q; varying vec4 c; varying vec3 r; uniform vec3 uL; ${AIRGLSL}
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
        void main(){ float d = length(q), a = smoothstep(1., .1, d + (n(q * 2.3 + c.r * 40. + r.xz * .02) - .5) * .8) * c.a; if (a < .004) discard; gl_FragColor = vec4(inAir(c.rgb * uL, r, 1.), a); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 9; scene.add(this.mesh)
    this.p = Array.from({ length: N }, () => ({ on: 0 })); this.next = 0
    const gs = K.CITY ? plate.paye() : sweet(); this.food = K.CITY ? { paye: gs, harissa: plate.harissa() } : {}; this.sweets = SPOTS.map(() => { const m = new Kit(); void m; const o = new THREE.Mesh(gs, solidOf()); o.castShadow = true; return o }); this.fly = []
    // birds circle, kites stand over the village
    const bm = new THREE.MeshBasicMaterial({ color: 0x1d1a17, side: THREE.DoubleSide }); air(bm); bm.name = 'bird'
    this.birds = Array.from({ length: 16 }, (_, i) => { const o = new THREE.Group(), w = []; for (const s of [1, -1]) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .16, 0, 0, -.14, s * .34, .05, .02, s * .34, .05, .02, 0, 0, -.14, s * .72, 0, -.16], 3)); q.computeVertexNormals(); const m = new THREE.Mesh(q, bm); o.add(m); w.push(m) } o.w = w; o.s = 60 + i * 122; o.R = 9 + (i * 7) % 17; o.y = 15 + (i * 5) % 14; o.k = i % 2 ? 1 : -1; if (i % 3) o.scale.setScalar(.55); scene.add(o); return o })
    this.kites = [[.2, '#c8263f'], [.45, '#1d8a7a'], [.6, '#e0a31c'], [.85, '#d8407f']].map(([u, c], i) => { const v = K.zone(K.CITY ? 'food' : 'village'), k = new Kit(); k.sheet((a, b) => [(a - b) * .75, (a + b - 1) * .8, .12 * Math.abs(a - b)], 6, 6, c); k.sheet((a, b) => [(a - .5) * .3 * (1 - b), -.8 - b * .4, 0], 2, 2, '#efe6d2'); const o = k.mesh(false), p = K.at(v.a + (v.b - v.a) * u, i % 2 ? 24 : -26); o.base = V(p.x, 21 + i * 3.4, p.z); o.scale.setScalar(1.5); scene.add(o); return o })
  }
  puff(x, y, z, o) { const p = this.p[this.next = (this.next + 1) % N]; Object.assign(p, { on: 1, age: 0, x, y, z, vx: 0, vy: 0, vz: 0, life: 1, r0: .1, r1: .6, a: .5, c: [.6, .5, .38], g: 0, drag: 1.5 }, o) }
  burst(n, x, y, z, sp, o) { for (let i = 0; i < n; i++) { const a = R() * 6.28, v = sp * (.3 + .7 * R()); this.puff(x + Math.cos(a) * .2, y, z + Math.sin(a) * .2, { vx: Math.cos(a) * v * .6, vy: v * R() * .9, vz: Math.sin(a) * v * .6, ...o, life: (o.life ?? 1) * (.6 + .6 * R()) }) } }
  // sweets leave the tray in an arc and roll on the road
  drop(n, m, vx, vz) { for (const o of this.sweets.filter((q) => q.parent === this.tray && q.visible).slice(-n)) { const f = o.clone(); o.visible = false; o.getWorldPosition(f.position); o.getWorldQuaternion(f.quaternion); f.v = V(vx * .55 + (R() - .5) * 3, 2.6 + R() * 1.8, vz * .55 + (R() - .5) * 3); f.spin = V(R() * 14 - 7, R() * 9, R() * 14 - 7); f.t = 0; f.scale.setScalar(1.15); this.scene.add(f); this.fly.push(f) } void m }
  fill(tray, n, dish) { this.tray = tray; if (dish) for (const o of this.sweets) o.geometry = this.food[dish]; this.sweets.forEach((o, i) => { tray.add(o); o.visible = i < n; o.position.set(...SPOTS[i].slice(0, 3)); o.rotation.set(.12 * Math.sin(i * 3), SPOTS[i][3], .12 * Math.cos(i * 5)) }); for (const f of this.fly) this.scene.remove(f); this.fly = [] }
  update(dt, time, eye) {
    this.p.forEach((p, i) => { const a = this.a, b = this.b, j = i * 4; if (!p.on) { a[j + 3] = 0; b[j + 3] = 0; return } p.age += dt; if (p.age > p.life) { p.on = 0; b[j + 3] = 0; return } const u = p.age / p.life, d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; a[j] = p.x; a[j + 1] = p.y; a[j + 2] = p.z; a[j + 3] = p.r0 + (p.r1 - p.r0) * Math.sqrt(u); b[j] = p.c[0]; b[j + 1] = p.c[1]; b[j + 2] = p.c[2]; b[j + 3] = p.a * Math.min(1, u * 8) * (1 - u) })
    this.mesh.geometry.attributes.aP.needsUpdate = this.mesh.geometry.attributes.aQ.needsUpdate = true
    for (const f of [...this.fly]) { f.t += dt; f.v.y -= 9.81 * dt; f.position.addScaledVector(f.v, dt); const y = K.ground(f.position.x, f.position.z) + .02; if (f.position.y < y) { f.position.y = y; f.v.y = Math.abs(f.v.y) > .8 ? -f.v.y * .3 : 0; f.v.x *= .6; f.v.z *= .6; f.spin.multiplyScalar(.5); if (!f.v.y) f.rotation.set(0, f.rotation.y, 0) } f.rotation.x += f.spin.x * dt; f.rotation.z += f.spin.z * dt; if (f.t > 9) { this.scene.remove(f); this.fly.splice(this.fly.indexOf(f), 1) } }
    for (const o of this.birds) { const p = K.at(Math.min(o.s, K.LEN), o.k * 18), a = time * 7 / o.R * o.k + o.s; o.position.set(p.x + Math.cos(a) * o.R, o.y + Math.sin(time * .4 + o.s) * 2, p.z + Math.sin(a) * o.R); o.visible = o.position.distanceTo(eye) < 260; o.rotation.set(0, -a + (o.k > 0 ? 0 : Math.PI), .3); const f = Math.sin(time * 9 + o.s) * Math.max(0, Math.sin(time * .5 + o.s)) * .6 + .1; o.w[0].rotation.z = f; o.w[1].rotation.z = -f }
    this.kites.forEach((o, i) => { o.position.copy(o.base); o.position.x += Math.sin(time * .5 + i) * 3; o.position.y += Math.sin(time * .8 + i * 2) * 1.6; o.rotation.set(-.4, i + .3 * Math.sin(time * .6 + i), .5 * Math.sin(time * .9 + i)) })
  }
}
import { solid } from './kit.js'
const solidOf = () => solid
void S
