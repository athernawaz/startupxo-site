// THE SKY AND THE SUN. Three skies from Ather's photos: a clear morning, a golden evening, a foggy morning. One goes over into the next while you run
import * as THREE from 'three'
import { U, AIRGLSL, gain, picture } from './kit.js'
import { AIR } from './air.js'
import { amb } from './plants.js'
const D2R = Math.PI / 180
// sun: [degrees to the right of straight ahead, height]. turn: how far the photo is turned so that its sun stands there
const LOOK = [
  { sun: [48, 36], turn: 48, light: '#ffe6c0', power: 6.0, env: .62, warm: 1.5, gain: 1.7, mist: .0019, low: 0, expo: 1.1, lamp: .5, haze: .12, amb: [1.0, 1.0, .9] },
  { sun: [-34, 17], turn: -34, light: '#ffc08a', power: 6.2, env: .85, warm: .75, gain: 1.5, mist: .0026, low: .0008, expo: 1.08, lamp: 2.0, haze: .3, amb: [.8, .62, .5] },
  { sun: [22, 20], turn: 22, light: '#ffdcae', power: 3.2, env: 1.0, warm: .7, gain: 1.35, mist: .0062, low: .002, expo: 1.02, lamp: 1.8, haze: .8, amb: [.72, .7, .6] },
]
const mix = (a, b, k) => a + (b - a) * k
export async function sky(scene, renderer, tick) {
  const maps = await Promise.all([0, 1, 2].map(async (i) => { const t = new THREE.CanvasTexture(await picture(`assets/sky${i}.webp`)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; tick(); return t }))
  const data = new Float32Array(128).fill(1), far = new THREE.DataTexture(data, 32, 1, THREE.RGBAFormat, THREE.FloatType); far.wrapS = THREE.RepeatWrapping; U.air.value = far
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tA: { value: maps[0] }, tB: { value: maps[1] }, uK: { value: 0 }, uTurn: { value: new THREE.Vector2() }, uGain: { value: new THREE.Vector2(1, 1) }, uAir: U.air, uMist: U.mist, uLow: U.low, uSkyGain: gain, uSun: { value: new THREE.Vector3() }, uGlowC: { value: new THREE.Color() }, uHaze: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader: `varying vec3 d; uniform sampler2D tA, tB; uniform vec3 uSun, uGlowC; uniform vec2 uTurn, uGain; uniform float uHaze, uK;${AIRGLSL}
      vec3 sk(sampler2D t, vec3 v, float turn){ float u = atan(v.x, -v.z) / 6.2831853 + .5 - turn, e = degrees(asin(v.y)); vec2 q = vec2(u, clamp((64. - e) / 66., .004, .996)); vec2 dx = dFdx(q), dy = dFdy(q); if (abs(dx.x) > .5) dx.x = 0.; if (abs(dy.x) > .5) dy.x = 0.; return textureGrad(t, q, dx, dy).rgb; }
      void main(){ vec3 v = normalize(d), c = sk(tA, v, uTurn.x) * uGain.x; if (uK > 0.) c = mix(c, sk(tB, v, uTurn.y) * uGain.y, uK); float y = max(v.y, 0.); c = mix(c, airAt(v), smoothstep(.10, .03, v.y)); c = mix(c, airAt(v), uHaze * exp(-y * 9.));
        float m = max(dot(v, uSun), 0.); c += uGlowC * pow(m, 60.) * .4; gl_FragColor = vec4(c, 1.); }` })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), mat); dome.frustumCulled = false; dome.renderOrder = 5; scene.add(dome)
  const sun = new THREE.DirectionalLight(0xffffff, 5), c = sun.shadow.camera; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .05; sun.shadow.bias = -.0005; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 1; c.far = 260; scene.add(sun, sun.target)
  const warm = new THREE.HemisphereLight(0xffe9c8, 0xb08a5c, 1); scene.add(warm)
  const pm = new THREE.PMREMGenerator(renderer), tiny = new THREE.Scene(); tiny.add(dome.clone())
  const D = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), P = new THREE.Vector3(), ca = new THREE.Color(), cb = new THREE.Color(); let texel = 76 / 2048, expo = 1, last = ''
  const set = (a, b, k) => {
    const A = LOOK[a], B = LOOK[b], m = (n) => mix(A[n], B[n], k), dir = (L, v) => v.set(Math.sin(L.sun[0] * D2R) * Math.cos(L.sun[1] * D2R), Math.sin(L.sun[1] * D2R), -Math.cos(L.sun[0] * D2R) * Math.cos(L.sun[1] * D2R))
    dir(A, D); dir(B, P); D.lerp(P, k).normalize(); X.set(0, 1, 0).cross(D).normalize(); Y.crossVectors(D, X)
    const u = mat.uniforms; u.tA.value = maps[a]; u.tB.value = maps[b]; u.uK.value = k; u.uTurn.value.set(A.turn / 360, B.turn / 360); u.uGain.value.set(A.gain, B.gain); u.uSun.value.copy(D); u.uHaze.value = m('haze'); gain.value = m('gain')
    const at = (i, L, j, q) => { const w = i - L.turn / 360 * 32, f = Math.floor(w), t = w - f, g = (n) => AIR[j][((f + n) % 32 + 32) % 32][q]; return mix(g(0), g(1), t) }
    for (let i = 0; i < 32; i++) for (let q = 0; q < 3; q++) data[i * 4 + q] = mix(at(i, A, a, q) * A.gain, at(i, B, b, q) * B.gain, k) / gain.value; far.needsUpdate = true
    U.mist.value = m('mist'); U.low.value = m('low'); U.glow.value = m('lamp'); sun.color.copy(ca.set(A.light)).lerp(cb.set(B.light), k); u.uGlowC.value.copy(sun.color); sun.intensity = m('power'); scene.environmentIntensity = m('env'); warm.intensity = m('warm'); expo = m('expo'); amb.value.setRGB(...[0, 1, 2].map((q) => mix(A.amb[q], B.amb[q], k) * .55))
  }
  const env = []; for (let i = 0; i < 3; i++) { set(i, i, 0); env.push(pm.fromScene(tiny, .02).texture); tick(); await 0 } pm.dispose()
  return { dome, sun, dir: D, get expo() { return expo }, fine(n) { if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; texel = 76 / n } },
    // a sky holds for 1000 m and goes over into the next in 160 m
    at(s, first = 0) { const q = Math.max(0, s) / 1000, i = Math.floor(q), k = Math.min(1, Math.max(0, (q - i - .84) / .16)), a = (i + first) % 3, b = (a + 1) % 3, key = a + ':' + k.toFixed(3); if (key === last) return; last = key; set(a, b, k); scene.environment = env[k > .5 ? b : a] },
    follow(z) { P.set(0, 0, z - 24); const a = Math.round(P.dot(X) / texel) * texel, b = Math.round(P.dot(Y) / texel) * texel; sun.target.position.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(D, P.dot(D)); sun.position.copy(sun.target.position).addScaledVector(D, 130) } }
}
