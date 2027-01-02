// LIGHT AND AIR: the low sun, the painted-by-formula sky, the haze between you and the mountains, and the last pass that turns real light values into the picture
import * as THREE from 'three'
export const NOISE = `
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * nn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; } return s; }`
export const U = { col: { value: null }, nor: { value: null }, glow: { value: 1 }, time: { value: 0 }, sun: { value: new THREE.Vector3(0, .2, -1) }, sunC: { value: new THREE.Color() }, mist: { value: .000095 }, lit: { value: null }, litBox: { value: new THREE.Vector4(0, 0, 1, 1) }, wind: { value: 1 } }
// the colour of the sky in a direction, without clouds. The haze uses the same one, so far mountains melt into the right place
export const AIR = `
uniform vec3 uSun, uSunC; uniform float uMist;
vec3 airAt(vec3 d){ float m = max(dot(d, uSun), 0.), y = max(d.y, 0.), side = max(0., dot(normalize(d.xz + 1e-5), normalize(uSun.xz)));
  vec3 hor = mix(vec3(.50,.58,.76), vec3(1.55,.98,.55), pow(side, 2.6) * .85 + .06), top = vec3(.10,.235,.56);
  vec3 c = mix(hor, top, 1. - exp(-y * mix(3.6, 2.5, side))); c += vec3(1.5,.82,.34) * (pow(m, 6.) * .16 + pow(m, 40.) * .5) * exp(-y * .8); return c; }
vec3 inAir(vec3 c, vec3 rel, float h){ float d = length(rel); vec3 v = rel / max(d, .001); float thin = exp(-max(h + 30., 0.) * .0011), k = 1. - exp(-d * uMist * (.35 + .65 * thin) - .0); float s = max(dot(v, uSun), 0.); k = min(1., k * (1. + .7 * pow(s, 5.))); vec3 a = airAt(normalize(vec3(v.x, max(v.y, .0) * .6 + .015, v.z))); return mix(c, a * .93, k); }`
// whether the sun reaches a place past the hills: one picture for the whole valley, worked out while loading
const LITV = 'varying vec3 vRel; varying vec3 vW;'
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#ifdef HILLS\ndirectLight.color *= sunny_;\n#endif')
export function lit(m, more) {
  m.defines = { ...(m.defines || {}), HILLS: 1 }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSun: U.sun, uSunC: U.sunC, uMist: U.mist, uLit: U.lit, uLitBox: U.litBox, uTime: U.time, uWind: U.wind })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + LITV + 'uniform float uTime, uWind;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w_ = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nw_ = instanceMatrix * w_;\n#endif\nw_ = modelMatrix * w_; vRel = w_.xyz - cameraPosition; vW = w_.xyz; }')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${LITV}uniform sampler2D uLit; uniform vec4 uLitBox; uniform float uTime; float sunny_ = 1.;${AIR}`).replace('void main() {', 'void main() {\n#ifndef OWNLIT\n{ vec2 q_ = (vW.xz - uLitBox.xy) * uLitBox.zw; vec4 l_ = texture2D(uLit, q_); sunny_ = smoothstep(-5., 5., vW.y - l_.r); }\n#endif').replace('#include <fog_fragment>', 'gl_FragColor.rgb = inAir(gl_FragColor.rgb, vRel, vW.y);')
    more?.(s)
  }
  m.customProgramCacheKey = () => m.name + (more ? 1 : 0); return m
}
export function sky(scene, renderer) {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSun: U.sun, uSunC: U.sunC, uMist: U.mist, uTime: U.time, uDisc: { value: 1 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader: `varying vec3 d; uniform float uTime, uDisc;${NOISE}${AIR}
      void main(){ vec3 v = normalize(d), c = airAt(v); float y = max(v.y, .0), s = max(dot(v, uSun), 0.);
        // high streaks and a lower broken layer, both lit from below and behind
        if (v.y > .0) { vec2 p = v.xz / (v.y + .16); float a = fb(p * vec2(1.1, .55) + vec2(uTime * .002, 3.)), b = fb(p * vec2(2.3, 1.4) + 9. + a * 1.6), e = fb(p * 2. + uSun.xz * .22 + vec2(uTime * .002, 3.));
          float hi = smoothstep(.50, .74, a * .62 + b * .42) * smoothstep(.01, .14, y), lo = smoothstep(.53, .68, fb(p * vec2(.75, .95) + 21.) * .75 + b * .27) * smoothstep(.02, .10, y) * smoothstep(1.1, .3, y);
          vec3 edge = mix(vec3(1.25,.98,.86), vec3(3.2,2.0,1.05), pow(s, 2.5)), dark = mix(vec3(.34,.38,.52), vec3(.78,.55,.44), pow(s, 2.));
          c = mix(c, edge, hi * .55); c = mix(c, mix(edge, dark, smoothstep(.25, .9, lo * 1.1 + (e - .5))), lo * .8); }
        c += uDisc * (vec3(1.6,1.05,.55) * pow(s, 900.) * 2.2 + vec3(60.,42.,24.) * smoothstep(.99982, .99991, s)); gl_FragColor = vec4(c, 1.); }` })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 40, 24), mat); dome.frustumCulled = false; dome.renderOrder = 5; scene.add(dome)
  const sun = new THREE.DirectionalLight('#ffbd7c', 6.4), c = sun.shadow.camera; sun.castShadow = true; sun.shadow.normalBias = .06; sun.shadow.bias = -.0006; scene.add(sun, sun.target); U.sunC.value.copy(sun.color)
  const hemi = new THREE.HemisphereLight('#b9c4e0', '#a07850', .55); scene.add(hemi)
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), D = U.sun.value, P = new THREE.Vector3(); let span = 64, px = 2048
  return { dome, sun, mat,
    set(az, el) { az *= Math.PI / 180; el *= Math.PI / 180; D.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); X.set(0, 1, 0).cross(D).normalize(); Y.crossVectors(D, X); const pm = new THREE.PMREMGenerator(renderer), tiny = new THREE.Scene(); mat.uniforms.uDisc.value = 0; tiny.add(dome.clone()); scene.environment?.dispose?.(); scene.environment = pm.fromScene(tiny, .03).texture; mat.uniforms.uDisc.value = 1; pm.dispose(); scene.environmentIntensity = .95 },
    fine(n) { px = n; sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; c.left = -span; c.right = span; c.bottom = -span * .5; c.top = span * .5; c.near = 1; c.far = 420; c.updateProjectionMatrix(); this.tx = 2 * span / n; this.ty = span / n },
    // the shadow picture walks along in whole steps, so edges do not crawl
    follow(x, y, z) { P.set(x, y, z); const a = Math.round(P.dot(X) / this.tx) * this.tx, b = Math.round(P.dot(Y) / this.ty) * this.ty; sun.target.position.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(D, P.dot(D)); sun.position.copy(sun.target.position).addScaledVector(D, 210) } }
}
// ---- the picture. share: part of the screen's pixels that is drawn; it can change while riding, which is the brake for slow graphics
export class Picture {
  constructor(r, scene, camera, cap = 1.5) {
    Object.assign(this, { r, scene, camera, cap, share: 1, glow: true }); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); const H = { type: THREE.HalfFloatType }
    this.buffer = new THREE.WebGLRenderTarget(4, 4, { ...H, samples: 4 }); this.lv = Array.from({ length: 5 }, () => [0, 1].map(() => new THREE.WebGLRenderTarget(2, 2, { ...H, depthBuffer: false })))
    const V = 'out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', M = (u, f) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader: V, fragmentShader: 'in vec2 vU; out vec4 o;' + f })
    this.down = M({ t: { value: null }, p: { value: new THREE.Vector2() }, first: { value: 0 } }, `uniform sampler2D t; uniform vec2 p; uniform float first; vec3 g(vec2 q){ vec3 c = min(texture(t, vU + q * p).rgb, vec3(40.)); if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.9, 2.6, l); c /= 1. + max(0., l - 6.) * .12; } return c; } void main(){ o = vec4((g(vec2(-1,-1)) + g(vec2(1,-1)) + g(vec2(-1,1)) + g(vec2(1,1))) * .25, 1.); }`)
    this.blur = M({ t: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 p; void main(){ vec3 c = texture(t, vU).rgb * .227; c += (texture(t, vU + p * 1.385).rgb + texture(t, vU - p * 1.385).rgb) * .316; c += (texture(t, vU + p * 3.23).rgb + texture(t, vU - p * 3.23).rgb) * .0703; o = vec4(c, 1.); }')
    this.mat = M({ tC: { value: this.buffer.texture }, b0: { value: this.lv[0][0].texture }, b1: { value: this.lv[1][0].texture }, b2: { value: this.lv[2][0].texture }, b3: { value: this.lv[3][0].texture }, b4: { value: this.lv[4][0].texture }, uPx: { value: new THREE.Vector2() }, uSharp: { value: .4 }, uTime: { value: 0 }, uLight: { value: 1.12 }, uRush: { value: 0 }, uBloom: { value: 1 }, uFade: { value: 0 } }, `
      uniform sampler2D tC, b0, b1, b2, b3, b4; uniform vec2 uPx; uniform float uSharp, uTime, uLight, uRush, uBloom, uFade;
      vec3 agx(vec3 v){ v = mat3(.842479,.0423283,.0423757, .0784336,.878469,.0784336, .0792237,.0791661,.879143) * v; v = (clamp(log2(max(v, 1e-6)), -12.47393, 4.026069) + 12.47393) / 16.5; vec3 a = v*v, b = a*a; v = 15.5*b*a - 40.14*b*v + 31.96*b - 6.868*a*v + .4298*a + .1191*v - .00232;
        v = pow(max(v, 0.), vec3(1.62)); v = max(vec3(0.), mix(vec3(dot(v, vec3(.2126,.7152,.0722))), v, 1.45)); return mat3(1.19688,-.0528969,-.0529716, -.0980209,1.1519,-.0980435, -.0990297,-.0989612,1.15107) * v; }
      void main(){ vec2 q = vU - .5; vec3 c = texture(tC, vU).rgb;
        if (uRush > .01) { float e = smoothstep(.18, .75, length(q * vec2(1.2, 1.))) * uRush; vec3 s = c; for (int i = 1; i < 6; i++) s += texture(tC, vU - q * e * .016 * float(i)).rgb; c = s / 6.; }
        else { vec3 n = (texture(tC, vU+vec2(uPx.x,0)).rgb + texture(tC, vU-vec2(uPx.x,0)).rgb + texture(tC, vU+vec2(0,uPx.y)).rgb + texture(tC, vU-vec2(0,uPx.y)).rgb) * .25; c = max(c + clamp((c - n) * uSharp, -.14*c, .35*c + .02), 0.); }
        c += (texture(b0, vU).rgb * .10 + texture(b1, vU).rgb * .11 + texture(b2, vU).rgb * .12 + texture(b3, vU).rgb * .13 + texture(b4, vU).rgb * .15) * uBloom;
        c = agx(c * 1.12 * uLight * (1. - dot(q, q) * .62)); c = mix(c, c * vec3(1.03, 1., .95), .6); c = mix(c, vec3(.05,.03,.04), uFade);
        c += (fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .014; o = vec4(clamp(c, 0., 1.), 1.); }`)
    this.tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), this.mat); this.tri.frustumCulled = false; this.one = new THREE.Scene().add(this.tri); this.flat = new THREE.Camera()
  }
  size(share = this.share) {
    this.share = share; const d = Math.min(devicePixelRatio || 1, this.cap), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), a = Math.max(2, Math.round(w * share)), b = Math.max(2, Math.round(h * share)); this.r.setSize(w, h, false); this.buffer.setSize(a, b); this.lv.forEach((l, i) => l.forEach((t) => t.setSize(Math.max(2, a >> (i + 1)), Math.max(2, b >> (i + 1)))))
    this.mat.uniforms.uPx.value.set(1 / a, 1 / b); this.mat.uniforms.uSharp.value = .3 + .45 * Math.min(1, (1 - share) / .4); this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix() }
  pass(m, to) { this.tri.material = m; this.r.setRenderTarget(to); this.r.render(this.one, this.flat) }
  draw() { const { r } = this; r.setRenderTarget(this.buffer); r.render(this.scene, this.camera); this.mat.uniforms.uTime.value = performance.now() % 1000; this.mat.uniforms.uBloom.value = this.glow ? 1 : 0
    if (this.glow) { let t = this.buffer; this.lv.forEach(([a, b], i) => { const d = this.down.uniforms; d.t.value = t.texture; d.p.value.set(.5 / t.width, .5 / t.height); d.first.value = i ? 0 : 1; this.pass(this.down, a); const u = this.blur.uniforms; for (const [f, g, x, y] of [[a, b, 1, 0], [b, a, 0, 1]]) { u.t.value = f.texture; u.p.value.set(x / f.width, y / f.height); this.pass(this.blur, g) } t = a }) }
    this.pass(this.mat, null) }
}
