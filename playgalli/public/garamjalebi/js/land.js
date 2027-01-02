// THE LAND: sky from the photos, sun, road, fields, canal
import * as THREE from 'three'
import * as K from './route.js'
import { U, S, NOISE, PHOTO, AIRGLSL, air, airs, gain, picture, solid } from './kit.js'
import { mud, TRIPS } from './traffic.js'

// how each trip looks. sun: direction in degrees (0 = straight ahead at the start) and height
export const LOOK = [
  { sun: [62, 31], light: 0xffe3b8, power: 6.2, env: .5, warm: 1.5, gain: 1.75, mist: .0011, low: 0, expo: 1.12, lamp: 0 },
  { sun: [-1, 8.5], light: 0xff9a4e, power: 6.0, env: .7, warm: .35, gain: 1.5, mist: .0019, low: .0012, expo: .92, lamp: .5 },
  { sun: [2, 13], light: 0xffd3a0, power: 2.6, env: .9, warm: .5, gain: 1.35, mist: .0088, low: .004, expo: .86, lamp: 1 },
]
if (K.CITY) { LOOK[1].expo = 1.12; LOOK[1].env = .95; LOOK[1].warm = .7; LOOK[2].mist = .0072; LOOK[2].expo = .95 } // street light and white walls
export async function sky(scene, renderer, tick) {
  const maps = await Promise.all([0, 1, 2].map(async (i) => { const t = new THREE.CanvasTexture(await picture(`assets/sky${i}.webp`)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; tick(); return t }))
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tS: { value: maps[0] }, uAir: U.air, uMist: U.mist, uLow: U.low, uSkyGain: gain, uSun: { value: new THREE.Vector3() }, uHaze: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader: `varying vec3 d; uniform sampler2D tS; uniform vec3 uSun; uniform float uHaze;${AIRGLSL}
      void main(){ vec3 v = normalize(d); float u = atan(v.x, -v.z) / 6.2831853 + .5, e = degrees(asin(v.y)); vec2 q = vec2(u, clamp((64. - e) / 66., .004, .996)); vec2 dx = dFdx(q), dy = dFdy(q); if (abs(dx.x) > .5) dx.x = 0.; if (abs(dy.x) > .5) dy.x = 0.;
        vec3 c = textureGrad(tS, q, dx, dy).rgb * uSkyGain; float y = max(v.y, 0.); c = mix(c, airAt(v), smoothstep(.02, -.02, v.y)); c = mix(c, airAt(v), uHaze * exp(-y * 9.));
        float m = max(dot(v, uSun), 0.); c += vec3(1., .62, .3) * pow(m, 60.) * .35 * (1. - uHaze * .4); gl_FragColor = vec4(c, 1.); }` })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), mat); dome.frustumCulled = false; dome.renderOrder = 5; scene.add(dome)
  const sun = new THREE.DirectionalLight(0xffffff, 5), c = sun.shadow.camera; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .05; sun.shadow.bias = -.0005; c.left = c.bottom = -46; c.right = c.top = 46; c.near = 1; c.far = 300; scene.add(sun, sun.target)
  const warm = new THREE.HemisphereLight(0xffe9c8, 0xb08a5c, 1); scene.add(warm)
  const pm = new THREE.PMREMGenerator(renderer), tiny = new THREE.Scene(), env = []; const d2 = dome.clone(); tiny.add(d2)
  const D = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), p = new THREE.Vector3(), step = 92 / 2048
  return { dome, sun, dir: D, fine(n) { if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null } }, set(n) {
    const l = LOOK[n], a = l.sun[0] * Math.PI / 180, h = l.sun[1] * Math.PI / 180; D.set(Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)); x.crossVectors(new THREE.Vector3(0, 1, 0), D).normalize(); y.crossVectors(D, x)
    mat.uniforms.tS.value = maps[n]; mat.uniforms.uSun.value.copy(D); mat.uniforms.uHaze.value = [0.1, .35, .9][n]; U.air.value = airs[n]; U.mist.value = l.mist; U.low.value = l.low; gain.value = l.gain; U.glow.value = [.25, 2.2, 1.8][n]; sun.color.set(l.light); sun.intensity = l.power
    if (!env[n]) env[n] = pm.fromScene(tiny, .02).texture; scene.environment = env[n]; scene.environmentIntensity = l.env; warm.intensity = l.warm
  }, follow(at, ahead) { p.copy(at).addScaledVector(ahead, 30); const a = Math.round(p.dot(x) / step) * step, b = Math.round(p.dot(y) / step) * step; sun.target.position.set(0, 0, 0).addScaledVector(x, a).addScaledVector(y, b).addScaledVector(D, p.dot(D)); sun.position.copy(sun.target.position).addScaledVector(D, 150) } }
}

const ROAD = `if (at < 40.) {
          // wide sandy shoulders beside the road, as in the reference: dust near it, dry grass farther out
          vec3 n3, n4, dust = ph(2., vW.xz, 2.4, n3) * vec3(.80, .72, .62), clod = ph(1., vW.xz, 2.2, n4) * 1.35; float out_ = at - w + (mid - .5) * 1.1 + (fine - .5) * .5;
          dust = mix(vec3(dot(dust, vec3(.34))) * vec3(1.32, 1.1, .82), dust, .35) * 1.12; clod = mix(vec3(dot(clod, vec3(.34))) * vec3(1.28, 1.08, .82), clod, .4); vec3 sh = mix(dust, clod, smoothstep(.45, .7, mid * .6 + fine * .4)); col = mix(sh, col, smoothstep(1.7, 3.4, out_ + (big - .5) * 1.6)); nr = mix(n3, nr, smoothstep(1.7, 3.4, out_));
          // the road itself: grey asphalt with crumbling edges and patches, or brick paving in the village
          float edge = at - w + (nn(vec2(vR.x * .9, sign(t) * 9.)) - .4) * .75 + (nn(vW.xz * 5.) - .5) * .28; vec3 nr2, road;
          if (vR.w < -.02) { float sand = clamp(-vR.w, 0., 1.); road = mix(ph(0., vW.xz, 4.1, nr2), ph(2., vW.xz, 2.1, nr2), sand); road = mix(road, vec3(dot(road, vec3(.34))) * vec3(1.16, 1.03, .84), .78 * sand) * (1. + .25 * sand); float rut = exp(-pow((at - w * .44) * 2.1, 2.)); road *= (1. - .2 * rut * (.6 + .6 * fine)) * (.88 + .3 * nn(vec2(t * 3.5, vR.x * .22))); } // a track of pale sand with the marks of wheels
          else if (vR.w > .5) { road = ph(10., vW.xz, 1.9, nr2) * vec3(1.35, 1.15, 1.); road = mix(road, dust * .8, smoothstep(.45, .8, mid * .5 + fine * .3 + smoothstep(w - 1.2, w, at) * .5)); }
          else { road = ph(0., vW.xz, 4.1, nr2); road = mix(road, vec3(dot(road, vec3(.33))), .4); { float l_ = dot(road, vec3(.33)); road *= mix(1., max(1., .13 / max(l_, .02)), .55); } float worn = nn(vec2(t * 1.6, vR.x * .05)); road = mix(road, vec3(dot(road, vec3(.33))) * vec3(1.1, 1., .87), .85) * (1.75 + .5 * worn); road *= mix(1., .62, smoothstep(.62, .68, nn(vW.xz * .23 + 40.)) * .8); road = mix(road, dust, .1 + .3 * smoothstep(.5, .75, big) + .5 * smoothstep(w - 1.1, w + .1, at + (fine - .5) * .8)); road *= 1. - .16 * exp(-pow((at - w * .48) * 2.6, 2.)); }
          { float line = (1. - smoothstep(.03, .12, abs(vR.w - .35))) * smoothstep(.05, .0, abs(at - w + .32) - .06) * smoothstep(.3, .5, fine * .5 + mid * .5); road = mix(road, vec3(.62, .42, .07), line * .8); } // worn yellow lines
          float on = 1. - smoothstep(-.06, .06, edge); col = mix(col, road, on); nr = mix(nr, nr2, on); rough_ = mix(1., clamp(nr2.b, .55, 1.), on);
          for (int i = 0; i < 4; i++) { vec4 m = uMud[i]; float d = max(abs(vR.x - (m.x + m.y) * .5) - (m.y - m.x) * .5 + 1.2, abs(t - m.z) - m.w + .35) + (mid - .5) * 1.4 + (fine - .5) * .6, wet = 1. - smoothstep(-.1, .6, d); col = mix(col, vec3(.045, .032, .02) * (.7 + .8 * fine), wet * .92); rough_ = mix(rough_, .16 + .4 * smoothstep(.35, .7, fine), wet); }
        }`
const STREET = `if (at < 45.) {
          // Lahore: clean kerbs, painted lanes, stop lines and zebras, a footpath, the other carriageway behind its green strip
          vec3 n3, n4, dust = ph(2., vW.xz, 2.4, n3); dust = mix(vec3(dot(dust, vec3(.34))) * vec3(1.12, 1.04, .92), dust, .3) * .95;
          vec3 road = ph(0., vW.xz, 4.1, n4); road = mix(road, vec3(dot(road, vec3(.33))), .6); { float l_ = dot(road, vec3(.33)); road *= mix(1., .15 / max(l_, .02), .55); } road *= .92 + .3 * nn(vec2(t * 1.4, vR.x * .04)); road *= mix(1., .72, smoothstep(.6, .66, nn(vW.xz * .19 + 40.)) * .8);
          vec3 n5, pave = ph(10., vW.xz, 1.5, n5); pave = mix(pave, vec3(dot(pave, vec3(.33))) * vec3(1.12, 1.03, .95), .72) * 1.25;
          float k = floor(vR.w + .5), s = vR.x, aa = fwidth(t) * .7 + .01, sa = fwidth(s) * .7 + .01, street = 0., nolane = 0., bars = 0.;
          #define BAND(x, a, b, e) (smoothstep(a - e, a + e, x) * (1. - smoothstep(b - e, b + e, x)))
          for (int i = 0; i < 6; i++) { float q = s - uStop[i]; street = max(street, BAND(q, 6., 18., .15)); nolane = max(nolane, BAND(q, -.6, 23., .1)); bars = max(bars, BAND(q, -.25, .2, sa)); float z = max(BAND(q, 1.4, 4.4, sa), BAND(q, 19.6, 22.6, sa)); bars = max(bars, z * smoothstep(.0, .12, abs(fract(t * .9) - .5) - .25)); }
          float ours = 1. - smoothstep(-aa, aa, at - w), other = k == 1. ? BAND(t, w + ${K.MEDIAN.toFixed(1)}, w + ${(K.MEDIAN + K.TWIN).toFixed(1)}, aa) : 0.;
          float foot = k == 2. ? BAND(-t, w, w + 1.6, aa) : k == 1. ? max(BAND(-t, w, w + 3.4, aa), BAND(t, w + ${(K.MEDIAN + K.TWIN).toFixed(1)}, w + ${(K.MEDIAN + K.TWIN + 3).toFixed(1)}, aa)) : k == 0. ? 1. - smoothstep(w + 2.2, w + 2.3, at) : k == 4. ? 1. - smoothstep(w + 1.2, w + 1.25, at) : 1. - smoothstep(w + 3.4, w + 3.5, at);
          float lawn = k == 4. ? smoothstep(w + 1.2, w + 1.25, at) : k == 2. ? smoothstep(w, w + .1, t) : k == 1. ? BAND(t, w, w + ${K.MEDIAN.toFixed(1)}, aa) : 0.;
          vec3 green = mix(lush * vec3(.8, .95, .5), dust * .8, smoothstep(.55, .75, mid * .6 + fine * .4));
          col = mix(dust, col, smoothstep(14., 30., at - w) * .6); nr = n3; col = mix(col, pave, foot); nr = mix(nr, n5, foot); col = mix(col, green, lawn); 
          if (k == 0.) road = mix(pave * vec3(1.06, .93, .86), road, .25); if (k == 4.) road = pave * vec3(1.12, .96, .86);
          road = mix(road, dust * .8, .06 + .4 * smoothstep(w - .7, w + .1, at + (fine - .5) * .6) * ours);
          float asph = max(max(ours, other), street); col = mix(col, road, asph); nr = mix(nr, k == 0. || k == 4. ? n5 : n4, asph);
          float worn_ = .55 + .45 * smoothstep(.25, .6, fine * .5 + mid * .5), dash = BAND(fract(s / 7.5), 0., .42, .01), lanes = 0.;
          if (k > .5 && k < 3.5) { lanes = max(BAND(abs(t), w / 3. - .06, w / 3. + .06, aa) * dash, BAND(at, w - .34, w - .22, aa)); if (k == 1.) { float t2 = t - w - ${(K.MEDIAN + K.TWIN / 2).toFixed(1)}; lanes = max(lanes, max(BAND(abs(t2), ${(K.TWIN / 6).toFixed(2)} - .06, ${(K.TWIN / 6).toFixed(2)} + .06, aa) * dash, BAND(abs(t2), ${(K.TWIN / 2 - .34).toFixed(2)}, ${(K.TWIN / 2 - .22).toFixed(2)}, aa))); } }
          float paint = max(lanes * (1. - nolane), bars * max(ours, other)) * worn_; col = mix(col, vec3(.62, .6, .55), paint * .85); rough_ = mix(1., clamp(n4.b, .55, 1.), asph);
        }`
export function land(scene, renderer) {
  const kinds = new THREE.DataTexture(K.plots, K.PLOTS, K.PLOTS, THREE.RedFormat); kinds.needsUpdate = true
  const uWet = { value: 0 }, uMud = { value: Array.from({ length: 4 }, () => new THREE.Vector4(-99, -99, 0, 0)) }
  // aR: s, t, half width of the road, kind of road (0 asphalt, 1 brick paving). Far land has t = 99
  const mat = new THREE.MeshStandardMaterial({ roughness: 1 }); mat.name = 'land'
  air(mat, (s) => {
    Object.assign(s.uniforms, { tCol: U.col, tNor: U.nor, tP: { value: kinds }, uMud, uStop: { value: K.CITY ? K.CROSS : [0] } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; attribute float aC; varying vec4 vR; varying vec3 vW; varying float vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR; vW = position; vC = aC;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vR; varying vec3 vW; varying float vC; uniform highp usampler2D tDummy; uniform sampler2D tP; uniform vec4 uMud[4]; ${K.CITY ? 'uniform float uStop[6];' : ''} float rough_ = 1.; vec2 bn = vec2(0.);${NOISE}${PHOTO}
      vec3 ph(float l, vec2 w, float size, out vec3 nr){ vec2 u = w / size, a = dFdx(u), b = dFdy(u), u2 = vec2(u.y * .83 + .37, -u.x * .83 + .11); float k = smoothstep(.38, .62, nn(w * .55 / size + l * 7.)); vec4 c = mix(lay(tCol, l, u, a, b), lay(tCol, l, u2, vec2(a.y, -a.x) * .83, vec2(b.y, -b.x) * .83), k); nr = mix(lay(tNor, l, u, a, b), lay(tNor, l, u2, vec2(a.y, -a.x) * .83, vec2(b.y, -b.x) * .83), k).rgb; return c.rgb; }`.replace('uniform highp usampler2D tDummy;', ''))
      .replace('#include <color_fragment>', `
        vec3 n1, n2; float t = vR.y, at = abs(t), w = vR.z, big = nn(vW.xz * .09), mid = nn(vW.xz * .6), fine = nn(vW.xz * 3.7);
        // fields
        vec2 q = vW.xz / vec2(${K.PLOT[0]}., ${K.PLOT[1]}.); ivec2 cell = ivec2(mod(floor(q), ${K.PLOTS}.)); float kind = floor(texelFetch(tP, cell, 0).r * 255. + .5); vec2 e = fract(q) * vec2(${K.PLOT[0]}., ${K.PLOT[1]}.); float bund = min(min(e.x, ${K.PLOT[0]}. - e.x), min(e.y, ${K.PLOT[1]}. - e.y));
        vec3 soil = ph(4., vW.xz, 2.6, n1), gr = ph(3., vW.xz, 1.8, n2), field; float rows = .5 + .5 * sin(vW.x * 8.);
        vec3 lush = gr * gr.g / .33; 
        if (kind < .5) field = mix(soil * .7, vec3(.075, .135, .028), .55 + .4 * mid); else if (kind < 1.5) field = mix(vec3(.07, .11, .025), vec3(.47, .36, .02), smoothstep(.25, .8, mid * .6 + fine * .5)); else if (kind < 2.5) field = mix(soil * .6, vec3(.12, .15, .04), .4 + .4 * mid); else if (kind < 3.5) field = soil * (.75 + .5 * rows); else if (kind < 4.5) field = mix(vec3(.05, .12, .02), vec3(.09, .17, .03), fine); else field = ph(2., vW.xz, 2.4, n1) * vec3(.82, .74, .62) * (.8 + .4 * mid);
        field *= .8 + .4 * big; vec3 verge = mix(ph(1., vW.xz, 2.2, n1) * 1.25, lush * vec3(.9, .95, .6), smoothstep(.42, .62, mid * .7 + big * .45));
        vec3 col = mix(verge, field, kind > 4.5 ? .9 : smoothstep(.6, 1.5, bund + fine * .5)); vec3 nr = n1;
        if (vC < 14.) col = mix(mix(verge * vec3(.62, .55, .48), verge, smoothstep(5., 7., vC)), col, smoothstep(8., 13., vC));
        ${K.CITY ? STREET : ROAD}
        bn = (nr.rg - .5) * 2.; diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(bn.x, 0., bn.y, 0.)).xyz * .8);')
  })
  const group = new THREE.Group(); scene.add(group)
  const piece = (P, R, C, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 4)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 1)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); return m }
  // the strip along the road, fine near the wheels
  const FLAG = { old: 0, circular: 1, mall: 1, gt: 1, canal: 2, under: 2, home: 4 }; const strip = (s0, s1, over) => {
    const n = Math.max(2, Math.round((s1 - s0) / 1.25) + 1), P = [], R = [], C = [], I = [], W = over ? 9 : 25
    for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * i / (n - 1), w = K.half(s), k = K.CITY ? FLAG[K.place(s)] ?? 3 : K.place(s) === 'village' || K.place(s) === 'home' ? 1 : { maize: -1, rice: .35, simbal: 1 }[K.stretch(s)] ?? 0, T = K.CITY ? [...[26, 18, 12, 8, 5, 3.4, 1.6, .36, .3].map((o) => -w - o), -w * .5, 0, w * .5, ...[.3, .36, 1.7, 3.4, 6, 9, 11.6, 14.5, 18, 24, 30].map((o) => w + o)] : over ? [-w - .35, -w, -w * .5, -w * .2, 0, w * .2, w * .5, w, w + .35] : [...[14.5, 11, 8.2, 6, 4.2, 2.8, 1.7, .9, .35].map((o) => -w - o), -w, -w * .66, -w * .33, 0, w * .33, w * .66, w, ...[.35, .9, 1.7, 2.8, 4.2, 6, 8.2, 11, 14.5].map((o) => w + o)]; for (const t of T) { const p = K.at(s, t); P.push(p.x, over ? K.axisY(s) + .004 : K.ground(p.x, p.z, { s, t, d: Math.abs(t) }), p.z); R.push(s, t, w, k); C.push(K.canal(p.x, p.z)) } }
    const w = P.length / 3 / n; for (let i = 0; i < n - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; I.push(a, a + 1, b, b, a + 1, b + 1) } return piece(P, R, C, I) }
  for (let s = 0; s < K.LEN; s += 45) strip(s, Math.min(K.LEN, s + 45))
  // the deck of the bridge lies over the canal
  if (!K.CITY) strip(K.GAP.a - 12, K.GAP.a, true); if (!K.CITY) strip(K.GAP.b, K.GAP.b + 12, true)
  // the open land: tiles near the road are finer. Under the strip it hides a little deeper
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const spine = []; for (let s = 0; s <= K.LEN; s += 20) { const p = K.at(s); spine.push(p); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z) }
  const TILE = 96, bag = new Map(); for (let x = Math.floor((x0 - 900) / TILE) * TILE; x < x1 + 900; x += TILE) for (let z = Math.floor((z0 - 900) / TILE) * TILE; z < z1 + 900; z += TILE) {
    let near = 1e9; for (const p of spine) near = Math.min(near, Math.hypot(p.x - x - TILE / 2, p.z - z - TILE / 2)); if (near > 900) continue
    const n = near < 150 ? 24 : near < 330 ? 8 : 2, P = [], R = [], C = [], I = [], hot = near < 90
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const a = x + TILE * j / n, b = z + TILE * i / n; let y, c = near < 420 ? K.canal(a, b) : 99; if (hot) { const l = K.locate(a, b), out = l.d - K.half(l.s); y = K.land(a, b) - (K.CITY ? out < 34 ? (l.s > K.zone('under').a - 25 && l.s < K.zone('out').b + 25 && out < 14 ? 6 : 1.4) : .3 : out < 13 ? .9 + (l.s > K.GAP.a - 12 && l.s < K.GAP.b + 12 ? 0 : 1.6 * (1 - K.smooth(8, 13, out))) : 0) } else y = near < 420 ? K.land(a, b) : 0; P.push(a, y, b); R.push(0, 99, 3, 0); C.push(c) }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1) }
    const key = Math.floor(x / 480) + ',' + Math.floor(z / 480), g = bag.get(key) || [[], [], [], []], o = g[0].length / 3; for (const v of P) g[0].push(v); for (const v of R) g[1].push(v); for (const v of C) g[2].push(v); for (const v of I) g[3].push(v + o); bag.set(key, g)
  }
  for (const g of bag.values()) piece(...g)
  // canal water: the real sky photo in small waves
  const P = [], I = [], pts = K.CANAL; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const o of [-6, 6]) P.push(pts[i][0] + nx * o, K.WATER, pts[i][1] + nz * o); if (i) I.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1) }
  // the rice fields stand in the same water, without its waves
  if (K.SEHTI) for (const sd of [-1, 1]) { const [a, b] = K.SEHTI.rice, n = 26; for (let i = 0; i <= n; i++) { const s = a - 1 + (b - a + 2) * i / n, w = K.half(s), o = P.length / 3; for (const t of [w + 3.4, 47]) { const p = K.at(s, sd * t); P.push(p.x, K.RICE, p.z) } if (i) I.push(o - 2, o - 1, o, o, o - 1, o + 1) } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); wg.setIndex(I)
  const water = new THREE.Mesh(wg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uAir: U.air, uMist: U.mist, uLow: U.low, uSkyGain: gain, tS: { value: null }, uT: U.time, uSun: { value: new THREE.Vector3() }, uL: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w; uniform sampler2D tS; uniform float uT; uniform vec3 uSun, uL;${NOISE}${AIRGLSL}
      void main(){ vec3 r = w - cameraPosition; float D = length(r); vec3 v = r / D; vec2 p = w.xz; float still = w.y < .5 ? .16 : 1., f = still / (1. + D * .22), g = still / (1. + D * .06), a = nn(p * 1.3 + vec2(uT * .7, uT * .3)), b = nn(p * 4.1 - vec2(uT * .9, uT * .2)), c = nn(p * 11. + uT); vec3 n = normalize(vec3((a - .5) * .16 * g + (b - .5) * .12 * f + (c - .5) * .1 * f, 1., (nn(p * 1.3 + 31. + uT * .5) - .5) * .16 * g + (nn(p * 4.1 + 17. - uT) - .5) * .12 * f));
        vec3 q = reflect(v, n); q.y = abs(q.y); float u = atan(q.x, -q.z) / 6.2831853 + .5, e = degrees(asin(clamp(q.y, 0., 1.))); vec3 sk = textureLod(tS, vec2(u, clamp((64. - e) / 66., .01, .96)), 1.).rgb * uSkyGain; float fr = .03 + .97 * pow(1. - max(dot(-v, n), 0.), 5.);
        if (w.y < .5) { fr = min(1., fr * 1.25 + .1); } vec3 col = mix(vec3(.105, .088, .05) * uSkyGain * .8, sk, clamp(fr * 1.1 + .1, 0., 1.)) + uL * pow(max(dot(q, uSun), 0.), 380.) * 3.; gl_FragColor = vec4(inAir(col, r, w.y), 1.); }` })); scene.add(water)
  // the planks over the hole, only on the first trip
  return { group, water, mat, set(n, sk) { const m = mud(n); uMud.value.forEach((v, i) => m[i] ? v.set(...m[i]) : v.set(-99, -99, 0, 0)); water.material.uniforms.tS.value = sk.dome.material.uniforms.tS.value; water.material.uniforms.uSun.value.copy(sk.dir); water.material.uniforms.uL.value.copy(sk.sun.color).multiplyScalar(sk.sun.intensity * .5) } }
}
