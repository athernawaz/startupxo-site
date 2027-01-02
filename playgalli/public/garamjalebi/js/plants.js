// WHAT GROWS: trees, crops and grass made of photographed leaves. Everything stands in pieces of 56 m along the road, so what is behind you is not drawn
import * as THREE from 'three'
import * as K from './route.js'
import { GAPS } from './places.js'
import { Kit, S, U, air, picture, solid } from './kit.js'
export const PEEPAL = 0, GUM = 1, SHISHAM = 2, FROND = 3, MUSTARD = 4, GRASS = 5, CANE = 6, KIKAR = 7, SIMBAL = 8
export const amb = { value: new THREE.Color() }

export async function plants(scene, tick) {
  const [c, a] = await Promise.all([picture('assets/plants.webp'), picture('assets/plants_a.webp')]); tick()
  const W = c.width, H = c.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(a, 0, 0); const al = x.getImageData(0, 0, W, H).data; x.drawImage(c, 0, 0); const px = x.getImageData(0, 0, W, H).data; for (let i = 3; i < px.length; i += 4) px[i] = al[i - 1]
  const tex = new THREE.DataTexture(new Uint8Array(px.buffer), W, H); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4; tex.needsUpdate = true
  const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide, alphaTest: .42, alphaToCoverage: true }); mat.name = 'plant'
  air(mat, (s) => {
    Object.assign(s.uniforms, { uTime: U.time, uAmb: amb })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW; uniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec2 o = instanceMatrix[3].xz; float g = .5 + .5 * sin(uTime * .7 - (o.x + o.y) * .06), p = o.x * .7 + o.y * .3; transformed.x += aW * (.10 * g + .05 * sin(uTime * 2.3 + p + position.y)) ; transformed.z += aW * .05 * sin(uTime * 1.7 + p * 1.3 + position.x); }
      #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAmb;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float l_ = dot(diffuseColor.rgb, vec3(.3,.55,.15)), y_ = smoothstep(2.2, 3.4, diffuseColor.r / max(diffuseColor.b, .002)) * smoothstep(.0, .15, diffuseColor.r - diffuseColor.g * .9); diffuseColor.rgb = mix(mix(vec3(l_) * vec3(1.02, 1., .62), diffuseColor.rgb, .58) * .86, diffuseColor.rgb, y_); }')
      .replace('#include <map_fragment>', `#include <map_fragment>\n{ vec2 d_ = max(abs(dFdx(vMapUv)), abs(dFdy(vMapUv))) * vec2(${W}., ${H}.); diffuseColor.a *= 1. + .28 * max(0., log2(max(d_.x, d_.y))); }`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
          float back_ = pow(max(0., dot(normalize(-vViewPosition), directionalLights[0].direction)), 2.); outgoingLight += diffuseColor.rgb * directionalLights[0].color * vec3(.9, 1., .5) * back_ * .16;
        #endif
        outgoingLight += diffuseColor.rgb * uAmb * (.65 + .35 * dot(normal, normalize(viewMatrix[1].xyz)));
        #include <opaque_fragment>`)
  })
  // petals and maize leaves: no photo, only colour, with the same wind and light
  const bloom = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); bloom.name = 'bloom'
  air(bloom, (s) => { Object.assign(s.uniforms, { uTime: U.time, uAmb: amb })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec2 o = instanceMatrix[3].xz; transformed.x += aW * (.07 * sin(uTime * .7 - (o.x + o.y) * .06) + .04 * sin(uTime * 2.3 + o.x + position.y)); }\n#endif')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAmb;').replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uAmb;\n#include <opaque_fragment>') })
  const shapes = () => { const P = [], N = [], C = [], A = [], c = new THREE.Color(); return { tri(a, b, d, n, col, sh = 1, sw = 0) { c.set(col); for (const p of [a, b, d]) { P.push(...p); N.push(...n); C.push(c.r * sh, c.g * sh, c.b * sh); A.push(sw * p[1]) } }, build() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aW', A, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); return g } } }
  // a builder for cards
  const cards = () => { const P = [], N = [], T = [], C = [], A = [], I = []; const V = (...q) => new THREE.Vector3(...q)
    return { quad(base, up, right, w, h, cell, nrm, sh = 1, sw = [0, 1], hang = false) {
      const b = P.length / 3, u0 = (cell % 4) / 4 + .002, u1 = u0 + .246, v0 = (cell >> 2) / 2 + .003, v1 = v0 + .494
      for (const [i, j] of [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]]) { const p = V().copy(base).addScaledVector(right, i * w).addScaledVector(up, j * h); P.push(p.x, p.y, p.z); const n = nrm ? V().copy(nrm).addScaledVector(right, i * .7).addScaledVector(up, (j - .3) * .5).normalize() : V(right.x * i * .5, 1, right.z * i * .5).normalize(); N.push(n.x, n.y, n.z); T.push(i < 0 ? u0 : u1, hang ? (j ? v1 : v0) : (j ? v0 : v1)); const q = sh * (nrm ? 1 : .55 + .45 * j); C.push(q, q, q); A.push(sw[j]) }
      I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3) }, get n() { return I.length / 3 },
    // the j-th third of a palm leaf, so it can bend
    part(p, up, right, w, h, j, nrm, sh) { const b = P.length / 3, v1 = .003 + .494 * (1 - j / 3), v0 = v1 - .494 / 3; for (const [i, q] of [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]]) { P.push(p.x + right.x * i * w + up.x * q * h, p.y + right.y * i * w + up.y * q * h, p.z + right.z * i * w + up.z * q * h); N.push(nrm.x, nrm.y, nrm.z); T.push(.75 + (i < 0 ? .002 : .248), q ? v0 : v1); C.push(sh, sh, sh); A.push((j + q) / 2) } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3) },
    build() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['color', C, 3], ['aW', A, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setIndex(I); return g } } }
  const V = (...q) => new THREE.Vector3(...q), WHITE = '#e9e4d6', RED = '#a8432a'
  // ---- trees. A crown is a cloud of twigs that look outwards; deep inside they are darker
  function tree(kind, seed, big = 1) {
    const r = K.random(seed), k = new Kit(), g = cards(), f = cards(), far = [], rr = (a, b) => a + (b - a) * r()
    const twig = (p, dir, size, cell, centre, R, hang) => { const n = V().copy(p).sub(centre).divideScalar(R), depth = K.clamp(n.length(), 0, 1), up = hang ? V(rr(-.2, .2), -1, rr(-.2, .2)).normalize() : V().copy(dir).normalize(), right = V().crossVectors(up, V(rr(-1, 1), rr(-1, 1), rr(-1, 1))).normalize(), sh = (.42 + .62 * depth ** 1.5) * rr(.85, 1.12); n.y += .35; n.normalize(); g.quad(p, up, right, size, size, cell, n, sh, [.3, 1], hang); far.push([p, up, right, size, cell, n, sh, hang]) }
    if (kind === FROND) {
      const h = 7.5 * big, bend = rr(-.5, .5); k.tube([[0, -.3, 0], [bend * .1, h * .3, 0], [bend * .5, h * .7, 0], [bend, h, 0]], [.27, .2, .18, .2], '#8b8073', S.bark, 9); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = h * (.75 + .24 * i / 26); k.box(bend * (y / h) ** 2 + Math.cos(a) * .2, y, Math.sin(a) * .2, .09, .22, .09, '#7a6a52', S.bark, a, .4) }
      const top = V(bend, h, 0); for (let i = 0; i < 34; i++) { const a = i * 2.39996, lift = 1.25 - 1.95 * (i / 34), L = rr(2.7, 3.4) * big; let p = top.clone(), el = lift, s = .8 - .012 * i; const right = V(-Math.sin(a), 0, Math.cos(a)); for (let j = 0; j < 3; j++) { const up = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); const nrm = V(-Math.cos(a) * Math.sin(el), Math.cos(el), -Math.sin(a) * Math.sin(el)).normalize(); g.part(p, up, right, 1.15 * big, L / 3, j, nrm, s); if (i % 2 === 0) f.part(p, up, right, 1.5 * big, L / 3, j, nrm, s); p = p.clone().addScaledVector(up, L / 3); el -= .5 } }
      return { trunk: k.build(), leaf: g.build(), far: f.build() }
    }
    const spec = { [GUM]: { h: 14, r: 2.6, first: .3, n: 15, lift: 1.1, tw: 13, size: 1.75, col: '#d8cdb8', tr: .24, sq: 1 }, [SHISHAM]: { h: 9.5, r: 3.7, first: .3, n: 13, lift: .75, tw: 17, size: 1.55, col: '#a39580', tr: .24, sq: .8 }, [KIKAR]: { h: 7.2, r: 4.4, first: .34, n: 13, lift: .5, tw: 15, size: 1.7, col: '#8a7a68', tr: .22, sq: .42 }, [PEEPAL]: { h: 11, r: 5.2, first: .25, n: 18, lift: .65, tw: 20, size: 1.7, col: '#b3a690', tr: .5, sq: .75 } }[kind]
    const h = spec.h * big * rr(.9, 1.1), R = spec.r * big, lean = [rr(-.6, .6), rr(-.6, .6)], at = (y) => V(lean[0] * (y / h) ** 1.5 + .12 * Math.sin(y * .9 + seed), y, lean[1] * (y / h) ** 1.5), P = [], Q = []; for (let i = 0; i <= 8; i++) { const y = h * .92 * i / 8; const p = at(y); P.push([p.x, p.y - (i ? 0 : .3), p.z]); Q.push(spec.tr * big * (i ? (1 - i / 9) ** .8 : 1.35) + .015) }
    k.tube(P, Q, spec.col, S.bark, 9); const w = 1.05; k.tube([[P[0][0], .02, P[0][2]], [at(w).x, w, at(w).z]], [spec.tr * big * 1.27, spec.tr * big * 1.03], WHITE, S.white, 9, [1, 0, 0], false); k.tube([[at(w).x, w, at(w).z], [at(w + .22).x, w + .22, at(w + .22).z]], [spec.tr * big * 1.04, spec.tr * big * 1.0], RED, S.white, 9, [1, 0, 0], false)
    const mid = V(lean[0] * .6, h * (kind === GUM ? .68 : .74), lean[1] * .6), RH = kind === GUM ? h * .36 : R * spec.sq
    for (let i = 0; i < spec.n; i++) {
      const u = i / (spec.n - 1), y = h * (spec.first + (.9 - spec.first) * u), a = i * 2.4 + rr(-.4, .4), len = R * (kind === GUM ? (1 - .6 * u) : Math.sqrt(1 - (u * .8) ** 2)) * rr(.8, 1.1), p0 = at(y), el = spec.lift * (.7 + .6 * u), e = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), p1 = p0.clone().addScaledVector(e, len * .55), e2 = V(e.x, kind === KIKAR ? .22 : e.y * .75, e.z).normalize(), p2 = p1.clone().addScaledVector(e2, len * .55), t = spec.tr * big * .34 * (1 - .55 * u)
      k.tube([p0.toArray(), p1.toArray(), p2.toArray()], [t, t * .6, t * .2], spec.col, S.bark, 5)
      for (let j = 0; j < spec.tw; j++) { const q = .3 + .75 * Math.sqrt(r()), base = q < .5 ? p0.clone().lerp(p1, q * 2) : p1.clone().lerp(p2, (q - .5) * 2), off = V(rr(-1, 1), rr(-.5, .8), rr(-1, 1)).multiplyScalar(R * .3); base.add(off); if (j < 2) k.tube([p1.clone().lerp(p2, .3 + .3 * j).toArray(), base.toArray()], [t * .3, .012], spec.col, S.bark, 4); twig(base, off.clone().addScaledVector(e2, R * .25).add(V(0, .35, 0)), spec.size * rr(.8, 1.2) * Math.sqrt(big), kind, mid, Math.max(R, RH), kind === GUM) }
    }
    for (let i = 0; i < far.length; i += 3) { const [p, up, rt, s, cell, n, sh, hang] = far[i]; f.quad(p, up, rt, s * 1.75, s * 1.75, cell, n, sh, [.3, 1], hang) }
    return { trunk: k.build(), leaf: g.build(), far: f.build() }
  }

  // the simbal (red silk cotton tree) in spring: pale trunk, branches in tiers that reach out and turn up, no leaves, big red flowers
  function simbal(seed) {
    const r = K.random(seed), rr = (a, b) => a + (b - a) * r(), k = new Kit(), f = shapes(), far = shapes(), h = rr(10.5, 12.5), BARK = '#e6dccd', REDS = ['#d3122c', '#e02440', '#b80d26', '#e8435a']
    const at = (y) => [.35 * Math.sin(y * .35 + seed), y, .3 * Math.cos(y * .3 + seed)]; k.tube([-.3, 1, 3, 5.5, 8, h].map(at), [.42, .29, .24, .19, .12, .03], BARK, S.bark, 9)
    const flower = ([x, y, z], R, to) => { const a0 = r() * 6, tip = rr(-.2, .8), c = REDS[r() * 4 | 0], n = [rr(-.5, .5), .8, rr(-.5, .5)], sh = rr(.75, 1.15); for (let i = 0; i < 5; i++) { const a = a0 + i * 1.2566, e = a + .75; to.tri([x, y, z], [x + Math.cos(a) * R, y + tip * R, z + Math.sin(a) * R], [x + Math.cos(e) * R * .8, y + tip * R * .7, z + Math.sin(e) * R * .8], n, c, sh) } }
    for (let tier = 0; tier < 7; tier++) { const u = tier / 6, y = h * (.36 + .56 * u), R = 4.6 * (1 - .72 * u ** 1.3), m = tier < 5 ? 5 : 4; for (let i = 0; i < m; i++) { const a = i / m * 6.283 + tier * .7 + rr(-.25, .25), L = R * rr(.8, 1.15), p = at(y), q = (d, up, da = 0) => [p[0] + Math.cos(a + da) * L * d, y + up * L, p[2] + Math.sin(a + da) * L * d], t = .1 * (1 - .6 * u)
      k.tube([p, q(.5, .16), q(1, .5)], [t, t * .6, .018], BARK, S.bark, 5); for (let j = 0; j < 4; j++) { const d = .4 + .17 * j, b = q(d, .1 + .34 * d ** 1.6), e = q(d + .24, .32 + .34 * d, (j % 2 ? 1 : -1) * rr(.25, .5)); k.tube([b, e], [t * .35, .012], BARK, S.bark, 4); for (let n = 0; n < 9; n++) { const v = .25 + .8 * r(), o = [b[0] + (e[0] - b[0]) * v + rr(-.2, .2), b[1] + (e[1] - b[1]) * v + rr(-.05, .25), b[2] + (e[2] - b[2]) * v + rr(-.2, .2)]; flower(o, rr(.16, .27), f); if (n < 3) flower(o, rr(.34, .5), far) } } } }
    return { trunk: k.build(), leaf: f.build(), far: far.build() }
  }
  // one maize plant: a stalk, long leaves that bend over, a cob and the pale tassel on top
  const maize = (() => { const f = shapes(), r = K.random(9), rr = (a, b) => a + (b - a) * r(), G_ = ['#4f8a24', '#5f9c2e', '#447a20', '#6ea838']; for (const a of [0, 1.57]) { const c = Math.cos(a) * .022, s = Math.sin(a) * .022; f.tri([-c, -.1, -s], [c, -.1, s], [0, 2.15, 0], [s * 20, .5, c * 20], '#6f9a3c', .9, .1) }
    for (let i = 0; i < 11; i++) { const a = i * 2.6 + rr(-.4, .4), y = .25 + i * .16, L = rr(.65, .95) * (1 - .25 * i / 11), W = .055, c = [Math.cos(a), Math.sin(a)], col = G_[i % 4], sh = .55 + .5 * i / 11, at = (u) => [c[0] * L * u, y + L * (1.05 * u - 1.15 * u * u), c[1] * L * u], w = (u) => W * Math.sin(Math.min(1, .25 + u) * 2.9) + .004; for (let j = 0; j < 4; j++) { const p = at(j / 4), q = at((j + 1) / 4), e = w(j / 4), g = w((j + 1) / 4), o = (p, e, s) => [p[0] - c[1] * e * s, p[1], p[2] + c[0] * e * s], n = [c[0] * (j / 3 - .4), .9, c[1] * (j / 3 - .4)]; f.tri(o(p, e, -1), o(p, e, 1), o(q, g, 1), n, col, sh, .25); f.tri(o(p, e, -1), o(q, g, 1), o(q, g, -1), n, col, sh, .25) } }
    for (let i = 0; i < 6; i++) { const a = i * 1.05, s = i ? .16 : 0; f.tri([-.012, 2.05, 0], [.012, 2.05, .01], [Math.cos(a) * s, 2.42 - s * .5, Math.sin(a) * s], [0, 1, 0], '#cdb878', 1.1, .25) } for (const a of [0, 1.57]) f.tri([.03, 1.0, .03], [.1, 1.3, .1], [.04 + .05 * Math.cos(a), 1.16, .04 + .05 * Math.sin(a)], [.6, .5, .6], '#a9b552', 1, .2); return f.build() })()
  // a tuft of young rice
  const rice = (() => { const f = shapes(), r = K.random(6); for (let i = 0; i < 8; i++) { const a = i * 2.4, b = r() * 3, x = (r() - .5) * .34, z = (r() - .5) * .34, c = Math.cos(b) * .016, s = Math.sin(b) * .016, h = .36 + .24 * r(), l = .08 + .1 * r(); f.tri([x - c, -.05, z - s], [x + c, -.05, z + s], [x + Math.cos(a) * l, h, z + Math.sin(a) * l], [Math.cos(a) * .3, .9, Math.sin(a) * .3], ['#6fb52e', '#86c93c', '#5ea024'][i % 3], .95, .25) } return f.build() })()
  // petals that have fallen
  const petal = (() => { const f = shapes(), r = K.random(4); for (let i = 0; i < 22; i++) { const q = r() * 6.28, e = 1.1 * r(), x = Math.cos(q) * e, z = Math.sin(q) * e, a = r() * 6, R = .014 + .022 * r(), c = ['#b3122a', '#d22a40', '#96101f', '#c9485a'][i % 4], o = (b, l) => [x + Math.cos(a + b) * R * l, .025 + .012 * (i % 2), z + Math.sin(a + b) * R * l], m = [o(0, 1.7), o(1.1, .9), o(2.4, 1), o(3.9, 1), o(5.2, .9)]; for (let j = 1; j < 4; j++) f.tri(m[0], m[j], m[j + 1], [0, 1, 0], c) } return f.build() })()

  // ---- planting
  const CH = 56, rnd = K.random(77), rr = (a, b) => a + (b - a) * rnd(), species = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = V(), S3 = V(), col = new THREE.Color(), chunks = []
  for (const [kind, n] of [[PEEPAL, 1], [GUM, 3], [SHISHAM, 3], [KIKAR, 2], [FROND, 2]]) { species[kind] = Array.from({ length: n }, (_, i) => tree(kind, 31 * kind + 7 * i + 3)); await new Promise((ok) => setTimeout(ok)) }
  if (!K.CITY) species[SIMBAL] = [simbal(5), simbal(12), simbal(23)]
  const bins = new Map(), bin = (s, key) => { const c = Math.floor(s / CH); if (!bins.has(c)) bins.set(c, new Map()); const m = bins.get(c); if (!m.has(key)) m.set(key, []); return m.get(key) }
  const free = (x, z, d) => { const l = K.locate(x, z); return l.d > K.half(l.s) + d && K.canal(x, z) > K.BANK + .9 && K.paddy(x, z) < 0 && !corn(x, z) }, corn = (x, z) => { if (!K.SEHTI) return false; const l = K.locate(x, z); return K.stretch(l.s) === 'maize' && l.t > 0 && l.t < 36 }
  const addTree = (kind, s, t, sc = 1) => { const p = K.at(s, t); if (!free(p.x, p.z, 3.3)) return; const v = Math.floor(s / CH) % species[kind].length; bin(s, `t${kind}.${v}`).push([p.x, K.ground(p.x, p.z) - .05, p.z, rr(0, 6.28), sc * rr(.82, 1.18), rr(.82, 1.15)]) }
  for (const z of K.ZONES) for (let s = z.a; s < z.b; s += 1) {
    const p = z.place, w = K.half(s)
    // Lahore: big old trees along the Mall and the canal, a park round the mosque, a garden behind the fence and behind the last wall
    if (K.CITY) {
      if (K.crossing(s, 3)) continue; const far = w + K.MEDIAN + K.TWIN, zoo = s > K.zone('zoo').a - 4 && s < K.zone('corner').a + 26
      if (p === 'mall' && s % 13 < 1) { addTree(rnd() < .5 ? PEEPAL : SHISHAM, s, -w - rr(3.9, 4.6), rr(.85, 1.1)); if (rnd() < .7) addTree(rnd() < .6 ? SHISHAM : GUM, s + 5, far + rr(3.6, 4.6)) }
      if (p === 'mall' && zoo) for (let i = 0; i < 2; i++) if (rnd() < .22) addTree([PEEPAL, SHISHAM, GUM, FROND][rnd() * 4 | 0], s, -w - rr(11, 44))
      if (p === 'canal' || p === 'under') { if (s % 8 < 1) addTree(rnd() < .5 ? GUM : SHISHAM, s, 14.6 + rr(7, 8.5), rr(.9, 1.15)); if (s % 14 < 1) addTree(rnd() < .6 ? GUM : SHISHAM, s + 3, 14.6 + rr(12, 20)); if (s % 11 < 1 && p === 'canal') addTree(rnd() < .5 ? SHISHAM : GUM, s, -w - rr(3.6, 4.2), .9) }
      if (p === 'park' && s % 3 < 1) { const t = rr(8, 34); addTree([FROND, SHISHAM, FROND, PEEPAL][rnd() * 4 | 0], s, w + (s > K.zone('mosque').a + 44 ? 30 + t : t), rr(.7, 1)) }
      if (p === 'circular' && s % 23 < 1) addTree(SHISHAM, s, far + 5, .8); if (p === 'mughal' && s % 9 < 1) addTree(GUM, s, 14.6 + rr(7, 10)); if (p === 'gt' && s > K.zone('gt').a + 130 && s % 9 < 1) addTree([FROND, PEEPAL, SHISHAM][rnd() * 3 | 0], s, -w - rr(9, 26)); if (p === 'home' && s % 7 < 1) for (const sd of [-1, 1]) addTree([FROND, SHISHAM, FROND][rnd() * 3 | 0], s, sd * (w + rr(9, 26)), rr(.8, 1.1)); if (p === 'station' && s % 31 < 1) addTree(FROND, s, -w - 6, .8); continue
    }
    if (p === 'canal' || p === 'edge') { if (s % 8 < 1 && rnd() < .85) addTree(rnd() < .55 ? GUM : SHISHAM, s, w + rr(4.1, 4.5)); if (s % 11 < 1 && rnd() < .8) addTree(rnd() < .7 ? SHISHAM : KIKAR, s, -w - rr(4.2, 5.5)) }
    const near = K.stretch(s)
    if (near === 'maize') { if (s % 10 < 1) addTree(rnd() < .7 ? SHISHAM : GUM, s, -w - rr(3.7, 4.6), rr(.9, 1.15)) }
    else if (near === 'rice') { const d = s - K.SEHTI.rice[0]; if (d < 14 && s % 4 < 1) addTree(KIKAR, s, -w - rr(3.5, 4.6), rr(.95, 1.25)); else if (s % 31 < 1) addTree(KIKAR, s, (rnd() < .5 ? -1 : 1) * (w + rr(3.5, 4.2)), rr(.55, .8)) }
    else if (near === 'simbal') { if (s % 12 < 1) for (const sd of [-1, 1]) { const q = s + (sd > 0 ? 5 : 0); if (rnd() < .93) addTree(SIMBAL, q, sd * (w + rr(3.7, 4.5)), rr(.85, 1.1)); else addTree(KIKAR, q, sd * (w + 4), .7) } }
    else if (p === 'avenue') { if (s % 9 < 1 && !(near === 'herd' && s < K.SEHTI.herd[0] + 14)) { addTree(rnd() < .6 ? SHISHAM : GUM, s, w + rr(3.8, 4.4)); addTree(rnd() < .6 ? SHISHAM : GUM, s + 4, -w - rr(3.8, 4.4)) } }
    if (p === 'fields' || p === 'bridge') { if (s % 26 < 1) addTree([KIKAR, SHISHAM, KIKAR, FROND][Math.floor(rnd() * 4)], s, (rnd() < .5 ? -1 : 1) * (w + rr(4, 6))) }
    if (p === 'village' && s % 24 < 1) addTree(rnd() < .5 ? FROND : SHISHAM, s, (rnd() < .5 ? -1 : 1) * rr(16, 26))
    if (p !== 'bazaar' && s % 7 < 1) for (let i = 0; i < 3; i++) { const t = (rnd() < .5 ? -1 : 1) * rr(22, 170), q = K.at(s, t); if (K.inset(q.x, q.z) < 7 || rnd() < .12) addTree([SHISHAM, KIKAR, SHISHAM, GUM, FROND][Math.floor(rnd() * 5)], s, t, rr(.8, 1.1)) }
  }
  if (!K.CITY) {
  // Ladhewall: a big shisham in every open place; the road out of it runs between thorn bushes, as in the videos
  for (const [s, sd] of GAPS) addTree(SHISHAM, s, sd * (K.half(s) + 5.6), 1.05)
  for (let s = K.zone('edge').a + 2; s < K.zone('canal').a + 20; s += 4.5) for (const sd of [-1, 1]) if (rnd() < .6) addTree(KIKAR, s, sd * (K.half(s) + rr(4.6, 7)), rr(.5, .8))
  // Sehti: thin tall trees at the fields and behind the wall
  for (const [d, t] of [[-70, 13], [-52, -15], [-8, -9], [16, -14], [34, 12], [52, 11], [74, 12], [92, 12], [70, -17], [100, -16]]) addTree(d % 4 ? SHISHAM : GUM, K.zone('finish').a + d, t, rr(.75, 1))
  addTree(PEEPAL, K.zone('village').a - 14, -11.5, 1.1); addTree(PEEPAL, K.zone('avenue').a + 26, 11, 1); addTree(PEEPAL, K.zone('yard').a + 32, -13, 1.1)
  }
  // clumps of crops, grass and reeds
  const clump = (cell, w, h, n, sw) => { const g = cards(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .3; g.quad(V(0, -.06, 0), V(0, 1, 0), V(Math.cos(a), 0, Math.sin(a)), w, h, cell, null, 1, [0, sw]) } return g.build() }
  const crops = { mustard: clump(MUSTARD, 1.15, 1.35, 3, .9), wheat: clump(GRASS, .95, .62, 2, .4), cane: clump(CANE, 1.7, 3.0, 3, 1.3), fodder: clump(GRASS, .9, .42, 2, .3), grass: clump(GRASS, .62, .42, 2, .4), reed: clump(GRASS, 1.5, 2.0, 3, 1.6), bush: clump(KIKAR, 1.9, 1.5, 3, .5), rice, corn: clump(CANE, 1.5, 2.55, 2, .9), maize, petal }, plain = new Set(['maize', 'petal', 'rice'])
  const plant = (key, s, p, sc, tint, low = 0) => bin(s, key).push([p.x, K.ground(p.x, p.z) - low, p.z, rnd() * 6.28, sc, ...tint])
  if (K.CITY) for (let s = 2; s < K.LEN; s += .5) { const p = K.place(s), w = K.half(s), green = p === 'canal' ? [w + .5, 8] : p === 'park' ? [w + 5, 24] : p === 'home' ? [w + 1.6, w + 4.8] : null; if (!green || K.crossing(s, 1)) continue; for (let i = 0; i < 2; i++) { const t = rr(...green), q = K.at(s, t), g = rr(.7, 1); plant('grass', s, q, rr(.5, 1), [g, 1.05 * g, .7 * g]); if (p === 'home') plant('grass', s, K.at(s, -t), rr(.5, 1), [g, 1.05 * g, .7 * g]); if (p === 'canal') plant('grass', s, K.at(s, 14.6 + rr(6, 14)), rr(.6, 1.4), [g, g, .7 * g]) } }
  else for (let s = 2; s < K.LEN; s += .5) {
    const pl = K.place(s), w = K.half(s), wild = ['canal', 'edge', 'fields', 'bridge', 'avenue', 'rail'].includes(pl)
    for (const sd of [-1, 1]) {
      if (wild && !(sd > 0 && K.stretch(s) === 'maize')) {
        if (rnd() < .5) { const p = K.at(s, sd * (w + .9 + 5 * rnd() ** .7)); if (free(p.x, p.z, .7) && K.noise(p.x * .3, p.z * .3) > .36) { const g = rr(.7, 1.1), dry = rnd() < .45; plant('grass', s, p, rr(.6, 1.5), dry ? [1.35 * g, 1.0 * g, .6 * g] : [g, g, .8 * g]) } }
        if (rnd() < (pl === 'canal' || pl === 'bridge' ? .26 : .12)) { const p = K.at(s, sd * (w + rr(3.7, 5.6))); if (free(p.x, p.z, 3.2) && !(K.stretch(s) === 'simbal' || K.stretch(s) === 'rice' || (K.stretch(s) === 'herd' && sd < 0 && s < K.SEHTI.herd[0] + 18))) { const dry = rnd() < .5; plant(rnd() < .3 ? 'bush' : 'reed', s, p, rr(.6, 1.15), dry ? [1.5, 1.15, .72] : [.95, .95, .75]) } }
      }
      for (let i = 0; i < 11; i++) {
        const far = rnd() ** 1.5, t = sd * (w + 4.4 + 44 * far), p = K.at(s, t), k = K.plot(p.x, p.z), e = K.inset(p.x, p.z); if (e < 1 || K.paddy(p.x, p.z) > -3 || corn(p.x, p.z) || k === 5 || k === 3 || (pl === 'home' && far < .42)) continue; if (K.canal(p.x, p.z) < K.BANK + 6) continue; if (k === 0 && i % 2) continue
        const l = K.locate(p.x, p.z); if (l.d < K.half(l.s) + 4.2) continue; const g = rr(.8, 1.12), sc = 1 + .5 * far; if (k === 2) { if (i % 3 === 0 && far < .7) plant('cane', s, p, sc * rr(.85, 1.1), [g, g, g]) } else plant(['wheat', 'mustard', 'cane', '', 'fodder'][k], s, p, sc * rr(.8, 1.15), k === 0 ? [.75 * g, 1.05 * g, .6 * g] : k === 4 ? [.7 * g, 1.1 * g, .5 * g] : [g, g, g])
      }
    }
  }
  // bushes against the road behind Ladhewall, and the hedge along the lane in Sehti
  if (!K.CITY) for (let s = K.zone('edge').a - 4; s < K.zone('canal').a + 30; s += .8) for (const sd of [-1, 1]) if (rnd() < .5) { const p = K.at(s, sd * (K.half(s) + rr(3.7, 5.4))); if (free(p.x, p.z, 3.3)) { const g = rr(.7, 1); plant('bush', s, p, rr(.8, 1.6), [g, g, .8 * g]) } }
  if (!K.CITY) for (let s = K.zone('finish').a + 52; s < K.FINISH - 1; s += .45) for (const t of [2.3, 3.1]) { const g = rr(.55, .85); plant('bush', s, K.at(s, K.half(s) + t + rr(-.2, .2)), rr(1.1, 1.5), [g, 1.05 * g, .7 * g], .45); if (rnd() < .3) plant('grass', s, K.at(s, K.half(s) + 1.9), rr(.6, 1.1), [g, g, .8 * g]) }
  // the country before Sehti
  if (K.SEHTI) { const { maize: M_, rice: W_, simbal: R_, herd: H_ } = K.SEHTI, put = (key, s, t, y, sc, tint) => { const p = K.at(s, t); bin(s, key).push([p.x, y ?? K.ground(p.x, p.z), p.z, rnd() * 6.28, sc, ...tint]) }
    for (let s = M_[0] + 2; s < M_[1] - 1; s += .4) for (let j = 0; j < 4; j++) { const g = rr(.85, 1.1); put('maize', s + rr(-.12, .12), K.half(s) + 3.7 + j * .7 + rr(-.1, .1), null, rr(1.12, 1.38), [g, .93 * g, g]) }
    for (let s = M_[0] + 2; s < M_[1] - 1; s += .5) for (let j = 0; j < 7; j++) { const g = rr(1, 1.35); put('corn', s, K.half(s) + 6.4 + 27 * rnd() ** 1.3, null, rr(1.02, 1.25), [.9 * g, 1.25 * g, .5 * g]) }
    for (let s = W_[0] + 1.5; s < W_[1] - 1.5; s += .25) for (const sd of [-1, 1]) for (let j = 0; j < 12; j++) { const t = K.half(s) + 5.6 + 39 * rnd() ** 1.35, green = sd < 0 || t > 27; if (Math.abs(t - 26.5) < 1 || (!green && rnd() < .66)) continue; const g = rr(.85, 1.15), sc = (1 + .5 * t / 45) * rr(.8, 1.1); put('rice', s, sd * t, K.RICE - .07, green ? sc : sc * .72, green ? [g, g, g] : [1.1 * g, .8 * g, .8 * g]) }
    for (let s = W_[0] - 4; s < W_[1] + 4; s += .3) for (const sd of [-1, 1]) { const g = rr(.9, 1.2); put('grass', s, sd * (K.half(s) + rr(2.4, 4.9)), null, rr(.6, 1.1), [.9 * g, 1.5 * g, .55 * g]) } // the green bank
    for (let s = R_[0] - 4; s < R_[1] + 4; s += .09) { const sd = rnd() < .5 ? -1 : 1, t = K.half(s) * (rnd() < .5 ? rr(.72, 1.1) : rr(0, 1)) + (rnd() < .4 ? rr(0, 4) : 0); put('petal', s, sd * t, null, rr(.7, 1.3), [1, 1, 1]) }
    for (let s = H_[0]; s < H_[1]; s += .9) for (const sd of [-1, 1]) if (rnd() < .6 && !(sd < 0 && s < H_[0] + 24)) { const g = rr(.8, 1.15); put('bush', s, sd * (K.half(s) + rr(4, 6.5)), null, rr(.8, 1.5), [g, 1.15 * g, .75 * g]) } }
  tick()
  const inst = (geo, m, list, tinted, cast) => { const o = new THREE.InstancedMesh(geo, m, list.length); list.forEach((q, i) => { M.compose(P3.set(q[0], q[1], q[2]), Q.setFromEuler(E.set(0, q[3], 0)), S3.setScalar(q[4])); o.setMatrixAt(i, M); if (tinted) o.setColorAt(i, q.length > 6 ? col.setRGB(q[5], q[6], q[7]) : col.setScalar(q[5])) }); o.castShadow = cast; o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); return o }
  for (const [c, m] of bins) { const p = K.at(Math.min(c * CH + CH / 2, K.LEN)), ch = { p: V(p.x, p.y, p.z), near: [], far: [], crop: [], grass: [], all: [] }
    for (const [key, list] of m) { if (key[0] === 't' && key[1] <= '9') { const [kind, v] = key.slice(1).split('.').map(Number), t = species[kind][v], tr = inst(t.trunk, solid, list, false, true), m_ = kind === SIMBAL ? bloom : mat, a = inst(t.leaf, m_, list, true, true), b = inst(t.far, m_, list, true, false); ch.near.push(a); ch.far.push(b); ch.all.push(tr); tr.castShadow = true } else { const o = inst(crops[key], plain.has(key) ? bloom : mat, list, true, key === 'cane' || key === 'reed'); ch[key === 'grass' || key === 'petal' ? 'grass' : 'crop'].push(o) } }
    chunks.push(ch) }
  // far away four pieces are drawn as one, with one shape for each kind of tree: on the straight road out of Ladhewall one sees many pieces at once
  const groups = new Map(); for (const [c, m] of bins) { const g = Math.floor(c / 4); if (!groups.has(g)) groups.set(g, { kinds: new Map(), chunks: [], all: [] }); const o = groups.get(g); for (const [key, list] of m) if (key[0] === 't' && key[1] <= '9') { const kind = +key.slice(1).split('.')[0]; o.kinds.set(kind, [...(o.kinds.get(kind) || []), ...list]) } }
  chunks.forEach((c, i) => { c.group = groups.get(Math.floor([...bins.keys()][i] / 4)); c.group.chunks.push(c) }); for (const g of groups.values()) for (const [kind, list] of g.kinds) g.all.push(inst(species[kind][0].trunk, solid, list, false, false), inst(species[kind][0].far, kind === SIMBAL ? bloom : mat, list, true, false))
  return { chunks, near: 75, crop: 230, far: 620, update(eye) { for (const g of groups.values()) { const d = Math.min(...g.chunks.map((c) => c.p.distanceTo(eye))); g.on = d > 170; for (const o of g.all) o.visible = g.on && d < this.far } for (const c of chunks) { const d = c.p.distanceTo(eye), n = d < this.near, out = d > this.far || c.group.on; c.all.forEach((o) => o.visible = !out); for (const o of c.crop) o.visible = d < this.crop; if (out) { for (const l of [c.near, c.far, c.grass]) for (const o of l) o.visible = false; continue } for (const o of c.near) o.visible = n; for (const o of c.far) o.visible = !n; for (const o of c.crop) o.visible = d < this.crop; for (const o of c.grass) o.visible = d < 90 } } }
}
