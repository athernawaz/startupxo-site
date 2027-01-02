// THE GROUND: a fine mesh of the road with every hole in it, the flyover, the water, and plain land on both sides
import * as THREE from 'three'
import { S, U, air, NOISE, PHOTO, Kit, solid } from './kit.js'
import { EDGE, WALL } from './road.js'
const roadMat = (() => { const m = new THREE.MeshStandardMaterial({ roughness: .9 }); m.name = 'road'; return air(m, (s) => {
  Object.assign(s.uniforms, { tCol: U.col, tNor: U.nor })
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; varying vec4 vR; varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR; vO = position;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vR; varying vec3 vO; float rough_ = .9; vec3 bump_ = vec3(0.);${NOISE}${PHOTO}
    vec3 two(float l, float z, out vec3 n){ vec2 a = vO.xz / z, b = vec2(vO.x * .8 - vO.z * .6, vO.x * .6 + vO.z * .8) / (z * 1.37); float k = smoothstep(.35, .65, nn(vO.xz * .23)); vec3 p = texture(tNor, vec3(a, l)).rgb, q = texture(tNor, vec3(b, l)).rgb; n = mix(p, q, k); return mix(texture(tCol, vec3(a, l)).rgb, texture(tCol, vec3(b, l)).rgb, k); }`)
    .replace('#include <color_fragment>', `
      float s_ = vR.x, x_ = vR.y, br = vR.z, deep = vR.w, edge = nn(vO.xz * 3.3) * .6 + nn(vO.xz * 9.) * .4; vec3 na, nb, nc; vec3 tar = two(0., 3.4, na), pat = two(14., 2.6, nb), soil = two(1., 2.4, nc);
      float patch_ = smoothstep(.56, .6, nn(vec2(s_ * .11, x_ * .34 + 7.)) ) ; tar = mix(tar, pat, patch_ * .9) * .84; na = mix(na, nb, patch_);
      // cracks, oil in the middle of a lane, dust towards the edges
      float cr = abs(nn(vO.xz * 1.1) - .5) + .35 * abs(nn(vO.xz * 3.7) - .5); tar *= mix(.42, 1., smoothstep(.0, .035, cr + .02 * edge)); float oil = exp(-pow(mod(x_ + 6.2, 4.13) - 2.06, 2.) * 1.6); tar *= 1. - .2 * oil * nn(vec2(s_ * .2, x_));
      float side = smoothstep(4.4, 6.2, abs(x_)) ; vec3 dust = vec3(.47, .36, .25); tar = mix(tar, dust * (.7 + .5 * edge), (.12 + .5 * side) * smoothstep(.25, .8, nn(vO.xz * .5) + side * .5));
      // worn lane marks
      float lane = smoothstep(.09, .05, abs(mod(x_ + 6.2, 4.13) - .0)) + smoothstep(.09, .05, abs(mod(x_ + 6.2, 4.13) - 4.13)); lane *= step(abs(x_), 3.) * step(fract(s_ / 9.), .42); float line = smoothstep(.09, .05, abs(x_ - 5.95)); tar = mix(tar, vec3(.78, .75, .66), max(lane, line * .8) * smoothstep(.35, .62, edge + .12) * .75);
      float q = smoothstep(.32, .6, br + (edge - .5) * .55); soil = mix(vec3(dot(soil, vec3(.33))) * vec3(1.16, 1., .8), soil, .45); vec3 earth = soil * mix(vec3(1.02, .94, .84), vec3(.6, .5, .42), clamp(deep * 3.2, 0., 1.)); float rim = smoothstep(.1, .42, br + (edge - .5) * .5) * (1. - q); tar *= 1. - .45 * rim; vec3 c_ = mix(tar, earth, q); bump_ = mix(na, nc, q); rough_ = mix(.82, .97, q);
      c_ *= 1. - .38 * clamp(deep * 2.4, 0., 1.); diffuseColor.rgb = c_;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec2 e_ = (bump_.rg - .5) * 2.; normal = normalize(normal + (viewMatrix * vec4(e_.x * 1.1, 0., e_.y * 1.1, 0.)).xyz);') }) })()
export const waterMat = (() => { const m = new THREE.MeshStandardMaterial({ color: 0x3d3226, roughness: .08, metalness: .1, transparent: true, opacity: .82, envMapIntensity: 1.3 }); m.name = 'water'; return air(m) })()
const grid = (road, s0, s1, ds, X, height, tell, mat) => { // a sheet along the road
  const n = Math.max(1, Math.round((s1 - s0) / ds)), w = X.length, P = new Float32Array((n + 1) * w * 3), R = new Float32Array((n + 1) * w * 4), I = [], o = {}; let j = 0
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; for (let a = 0; a < w; a++, j++) { const x = X[a]; road.at(s, x, o); const t = tell(s, x); P[j * 3] = o.x; P[j * 3 + 1] = height(s, x); P[j * 3 + 2] = o.z; R[j * 4] = s; R[j * 4 + 1] = x; R[j * 4 + 2] = t[0]; R[j * 4 + 3] = t[1]; if (i < n && a < w - 1) I.push(j, j + 1, j + w, j + 1, j + w + 1, j + w) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 4)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m }
export async function land(to, road, breath) {
  const X = [], X2 = [-70, -34, -22, -16, -13.4, -12.2]; for (let x = -11.4; x <= 6.9; x += .42) X.push(+x.toFixed(2)); const L = road.len, all = [...X2, ...X, 7.4, 9, 11, 13, 15, 17, 19, 21, 24, 32, 46, 74], flat = (x) => x < -11.4 || x > 7
  const pieces = [], H = (s, x) => { const d = road.split(s); return road.ground(s, x, d ? false : x > .2) - (x < EDGE ? .0 : 0) }
  for (let s = -40; s < L + 60; s += 40) { const m = grid(road, s, s + 40, .42, all, (s, x) => flat(x) ? -.06 - (x < -11.4 ? .03 : 0) + (x > 8 && x < 18 ? .06 : 0) : H(s, x), (s, x) => x < -11.4 ? [1, 0] : x > 7 ? [x > 19 ? 1 : .1 + .3 * Math.max(0, Math.sin(s * .07 + x)), 0] : [road.split(s) && x > .2 ? .35 : road.broken(s, x), Math.max(0, -H(s, x) - .1)], roadMat); m.userData.s = s + 20; to.add(m); pieces.push(m); await breath() }
  // standing water
  const o = {}; for (const [s, x, l, w] of road.water) { const k = []; const P = [], I = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, q = .8 + .2 * Math.sin(a * 5 + s); road.at(s + Math.sin(a) * l * q, Math.min(WALL - .1, x + Math.cos(a) * w * q), o); P.push(o.x, 0, o.z); I.push(40, (i + 1) % 40, i) } void k; road.at(s, x, o); P.push(o.x, 0, o.z); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, waterMat); m.position.y = -.13; m.userData.s = s; m.receiveShadow = true; to.add(m); pieces.push(m) }
  // the flyover
  if (road.fly) {
    const [a, b] = road.fly, DX = [.2, 1, 1.9, 2.8, 3.7, 4.6, 5.5, 6.3]; let s0 = a, s1 = b; while (!road.split(s0)) s0 += .5; while (!road.split(s1)) s1 -= .5
    for (let s = s0; s < s1; s += 40) { const e = Math.min(s1, s + 40), m = grid(road, s, e, 2, DX, (s, x) => road.deck(s) + .02, () => [0, 0], roadMat); m.castShadow = true; m.userData.s = s + 20; to.add(m); pieces.push(m)
      const k = new Kit(), p = {}, q = {}; for (let t = s; t < e - .1; t += 4) { const u = Math.min(e, t + 4); for (const x of [.2, 6.3]) { road.at(t, x, p); road.at(u, x, q); const y0 = road.deck(t), y1 = road.deck(u), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), c = '#a9a294'
        k.box((p.x + q.x) / 2, (y0 + y1) / 2, (p.z + q.z) / 2, .18, .75, l + .1, c, S.plain, ry, -Math.atan2(y1 - y0, l)); k.box((p.x + q.x) / 2, (y0 + y1) / 2 + .52, (p.z + q.z) / 2, .2, .14, l + .1, Math.floor(t / 4) % 2 ? '#e2b53a' : '#23211e', S.plain, ry, -Math.atan2(y1 - y0, l))
        const low = Math.min(y0, y1); if (low < 3.4) k.box((p.x + q.x) / 2, -.3, (p.z + q.z) / 2, .24, Math.max(y0, y1) + .3, l + .1, '#98907f', S.plain, ry) }
        road.at((t + u) / 2, 3.25, p); const y = road.deck((t + u) / 2); if (y >= 3.2) { k.box(p.x, y - .62, p.z, 6.3, .56, 4.2, '#8f887a', S.plain, -p.h, -Math.atan2(road.deck(u) - road.deck(t), 4) * -1); if (Math.round(t / 4) % 6 === 0) { k.box(p.x, -.3, p.z, 1.5, y - .6, 1.1, '#9d9687', S.plain, -p.h); k.box(p.x, y - 1.25, p.z, 5.2, .7, 1.3, '#9d9687', S.plain, -p.h) } } }
      const w = k.mesh(true, solid); w.userData.s = s + 20; to.add(w); pieces.push(w) } await breath() }
  return { show(s) { for (const m of pieces) m.visible = m.userData.s > s - 70 && m.userData.s < s + 330 } }
}
