// THE LAND: near hills in squares that get finer towards the road, the far mountains, the road itself and the water
import * as THREE from 'three'
import { U, lit, NOISE } from './light.js'
import { HALF, noise, fbm } from './road.js'
const T = 48, TEX = `uniform highp sampler2DArray tCol, tNor; varying vec3 vO, vN; float rough_ = .9; vec3 bumpN = vec3(0.);${NOISE}
  void tri(float l, float size, vec3 w, out vec3 c, out vec3 n){ vec3 p = vO / size; vec3 a = texture(tCol, vec3(p.zy, l)).rgb, b = texture(tCol, vec3(p.xz, l)).rgb, d = texture(tCol, vec3(p.xy, l)).rgb; c = a * w.x + b * w.y + d * w.z; vec2 e = texture(tNor, vec3(p.zy, l)).rg * 2. - 1., f = texture(tNor, vec3(p.xz, l)).rg * 2. - 1., g = texture(tNor, vec3(p.xy, l)).rg * 2. - 1.; n = vec3(0., e.y, e.x) * w.x + vec3(f.x, 0., f.y) * w.y + vec3(g.x, g.y, 0.) * w.z; }
  void flat2(float l, float size, out vec3 c, out vec3 n){ vec2 p = vO.xz / size; c = texture(tCol, vec3(p, l)).rgb; vec2 f = texture(tNor, vec3(p, l)).rg * 2. - 1.; n = vec3(f.x, 0., f.y); }`
const LOOKS = { passu: { rock: [.84, .76, .66], dust: [.84, .77, .66], grass: [.62, .47, .22], green: .3, snow: 1250 }, attabad: { rock: [.68, .64, .60], dust: [.74, .69, .61], grass: [.50, .44, .22], green: .38, snow: 1150 }, hunza: { rock: [.72, .67, .60], dust: [.74, .67, .54], grass: [.66, .50, .20], green: .85, snow: 900 } }
function ground(look, far) {
  const m = new THREE.MeshStandardMaterial({ roughness: .9 }); m.name = 'land' + (far ? 'far' : ''); if (far) m.defines = { OWNLIT: 1 }
  const c3 = (v) => new THREE.Vector3(...v)
  return lit(m, (s) => {
    Object.assign(s.uniforms, { tCol: U.col, tNor: U.nor, uRock: { value: c3(look.rock) }, uDust: { value: c3(look.dust) }, uGrass: { value: c3(look.grass) }, uGreen: { value: look.green }, uSnow: { value: look.snow } })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vO, vN; ${far ? 'attribute float aL; varying float vL;' : 'attribute float aD; varying float vD;'}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvO = position; vN = normal; ${far ? 'vL = aL;' : 'vD = aD;'}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${TEX} uniform vec3 uRock, uDust, uGrass; uniform float uGreen, uSnow; varying float ${far ? 'vL' : 'vD'};`).replace('#include <color_fragment>', `
      vec3 N = normalize(vN), w = pow(abs(N), vec3(5.)); w /= w.x + w.y + w.z; float big = fb(vO.xz * .013), mid = nn(vO.xz * .11 + vO.y * .07), bands = nn(vec2(vO.y * .22 + big * 9. + vO.x * .01, vO.z * .004 + 3.)); vec3 c, n, c2, n2; ${far ? `sunny_ = vL;
      tri(1., 150., w, c, n); tri(1., 31., w, c2, n2); vec3 rock = (c * .55 + c2 * .45) * uRock * (.62 + .55 * bands + .25 * mid); bumpN = n * 1.5 + n2 * .8;
      float flat_ = smoothstep(.70, .90, N.y + (c.r - .5) * .25); vec3 col = mix(rock, uDust * vec3(.50,.47,.42) * (.7 + .5 * mid), flat_ * .7); float sn = smoothstep(0., 260., vO.y - uSnow - (big - .5) * 900.) * smoothstep(.38, .62, N.y + (c2.g - .45) * .55 + smoothstep(900., 2400., vO.y - uSnow) * .22); col = mix(col, vec3(.86,.89,.95), sn); bumpN *= 1. - .72 * sn; rough_ = mix(.95, .6, sn);` : `
      float steep = 1. - smoothstep(.72, .86, N.y + (mid - .5) * .16); tri(1., 7.3, w, c, n); tri(1., 31., w, c2, n2); vec3 rock = (c * .55 + c2 * .5) * uRock * (.66 + .5 * bands + .2 * mid); vec3 bn = n * 1.3 + n2 * 1.1;
      vec3 a, na, b, nb; flat2(2., 2.6, a, na); flat2(4., 1.7, b, nb); float sc = smoothstep(.42, .62, big + (mid - .5) * .5 + (.86 - N.y) * .8); vec3 g = mix(b * uDust * 1.05, a * uRock * 1.25, sc); vec3 gn = mix(nb, na * 1.3, sc); flat2(5., 3.1, a, na); g = mix(g, a * uDust * 1.5, .35 * nn(vO.xz * .05 + 7.));
      float gr = smoothstep(.34, .62, nn(vO.xz * .035 + 4.) * .6 + nn(vO.xz * .4) * .4) * smoothstep(5.5, 9., vD) * uGreen; g = mix(g, uGrass * (.45 + .5 * nn(vO.xz * 2.3)) * .8, gr * .85);
      vec3 col = mix(g, rock, steep); bumpN = mix(gn, bn, steep);`}
      diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;').replace('#include <normal_fragment_maps>', `normal = normalize(normal + (viewMatrix * vec4(bumpN * ${far ? '.85' : '.8'}, 0.)).xyz);`)
  })
}
export async function land(scene, road, tick = async () => {}) {
  const look = LOOKS[road.id], g = new THREE.Group(); scene.add(g); const { sx, sz, sy, so, sn, len } = road, E = road.pz[len], all = { sx, sz, so, sn }
  const use = (idx) => { road.sx = Float32Array.from(idx, (i) => sx[i]); road.sz = Float32Array.from(idx, (i) => sz[i]); road.so = Float32Array.from(idx, (i) => so[i]); road.sn = idx.length; road.ix = idx }
  // road.fine wants metres along the road: with a shorter list the number of a sample is looked up
  const fine = road.fine.bind(road); road.fine = (x, z, s, o) => fine(x, z, road.ix ? road.ix[s / 4] * 4 : s, o)
  // ---- the far mountains, 60 m between points
  const C = 60, X0 = -6000, NX = 196, Z0 = 1700, NZ = Math.ceil((Z0 - E + 8200) / C), fh = new Float32Array(NX * NZ), fd = new Float32Array(NX * NZ), few = []; for (let i = 0; i < sn; i += 6) few.push(i); use(few); const o = []
  for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) { const x = X0 + i * C, z = Z0 - j * C; fh[j * NX + i] = road.height(x, z, o); fd[j * NX + i] = o[3] } if (j % 20 === 0) await tick() }
  const D = U.sun.value, tan = D.y / Math.hypot(D.x, D.z), dx = D.x / Math.hypot(D.x, D.z), dz = D.z / Math.hypot(D.x, D.z)
  const farH = (x, z) => { const u = (x - X0) / C, v = (Z0 - z) / C; if (u < 0 || v < 0 || u >= NX - 1 || v >= NZ - 1) return -999; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * NX + i; return (fh[k] * (1 - a) + fh[k + 1] * a) * (1 - b) + (fh[k + NX] * (1 - a) + fh[k + NX + 1] * a) * b }
  const P = new Float32Array(NX * NZ * 3), N = new Float32Array(NX * NZ * 3), Lt = new Float32Array(NX * NZ), I = []
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = X0 + i * C, z = Z0 - j * C, h = fh[k]; P[k * 3] = x; P[k * 3 + 1] = h - (fd[k] < 440 ? 9 : 0); P[k * 3 + 2] = z; const a = fh[k + (i < NX - 1 ? 1 : 0)] - fh[k - (i ? 1 : 0)], b = fh[k + (j < NZ - 1 ? NX : 0)] - fh[k - (j ? NX : 0)], l = Math.hypot(a, 2 * C, b); N[k * 3] = -a / l; N[k * 3 + 1] = 2 * C / l; N[k * 3 + 2] = b / l; let m = -1e9; for (let t = 90; t < 4200; t += 70 + t * .06) m = Math.max(m, farH(x + dx * t, z + dz * t) - t * tan); Lt[k] = Math.min(1, Math.max(0, .5 + (h - m) / 90))
    if (i && j && !(fd[k] < 350 && fd[k - 1] < 350 && fd[k - NX] < 350 && fd[k - NX - 1] < 350)) I.push(k - NX - 1, k - NX, k - 1, k - NX, k, k - 1) }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(P, 3)); fg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); fg.setAttribute('aL', new THREE.BufferAttribute(Lt, 1)); fg.setIndex(I); const far = new THREE.Mesh(fg, ground(look, true)); far.frustumCulled = false; g.add(far); await tick()
  // ---- the near squares
  let x0 = 1e9, x1 = -1e9; for (let i = 0; i < sn; i++) { x0 = Math.min(x0, sx[i]); x1 = Math.max(x1, sx[i]) } x0 = Math.floor((x0 - 430) / T) * T; x1 += 430; const z0 = Math.ceil(430 / T) * T, mat = ground(look), strips = new Map(), R = T * .72, zEnd = Math.min(...sz) - 430
  const key = (a, l) => a + ':' + l, grid = new Map(); let count = 0
  for (let tz = z0; tz > zEnd; tz -= T) { for (let tx = x0; tx < x1; tx += T) {
      const cx = tx + T / 2, cz = tz - T / 2, idx = []; let bd = 1e18; for (let i = 0; i < sn; i++) { const a = cx - sx[i], b = cz - sz[i], d = a * a + b * b; if (d < bd) bd = d } bd = Math.sqrt(bd); if (bd - R > 400) continue; const reach = (bd + R + 260) ** 2; for (let i = 0; i < sn; i++) { const a = cx - sx[i], b = cz - sz[i]; if (a * a + b * b < reach) idx.push(i) } use(idx)
      const near = bd - R, n = near < 16 ? 26 : near < 70 ? 12 : near < 190 ? 6 : 3, c = T / n, W = n + 3, H = new Float32Array(W * W), Dd = new Float32Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { H[j * W + i] = road.height(tx + (i - 1) * c, tz - (j - 1) * c, o); Dd[j * W + i] = o[3] }
      const band = Math.floor((z0 - tz) / (T * 4)), k = key(band, near < 70 ? 0 : 1); let s = strips.get(k); if (!s) strips.set(k, s = { p: [], n: [], d: [], i: [], fine: near < 70 }); const base = s.p.length / 3
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const q = (j + 1) * W + i + 1, a = H[q + 1] - H[q - 1], b = H[q + W] - H[q - W], l = Math.hypot(a, 2 * c, b); s.p.push(tx + i * c, H[q], tz - j * c); s.n.push(-a / l, 2 * c / l, b / l); s.d.push(Dd[q]); if (i && j) { const e = base + j * (n + 1) + i; s.i.push(e - n - 2, e - n - 1, e - 1, e - n - 1, e, e - 1) } }
      // a hem hangs down round every square and hides the gaps between fine and coarse ones
      const hem = base + (n + 1) ** 2, rim = []; for (let i = 0; i < n; i++) rim.push(i); for (let j = 0; j < n; j++) rim.push(j * (n + 1) + n); for (let i = n; i > 0; i--) rim.push(n * (n + 1) + i); for (let j = n; j > 0; j--) rim.push(j * (n + 1)); rim.forEach((r, i) => { const e = base + r; s.p.push(s.p[e * 3], s.p[e * 3 + 1] - 1.5 - c * .9, s.p[e * 3 + 2]); s.n.push(s.n[e * 3], s.n[e * 3 + 1], s.n[e * 3 + 2]); s.d.push(s.d[e]); const f = (i + 1) % rim.length; s.i.push(e, hem + i, base + rim[f], base + rim[f], hem + i, hem + f) }); count++
    } if ((z0 - tz) / T % 6 === 0) await tick() }
  const near = []; for (const s of strips.values()) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); q.setAttribute('aD', new THREE.Float32BufferAttribute(s.d, 1)); q.setIndex(s.i); q.computeBoundingSphere(); const m = new THREE.Mesh(q, mat); m.receiveShadow = true; m.castShadow = s.fine; g.add(m); near.push(m) }
  // ---- how high the shadow of the hills reaches, every 16 m: one small picture that every material reads
  const M = 16, lw = Math.ceil((x1 - x0) / M), lh = Math.ceil((z0 - zEnd) / M), LH = new Float32Array(lw * lh), LS = new Float32Array(lw * lh * 4); use(few); for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) LH[j * lw + i] = road.height(x0 + (i + .5) * M, z0 - (j + .5) * M, o)
  const hh = (x, z) => { const i = Math.floor((x - x0) / M), j = Math.floor((z0 - z) / M); return i < 0 || j < 0 || i >= lw || j >= lh ? farH(x, z) : LH[j * lw + i] }
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) { const x = x0 + (i + .5) * M, z = z0 - (j + .5) * M; let m = -1e4; for (let t = 24; t < 3800; t += 14 + t * .05) m = Math.max(m, hh(x + dx * t, z + dz * t) - t * tan); LS[(j * lw + i) * 4] = m }
  const half = new Uint16Array(LS.length); for (let i = 0; i < LS.length; i++) half[i] = THREE.DataUtils.toHalfFloat(Math.max(-9000, LS[i])); U.lit.value?.dispose(); const lt = new THREE.DataTexture(half, lw, lh, THREE.RGBAFormat, THREE.HalfFloatType); lt.minFilter = lt.magFilter = THREE.LinearFilter; lt.needsUpdate = true; U.lit.value = lt; U.litBox.value.set(x0, z0, 1 / (lw * M), -1 / (lh * M))
  Object.assign(road, all); road.ix = null; await tick()
  g.add(deck(road)); g.add(water(road, E)); near.forEach((m) => { m.visible = true })
  const at = new Map() // heights that other things ask for
  return { group: g, near, y: (x, z) => road.height(x, z), lake: road.lake, low: road.low }
}
// ---- the road: asphalt with patches, a broken white line, yellow edges and gravel that creeps in
function deck(road) {
  const P = [], N = [], R = [], I = [], lat = [-6.4, -5.2, -4.35, -4, -2, 0, 2, 4, 4.35, 5.2, 6.4], drop = [.5, .1, .03, 0, .03, .05, .03, 0, .03, .1, .5], o = {}, n = Math.floor(road.len / 2) + 30; for (let i = -24; i <= n; i++) { const s = i * 2; lat.forEach((l, j) => { const q = road.at(s, l, o); P.push(q.x, q.y + (s < 0 ? s * -road.grade * .35 : 0) - drop[j], q.z); N.push(Math.sin(q.h) * 0, 1, 0); R.push(l, s); if (i > -24 && j) { const a = (i + 24) * lat.length + j, b = a - lat.length; I.push(b - 1, b, a - 1, b, a, a - 1) } }) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 2)); g.setIndex(I); const m = new THREE.MeshStandardMaterial({ roughness: .8 }); m.name = 'road'; const dust = LOOKS[road.id].dust
  lit(m, (s) => { Object.assign(s.uniforms, { tCol: U.col, tNor: U.nor, uDust: { value: new THREE.Vector3(...dust) } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aR; varying vec2 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vR; uniform highp sampler2DArray tCol, tNor; uniform vec3 uDust; float rough_ = .8; vec2 bump_ = vec2(0.);${NOISE}`).replace('#include <color_fragment>', `
      vec2 p = vR; float a = abs(p.x), n1 = nn(p * vec2(.5, .16)), n2 = nn(p * 2.7), n3 = nn(p * 11.); vec3 c = texture(tCol, vec3(p / 3.2, 0.)).rgb, c2 = texture(tCol, vec3(p.yx / 4.7 + .3, 0.)).rgb; vec3 q = texture(tNor, vec3(p / 3.2, 0.)).rgb; c = mix(c, c2, smoothstep(.4, .6, n1)) * vec3(1.02, .97, .92);
      float patch_ = step(.80, nn(floor(p * vec2(.42, .16)) * 7.3)) * step(a, 3.7); c *= 1. - .28 * patch_; c *= .82 + .30 * n1 + .1 * n2; c *= 1. - .16 * (smoothstep(.55, .0, abs(a - 1.05)) + smoothstep(.55, .0, abs(a - 2.95))); rough_ = .74 + .2 * n2 - .1 * patch_; bump_ = (q.rg - .5) * 1.3;
      // the tar that closes the cracks
      float cr = abs(fract(p.y * .034 + .5 * nn(p * vec2(.9, .05)) + .07 * nn(p * 2.1)) - .5); float tar = smoothstep(.0016, .0006, cr) * step(a, 3.9); c *= 1. - .72 * tar; rough_ -= .25 * tar;
      float worn = .45 + .55 * smoothstep(.25, .55, n3 * .5 + n2 * .5); float mid = smoothstep(.085, .065, a) * step(fract(p.y / 9.), .42), edge = smoothstep(.075, .055, abs(a - 3.62)); c = mix(c, vec3(.78,.76,.70), mid * worn); c = mix(c, vec3(.74,.50,.10), edge * worn * .95); rough_ = mix(rough_, .55, max(mid, edge) * worn);
      float gr = smoothstep(3.75, 4.5, a + (n2 - .5) * .9 + (n1 - .5) * .5); vec3 gv = texture(tCol, vec3(p / 2.1, 2.)).rgb * .55 + texture(tCol, vec3(p / 1.6, 4.)).rgb * .5; vec3 gq = texture(tNor, vec3(p / 2.1, 2.)).rgb; c = mix(c, gv * uDust, gr); bump_ = mix(bump_, (gq.rg - .5) * 2.2, gr); rough_ = mix(rough_, .95, gr); c = mix(c, uDust * .42, .22 * smoothstep(1.5, 4., a) * n1); diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;').replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(bump_.x, 0., bump_.y, 0.)).xyz * .6);') }); m.customProgramCacheKey = () => 'road'
  const r = new THREE.Mesh(g, m); r.receiveShadow = true; r.frustumCulled = false; return r
}
function water(road, E) {
  let g; if (road.lake) { g = new THREE.PlaneGeometry(9000, 12000, 1, 1); g.rotateX(-Math.PI / 2); g.translate(-3200, road.low, -1400) }
  else { const P = [], N = [], I = [], W = road.id === 'hunza' ? 210 : 105; let j = 0; for (let z = 900; z > E - 5000; z -= 40, j++) { const [a] = road.axis(z), y = road.floorAt(z) - (z < road.z1 ? (road.z1 - z) * .01 : 0); for (const u of [-W + 30, -W - road.wide - 40]) { P.push(a + u, y, z); N.push(0, 1, 0) } if (j) { const k = j * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1) } } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I) }
  const m = new THREE.MeshStandardMaterial({ color: road.lake ? '#0a6f78' : '#4a6a70', roughness: .12, side: THREE.DoubleSide }); m.name = 'water'
  lit(m, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE}`).replace('#include <normal_fragment_maps>', `{ float d_ = length(vRel), k_ = 1. / (1. + d_ * .004); vec2 p = vW.xz * ${road.lake ? '.22' : '.35'}; vec2 t = vec2(uTime * .5, uTime * .32); float e = .35; float a0 = nn(p + t) + .5 * nn(p * 2.7 - t * 1.4), ax = nn(p + t + vec2(e, 0.)) + .5 * nn((p + vec2(e, 0.)) * 2.7 - t * 1.4), ay = nn(p + t + vec2(0., e)) + .5 * nn((p + vec2(0., e)) * 2.7 - t * 1.4); normal = normalize((viewMatrix * vec4(normalize(vec3((a0 - ax) * .34 * k_ + .02 * (nn(vW.xz * .012 + t * .1) - .5), 1., (a0 - ay) * .34 * k_)), 0.)).xyz); }`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .75 + .5 * nn(vW.xz * .012);') }); m.customProgramCacheKey = () => 'water' + road.lake
  const w = new THREE.Mesh(g, m); w.receiveShadow = false; w.frustumCulled = false; return w
}
