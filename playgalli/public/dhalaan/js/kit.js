// THE KIT: photo surfaces, and a builder that joins boxes, tubes and sheets into one mesh, so a whole village is one draw
import * as THREE from 'three'
import { U, lit, NOISE } from './light.js'
// the photos lie on top of each other in one texture, in the order of tools/pack.py. SIZE: metres one photo covers
export const S = { asphalt: 0, rock: 1, scree: 2, wall: 3, sand: 4, soil: 5, bark: 6, planks: 7, plain: 20, metal: 21, cloth: 22, glow: 23, skin: 24, rubber: 25, paint: 26, glass: 27, hair: 28, white: 29 }
export const SIZE = [3.2, 5, 2.6, 2.3, 1.6, 2.2, 1.1, 1.6]
export async function picture(url, o) { for (let i = 0; ; i++) try { const r = await fetch(url); if (!r.ok) throw new Error(r.status + ' ' + url); return await createImageBitmap(await r.blob(), o) } catch (e) { if (i > 2) throw e; await new Promise((ok) => setTimeout(ok, 400 * 2 ** i)) } }
export async function photos(big, tick = () => {}) {
  const a = big ? 1024 : 512, b = big ? 512 : 256, col = new Uint8Array(a * a * 4 * 8), nor = new Uint8Array(b * b * 4 * 8)
  await Promise.all([0, 1].flatMap((i) => [['col', a, col], ['nor', b, nor]].map(async ([n, s, to]) => {
    const im = await picture(`assets/${n}${i}.webp`), c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d', { willReadFrequently: true }), h = im.height / 4
    for (let k = 0; k < 4; k++) { x.drawImage(im, 0, k * h, im.width, h, 0, 0, s, s); to.set(x.getImageData(0, 0, s, s).data, (i * 4 + k) * s * s * 4); await new Promise((ok) => setTimeout(ok)) }
    im.close?.(); tick()
  })))
  const make = (d, s, srgb) => { const t = new THREE.DataArrayTexture(d, s, s, 8); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t }
  U.col.value = make(col, a, true); U.nor.value = make(nor, b, false)
}
// ---- one material for everything solid. aK says which photo or what stuff, the colour multiplies it
export const stuff = (name, more) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 }); m.name = name
  return lit(m, (s) => {
    Object.assign(s.uniforms, { tCol: U.col, tNor: U.nor, uGlow: U.glow })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; varying float vK; varying vec3 vO, vN; ').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vO = position; vN = normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform highp sampler2DArray tCol, tNor; varying float vK; varying vec3 vO, vN; uniform float uGlow; const float SZ[8] = float[8](${SIZE.map((v) => v.toFixed(2)).join(',')}); float rough_ = .85, met_ = 0.; vec3 bumpN = vec3(0.);${NOISE}`)
      .replace('#include <color_fragment>', `
        diffuseColor.rgb *= vColor.rgb; int k_ = int(vK + .5); vec3 dx_ = dFdx(vO), dy_ = dFdy(vO), n_ = abs(normalize(vN)); float dirt = nn(vO.xz * .7 + vO.y * .9) * .6 + nn(vO.xz * 3.1 + vO.yx * 2.3) * .4;
        if (k_ < 8) {
          vec3 T, B; vec2 u; if (n_.y > .7) { u = vO.xz; T = vec3(1,0,0); B = vec3(0,0,1); } else { T = normalize(vec3(vN.z, 0., -vN.x)); u = vec2(dot(vO, T), vO.y); B = vec3(0,1,0); }
          u /= SZ[k_]; vec2 g1 = vec2(dot(dx_, T), dot(dx_, B)) / SZ[k_], g2 = vec2(dot(dy_, T), dot(dy_, B)) / SZ[k_]; vec4 c_ = textureGrad(tCol, vec3(u, vK), g1, g2); vec3 q_ = textureGrad(tNor, vec3(u, vK), g1, g2).rgb; diffuseColor.rgb *= c_.rgb; rough_ = clamp(q_.b, .35, 1.); vec2 d_ = (q_.rg - .5) * 2.; bumpN = T * d_.x + B * d_.y; diffuseColor.rgb *= .74 + .5 * dirt;
        } else if (k_ == 21) { rough_ = .28 + .25 * dirt; met_ = .85; diffuseColor.rgb *= .75 + .4 * dirt; }
        else if (k_ == 22) { rough_ = .95; diffuseColor.rgb *= .86 + .2 * nn(vO.xy * 60.) + .1 * dirt; }
        else if (k_ == 26) { rough_ = .22 + .3 * dirt; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36,.29,.21), .2 * smoothstep(.5, .85, dirt)); } else if (k_ == 27) { rough_ = .06; diffuseColor.rgb *= .5; } else if (k_ == 28) { rough_ = .8; diffuseColor.rgb *= .7 + .6 * nn(vec2(vO.x * 40. + vO.y * 9., vO.z * 14.)); } else if (k_ == 24) rough_ = .55; else if (k_ == 29) { rough_ = .92; diffuseColor.rgb *= .62 + .55 * dirt; } else { rough_ = .6 + .3 * dirt; diffuseColor.rgb *= .78 + .35 * dirt; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met_;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (k_ < 8) normal = normalize(normal + (viewMatrix * vec4(bumpN * .9, 0.)).xyz);')
      .replace('#include <emissivemap_fragment>', 'if (k_ == 23) totalEmissiveRadiance += vColor.rgb * uGlow;')
    more?.(s)
  })
}
export const solid = stuff('solid')

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color(), cache = new Map()
const rgb = (c) => { if (!cache.has(c)) { C.set(c); cache.set(c, [C.r, C.g, C.b]) } return cache.get(c) }
const less = (n, lo = 5) => Math.max(Math.min(n, lo), Math.round(n * Kit.q))
export class Kit {
  static q = 1 // below 1: fewer corners, for things nobody looks at closely
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; this.f = []; this.part = 0; this.m = new THREE.Matrix4(); this.stack = [] }
  at(x, y, z, ry = 0, rx = 0, rz = 0) { this.stack.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)); return this }
  end() { this.m = this.stack.pop(); return this }
  put(P, N, I, col, k) {
    const b = this.p.length / 3, v = V(), nm = new THREE.Matrix3().getNormalMatrix(this.m), c = Array.isArray(col) ? col : rgb(col)
    for (let j = 0; j < P.length; j += 3) { v.set(P[j], P[j + 1], P[j + 2]).applyMatrix4(this.m); this.p.push(v.x, v.y, v.z); v.set(N[j], N[j + 1], N[j + 2]).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c[0], c[1], c[2]); this.k.push(k); this.f.push(this.part) }
    for (const j of I) this.i.push(b + j); return this
  }
  geo(g, col, k = S.plain, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.at(x, y, z, ry, rx, rz); const idx = g.index ? g.index.array : Array.from({ length: g.attributes.position.count }, (_, i) => i); this.put(g.attributes.position.array, g.attributes.normal.array, idx, col, k); return this.end() }
  // middle of the bottom at x, y, z
  box(x, y, z, w, h, d, col = '#fff', k = S.plain, ry = 0, rx = 0, rz = 0) { return this.geo(new THREE.BoxGeometry(w, h, d), col, k, x, y + h / 2, z, rx, ry, rz) }
  cyl(x, y, z, r, h, col, k = S.plain, top = r, n = 14) { n = less(n, 7); return this.geo(new THREE.CylinderGeometry(top, r, h, n), col, k, x, y + h / 2, z) }
  ball(x, y, z, r, col, k = S.plain, sy = 1, n = 14) { n = less(n, 6); const g = new THREE.SphereGeometry(r, n, n * .7 | 0); g.scale(1, sy, 1); return this.geo(g, col, k, x, y, z) }
  ring(x, y, z, r, t, col, k = S.plain, rx = 0, ry = 0, n = 26, m = 8, arc = 6.2832) { n = less(n, 12); m = less(m, 5); return this.geo(new THREE.TorusGeometry(r, t, m, n, arc), col, k, x, y, z, rx, ry) }
  // a soft tube through points, each with its own width and depth: limbs, bodies, trunks, pipes. side = which way the width goes
  tube(pts, rad, col, k = S.plain, n = 10, side = [1, 0, 0], caps = true) { n = less(n, 3 + (n > 5) * 2);
    const P = [], N = [], I = [], pv = pts.map((p) => V(...p)), X = V(...side), T = V(), A = V(), B = V(), L = pv.length
    const R = (i) => (Array.isArray(rad) ? rad[i] : rad), two = (r) => (Array.isArray(r) ? r : [r, r])
    for (let i = 0; i < L; i++) {
      T.copy(pv[Math.min(L - 1, i + 1)]).sub(pv[Math.max(0, i - 1)]).normalize(); A.copy(X).addScaledVector(T, -X.dot(T)); if (A.lengthSq() < 1e-4) A.set(0, 0, 1).addScaledVector(T, -T.z); A.normalize(); B.crossVectors(T, A); const [ra, rb] = two(R(i))
      for (let j = 0; j < n; j++) { const a = j / n * 6.28318, c = Math.cos(a), s = Math.sin(a); P.push(pv[i].x + A.x * c * ra + B.x * s * rb, pv[i].y + A.y * c * ra + B.y * s * rb, pv[i].z + A.z * c * ra + B.z * s * rb); const nx = V().addScaledVector(A, c / ra).addScaledVector(B, s / rb).normalize(); N.push(nx.x, nx.y, nx.z) }
      if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n) }
    }
    if (caps) for (const [i, s] of [[0, -1], [L - 1, 1]]) { T.copy(pv[Math.min(L - 1, i + 1)]).sub(pv[Math.max(0, i - 1)]).normalize().multiplyScalar(s); const c = P.length / 3, [ra, rb] = two(R(i)); P.push(pv[i].x + T.x * Math.min(ra, rb) * .5, pv[i].y + T.y * Math.min(ra, rb) * .5, pv[i].z + T.z * Math.min(ra, rb) * .5); N.push(T.x, T.y, T.z); for (let j = 0; j < n; j++) s > 0 ? I.push(i * n + j, i * n + (j + 1) % n, c) : I.push((j + 1) % n, j, c) }
    return this.put(P, N, I, col, k)
  }
  // a smooth body through a few key slices [x, y, z, half width, half height, squareness 2 = round .. 5 = boxy]
  loft(keys, col, k = S.plain, n = 22, per = 5, side = [1, 0, 0]) { n = less(n, 8); per = less(per, 2);
    const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), Q = [], L = keys.length, K = keys.map((q) => [...q, ...(q.length < 6 ? [2.2] : [])])
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < per; j++) { const t = j / per, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(L - 1, i + 2)]; Q.push(b.map((_, m) => m > 2 && m < 5 ? Math.max(.004, cat(a[m], b[m], c[m], d[m], t)) : cat(a[m], b[m], c[m], d[m], t))) } Q.push(K[L - 1])
    const g = [], X = V(...side), T = V(), A = V(), B = V(), N = [], I = []; Q.forEach((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); A.copy(X).addScaledVector(T, -X.dot(T)).normalize(); B.crossVectors(T, A); for (let j = 0; j < n; j++) { const w = j / n * 6.28318, c = Math.cos(w), s = Math.sin(w), e = 2 / q[5], x = Math.sign(c) * Math.abs(c) ** e * q[3], y = Math.sign(s) * Math.abs(s) ** e * q[4]; g.push(q[0] + A.x * x + B.x * y, q[1] + A.y * x + B.y * y, q[2] + A.z * x + B.z * y) } if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n) } })
    for (const [e, q] of [[0, Q[0]], [1, Q[Q.length - 1]]]) { const c = g.length / 3, o = e * (Q.length - 1) * n; g.push(q[0], q[1], q[2]); for (let j = 0; j < n; j++) e ? I.push(o + j, o + (j + 1) % n, c) : I.push((j + 1) % n, j, c) }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g, 3)); G.setIndex(I); G.computeVertexNormals(); return this.put(g, G.attributes.normal.array, I, col, k)
  }
  // a sheet of cloth or tin through a grid of points, both sides
  sheet(f, nu, nv, col, k = S.cloth) {
    const P = [], N = [], I = [], a = V(), b = V(), c = V()
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, e = .01; const w = Math.min(v, .9); a.set(...f(u, w)); b.set(...f(u + e, w)).sub(a); c.set(...f(u, w + e)).sub(a); a.set(...f(u, v)); b.cross(c).normalize(); P.push(a.x, a.y, a.z); N.push(b.x, b.y, b.z) }
    const w = nv + 1, m = P.length / 3; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * w + j; I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1) }
    const P2 = P.map((v, i) => v - N[i] * .008), N2 = N.map((v) => -v), I2 = I.map((_, i) => m + I[i - i % 3 + 2 - i % 3]); return this.put([...P, ...P2], [...N, ...N2], [...I, ...I2], col, k)
  }
  wire(a, b, sag = .5, r = .012, col = '#17150f') { const p = []; for (let i = 0; i <= 8; i++) { const k = i / 8; p.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]) } return this.tube(p, r, col, S.plain, 4, [0, 1, 0], false) }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.k, 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g }
  mesh(cast = true, mat = solid) { const m = new THREE.Mesh(this.build(), mat); m.castShadow = cast; m.receiveShadow = true; return m }
}
