// FACES. Every head is one block, and the graphics card shapes the face on it: lids, eyes that look around, brows, cheeks, lips, teeth and tongue, all moved by sixteen numbers a person.
// E0 jaw, smile (-1 .. 1), lips pulled wide, lips round | E1 brows up, inner ends up, brows down, lips pressed | E2 lids (0 shut, 1 open, 1.5 wide), squeezed, looks x, y | E3 cheeks blown up, green, shaking, sweat
// L0 skin colour and beard (0 none, 1 moustache, 2 beard) | L1 age, woman, grey hair, own number
import * as THREE from 'three'
import { air, NOISE } from './kit.js'
import { HEAD } from './folk.js'
const FACE = `
float ga(float x, float s){ x /= s; return exp(-x * x); }
struct Mo { float t, k, up, lo, c, w; };
Mo mouthAt(vec2 q, vec4 a, vec4 b){ Mo m; float sm = max(a.y, 0.); m.w = .046 + .019 * sm + .021 * a.z - .021 * a.w - .004 * b.w + .004 * a.x; m.t = q.x / m.w; float t2 = min(m.t * m.t, 1.6); m.k = sqrt(max(0., 1. - m.t * m.t)); float o = 1. - b.w; m.c = -.088 + a.y * (.021 * t2 - .007) + .003 * b.w; float r = mix(m.k, max(0., 1. - m.t * m.t), .35 * (1. - a.w)); m.up = m.c + o * (.014 * a.z + .011 * a.x + .007 * sm * a.x + .004 * a.w * a.x) * r; m.lo = m.c - o * (.013 * a.z + .066 * a.x) * r; return m; }
float browAt(float x, vec4 b){ float in_ = smoothstep(.095, .025, x); return .082 + .021 * b.x - .017 * b.z * in_ + .019 * b.y * in_ - .007 * b.y * (1. - in_) - 2.2 * (x - .07) * (x - .07); }
vec2 lidAt(float ex, vec4 b, vec4 c){ float t = clamp(ex / .041, -1., 1.), k = 1. - t * t; float lo = -(.0150 - .0100 * c.y) * pow(k, .7), up = mix(lo, (.0250 - .005 * b.z * smoothstep(.4, -1., t)) * pow(k, .55), min(c.x, 1.)) + .009 * max(c.x - 1., 0.) * sqrt(k); return vec2(up, lo); }
float shapeOf(vec2 q, vec4 a, vec4 b, vec4 c, vec4 d, vec4 l){
  float x = abs(q.x), y = q.y, sm = max(a.y, 0.), h = 0.; Mo m = mouthAt(q, a, b);
  float fe = l.y, va = fract(l.w * 7.31), vb = fract(l.w * 3.77); h += .030 * (.78 + .44 * va) * (1. - .22 * fe) * ga(q.x, .0135 + .005 * vb - .003 * fe) * smoothstep(.072, -.014, y) * smoothstep(-.043, -.022, y) + .013 * (1. - .3 * fe) * ga(q.x, .021) * ga(y + .022, .016) + (.011 + .004 * a.z) * ga(x - .0225, .0105) * ga(y + .0285 - .004 * a.z, .0105) - .010 * ga(x - .0115, .0055) * ga(y + .0385, .005);
  float ex = x - .070, ey = y - .029; h += -.011 * ga(ex, .040) * ga(ey, .027) + .0125 * ga(ex, .029) * ga(ey, .0195); vec2 L = lidAt(ex, b, c); h += .0028 * (ga(ey - L.x - .003, .0032) + .8 * ga(ey - L.y + .003, .0036)) * smoothstep(.046, .033, abs(ex));
  h += .0085 * (1. - .65 * fe) * ga(y - browAt(x, b) + .004, .0135) * smoothstep(.125, .095, x) + .003 * b.z * ga(x - .024, .012) * ga(y - .066, .011);
  float j = .010 * d.z; h += (.002 + .009 * vb + .012 * c.y + .010 * sm + .006 * a.z) * ga(x - .092, .034) * ga(y + .034 - .012 * c.y - .008 * sm - j, .029) + .034 * d.x * ga(x - .094, .040) * ga(y + .078 - j, .040);
  h += .008 * ga(q.x, .060) * ga(y + .086, .044) + .015 * a.w * ga(q.x, .030) * ga(y - m.c, .030) - .004 * b.w * ga(q.x, .050) * ga(y - m.c, .012);
  float w = smoothstep(1.16, .80, abs(m.t)); h += (.0075 * ga(y - m.up - .0052, .0056) + .0095 * ga(y - m.lo + .0066, .0070)) * w - .002 * ga(q.x, .005) * ga(y + .062, .012);
  float in_ = smoothstep(-.0005, .0035, min(y - m.lo, m.up - y)) * step(abs(m.t), 1.); h -= .020 * in_;
  float fy = clamp((-.030 - y) / .07, 0., 1.), fx = x - mix(.030, .066 + .010 * (sm + a.z), fy); h -= (1. - .45 * fe * (1. - l.x)) * (.0052 * sm + .0046 * a.z + .0022 * l.x + .003 * max(-a.y, 0.)) * ga(fx, .0052) * smoothstep(-.022, -.040, y) * smoothstep(-.118, -.090, y); h += .004 * (sm + a.z) * ga(fx - .010, .009) * smoothstep(-.02, -.05, y) * smoothstep(-.12, -.09, y);
  h += .0085 * ga(q.x, .034) * ga(y + .148 + .046 * a.x, .019) - .004 * ga(q.x, .040) * ga(y + .122 + .05 * a.x, .009);
  float fo = smoothstep(.092, .108, y) * smoothstep(.172, .150, y) * smoothstep(.125, .08, x); h += .0017 * (max(b.x, 0.) + .6 * b.y + .35 * l.x) * fo * sin(y * 400. + 5. * cos(q.x * 22.) * (1. + b.y));
  h -= .0036 * (b.z + .5 * c.y * b.z + .2 * l.x) * ga(x - .0105, .0032) * ga(y - .074, .020); h -= .0016 * (c.y + .5 * l.x) * smoothstep(.100, .112, x) * smoothstep(.148, .130, x) * ga(ey, .024) * (1. + sin(ey * 520. + x * 60. * sign(ey)));
  h -= .0016 * (l.x + .8 * c.y) * ga(ex, .03) * ga(ey + .021 - .006 * c.y, .0035); return h;
}`
const ATT = ['aE0', 'aE1', 'aE2', 'aE3', 'aL0', 'aL1']
export const skin = (() => {
  const m = new THREE.MeshStandardMaterial({ roughness: .6 }); m.name = 'face'
  return air(m, (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${ATT.map((a) => `attribute vec4 ${a}; varying vec4 v${a};`).join('')} varying vec3 vP, vTx, vTy, vTz, vG; ${FACE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${ATT.map((a) => `v${a} = ${a};`).join('')} float low = smoothstep(-.045, -.185, transformed.y); transformed.y -= low * aE0.x * .05 - .004 * aE1.w * low; transformed.x *= 1. + .10 * aE3.x * ga(transformed.y + .075, .05) + .03 * aE2.y * ga(transformed.y + .04, .05) - .05 * low * aE0.x;
        transformed.y *= 1. + .05 * aE3.z; transformed.x *= 1. - .03 * aE3.z; vP = transformed; vG = normal; transformed.z += shapeOf(transformed.xy, aE0, aE1, aE2, aE3, aL1) * smoothstep(.35, .95, normal.z); mat3 iM = mat3(instanceMatrix); vTx = normalMatrix * iM[0]; vTy = normalMatrix * iM[1]; vTz = normalMatrix * iM[2];`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ATT.map((a) => `varying vec4 v${a};`).join('')} varying vec3 vP, vTx, vTy, vTz, vG; float rough_ = .6; vec3 nO = vec3(0., 0., 1.), lit = vec3(0.); ${NOISE}${FACE}`)
      .replace('#include <color_fragment>', `
        vec2 q = vP.xy; vec4 a = vaE0, b = vaE1, c = vaE2, d = vaE3, l = vaL1; float x = abs(q.x), y = q.y, sd = sign(q.x), F = smoothstep(.35, .95, normalize(vG).z), sm = max(a.y, 0.), no = l.w * 37.; Mo m = mouthAt(q, a, b);
        float e = max(.0011, .7 * length(fwidth(q))), h0 = shapeOf(q, a, b, c, d, l), hx = shapeOf(q + vec2(e, 0.), a, b, c, d, l), hy = shapeOf(q + vec2(0., e), a, b, c, d, l); vec3 nF = normalize(vec3((h0 - hx) / e, (h0 - hy) / e, 1.)); nO = normalize(mix(normalize(vG), normalize(nF + vec3(vG.xy, 0.) * 1.2), F));
        float near = smoothstep(.0016, .0004, e * .7 - .0004), pore = nn(q * 900. + no) - .5, blot = nn(q * 42. + no) * .6 + nn(q * 130. + no) * .4; vec3 S = vaL0.rgb; float cheek = ga(x - .088, .04) * ga(y + .03, .034), nose = ga(q.x, .022) * ga(y + .024, .018);
        vec3 k = S * (.90 + .2 * blot); k = mix(k, k * vec3(1.16, .80, .74), F * clamp((.42 + .3 * c.y + .35 * max(-d.y, 0.)) * cheek + .4 * nose + .8 * max(-d.y, 0.) * .5, 0., 1.)); k = mix(k, k * vec3(.80, 1.05, .74), .75 * max(d.y, 0.)); rough_ = .58 - .2 * d.w * (.6 + .4 * ga(y - .12, .05)) + .1 * blot - .08 * nose; nO.xy += pore * .05 * near * F;
        float ex = x - .070, ey = y - .029; vec2 L = lidAt(ex, b, c); k *= 1. - F * .30 * ga(ex, .040) * ga(ey - .004, .025) * (1. - .3 * l.y); k *= 1. - F * .28 * ga(y - m.lo + .020, .0065) * ga(q.x, .034); float nost = ga(x - .0118, .0062) * ga(y + .0385, .0042); k *= 1. - F * .8 * nost;
        float fy = clamp((-.030 - y) / .07, 0., 1.), fx = x - mix(.030, .066 + .010 * (sm + a.z), fy); k *= 1. - F * .30 * (1. - .4 * l.y) * (sm + a.z * .8 + .35 * l.x) * ga(fx + .001, .0045) * smoothstep(-.022, -.040, y) * smoothstep(-.118, -.090, y);
        // stubble, moustache and beard
        vec2 sq_ = F < .5 ? vec2(vP.z * sign(vP.x), y) : q; float strand = nn(vec2(sq_.x * 620. + 3. * sin(y * 90.), y * 150. + no)) * .7 + nn(vec2(sq_.x * 260., y * 320.) + no) * .3; vec3 hair = mix(vec3(.016, .011, .008), vec3(.62, .60, .56), l.z) * (.55 + .9 * strand);
        float mu = smoothstep(.006, .010, y - m.up + .004) * smoothstep(-.040, -.050, y + .004 * strand) * smoothstep(m.w * 1.3, m.w * 1.05, x + .008 * strand), bd = max(smoothstep(-.088, -.108, y + .03 * smoothstep(.03, .09, x) * -1. + .012 * strand), smoothstep(.112, .128, x + .008 * strand) * smoothstep(.03, .0, y)) * (1. - F * smoothstep(1.45, 1.05, abs(m.t)) * smoothstep(-.022, -.012, y - m.lo) * step(y, m.up + .02)); if (F < .5) bd = smoothstep(-.0, -.05, y + .02 * strand) * smoothstep(-.10, -.02, vP.z);
        float men = (1. - l.y) * (1. - l.x * .0); k = mix(k, k * vec3(.70, .72, .76), men * .5 * max(mu, bd) * (.6 + .6 * strand)); float be = vaL0.a; if (be > .5) k = mix(k, hair, mu * .93 * F); if (be > 1.5) { k = mix(k, hair, bd * .95); rough_ = mix(rough_, .8, bd); }
        // brows
        float by = browAt(x, b), th = mix(.0066 + .0045 * fract(l.w * 5.13), .0035, smoothstep(.055, .108, x)) * (1. - .25 * l.y), br = smoothstep(th, th * .35, abs(y - by + .002 * strand)) * smoothstep(.022, .032, x) * smoothstep(.114, .100, x + .01 * strand); k = mix(k, hair * .9, br * F * .95);
        // lips
        float w = smoothstep(1.10, .96, abs(m.t)), lip = w * max(smoothstep(.0115, .0085, y - m.up) * step(m.up, y), smoothstep(.0150, .0110, m.lo - y) * step(y, m.lo)) * (1. - .6 * b.w); vec3 red = mix(k * vec3(.92, .58, .56), vec3(.50, .07, .10), l.y * .75); k = mix(k, red * (.85 + .3 * nn(vec2(q.x * 700., y * 60.))), lip * F); rough_ = mix(rough_, .36, lip * F);
        k *= 1. - F * .75 * w * ga(y - clamp(y, m.lo, m.up), .0016) * smoothstep(.004, .0, m.up - m.lo);
        // the inside of the mouth
        float in_ = smoothstep(0., .0014, min(y - m.lo, m.up - y)) * step(abs(m.t), 1.) * F; if (in_ > 0.) {
          vec3 o = vec3(.035, .006, .006); float cu = q.x * q.x * 2.6, ut = -.0875 + cu * .6, lt = -.0885 - .056 * a.x - cu * .4, tw = .0088, gap = smoothstep(.0, .0013, abs(fract(q.x / tw + .5) - .5) * tw); float U = smoothstep(ut - .0008, ut + .0008, y) * smoothstep(.041, .037, x), D = smoothstep(lt + .0008, lt - .0008, y) * smoothstep(.034, .030, x);
          float ty = lt + .006 + .012 * a.x; float to = smoothstep(.002, -.003, y - ty - .010 * (1. - q.x * q.x * 900.)) * smoothstep(.15, .45, a.x) * (1. - U); o = mix(o, vec3(.42, .10, .10) * (.7 + .5 * smoothstep(.0, .004, abs(q.x))), to); vec3 tooth = mix(vec3(.80, .76, .66), vec3(.66, .56, .38), .6 * l.x) * mix(.45, 1., gap); o = mix(o, tooth * (1. - 12. * x * x * 20.), U); o = mix(o, tooth * .8 * (1. - 12. * x * x * 20.), D * (1. - U));
          o *= mix(.28, 1., smoothstep(.0, .010, m.up - y)) * mix(.6, 1., smoothstep(0., .006, y - m.lo)); k = mix(k, o, in_); rough_ = mix(rough_, .22, in_); nO = normalize(mix(nO, vec3(q.x * 9., 0., 1.), in_ * .8)); }
        // eyes
        float ap = smoothstep(0., .0012, min(ey - L.y, L.x - ey)) * step(abs(ex), .041) * F; if (ap > 0.) {
          vec2 g = vec2(ex * sd, ey) - vec2(c.z * .0175, c.w * .0095 + .002); float r = length(g), ang = atan(g.y, g.x), iris = smoothstep(.0180, .0171, r); vec3 o = vec3(.80, .75, .70) * (1. - .25 * smoothstep(.018, .034, abs(ex))); o = mix(o, vec3(.62, .26, .22), .55 * smoothstep(-.027, -.034, ex) + .10 * nn(vec2(ang * 9., r * 420.)) * smoothstep(.016, .03, abs(ex)) * (1. + 2. * d.w));
          vec3 ir = mix(vec3(.13, .055, .022), vec3(.26, .13, .05), nn(vec2(ang * 11., r * 300.)) * smoothstep(.007, .014, r)); ir *= mix(1., .25, smoothstep(.0140, .0174, r)); ir = mix(ir, vec3(.004), smoothstep(.0082, .0073, r * (1. + .25 * max(c.x - 1., 0.)))); o = mix(o, ir, iris); o *= mix(.38, 1., smoothstep(0., .011, L.x - ey)); k = mix(k, o, ap); rough_ = mix(rough_, .07, ap); nO = normalize(mix(nO, vec3(ex * sd * 15., ey * 17., 1.), ap));
          lit += ap * vec3(.9) * smoothstep(.0034, .0022, length(g - vec2(-.0045, .0055))) * smoothstep(.1, .5, c.x); }
        float lash = smoothstep(.0024 + .0014 * l.y, .0006, abs(ey - L.x)) * smoothstep(.0435 + .007 * l.y, .039, abs(ex)) + .45 * l.y * smoothstep(.0016, .0004, abs(ey - L.y)) * step(abs(ex), .040); k = mix(k, vec3(.012, .008, .007), clamp(lash, 0., 1.) * F);
        float cr = ga(ey - L.x - .0068, .0022) * smoothstep(.042, .030, abs(ex)) * min(c.x, 1.); k *= 1. - .38 * cr * F; lit += k * vec3(.07, .035, .028) * (1. - in_) * (1. - ap); diffuseColor.rgb = k;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough_, .06, 1.);').replace('#include <normal_fragment_maps>', 'normal = normalize(vTx * nO.x + vTy * nO.y + vTz * nO.z); if (dot(normal, normalize(vViewPosition)) < 0.02) normal = normalize(normal + normalize(vViewPosition) * .1);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += lit;')
  })
})()
// one head: a fine net in front, a coarse one behind, and two ears
function block_(nx, ny) {
  const P = [], N = [], I = [], H = HEAD.map((v) => v / 2), R = .065, q = new THREE.Vector3(), put = (x, y, z, fn) => { const v = [x, y, z], c = v.map((t, i) => Math.max(-(H[i] - R), Math.min(H[i] - R, t))); q.set(v[0] - c[0], v[1] - c[1], v[2] - c[2]); if (q.lengthSq() < 1e-9) q.set(...fn); q.normalize(); P.push(c[0] + q.x * R, c[1] + q.y * R, c[2] + q.z * R); N.push(q.x, q.y, q.z) }
  const side = (nu, nv, f, fn) => { const o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) put(...f(i / nu * 2 - 1, j / nv * 2 - 1), fn); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1; I.push(a, b, c, b, c + 1, c) } }, [X, Y, Z] = H
  side(nx, ny, (u, v) => [u * X, v * Y, Z], [0, 0, 1]); side(5, ny, (u, v) => [X, v * Y, -u * Z], [1, 0, 0]); side(5, ny, (u, v) => [-X, v * Y, u * Z], [-1, 0, 0]); side(nx, 5, (u, v) => [u * X, Y, -v * Z], [0, 1, 0]); side(nx, 5, (u, v) => [u * X, -Y, v * Z], [0, -1, 0]); side(5, 5, (u, v) => [-u * X, v * Y, -Z], [0, 0, -1])
  for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(.018, .042, .028); const o = P.length / 3; for (let i = 0; i < g.attributes.position.count; i++) { P.push(g.attributes.position.array[i * 3] + s * .17, g.attributes.position.array[i * 3 + 1] - .005, g.attributes.position.array[i * 3 + 2] + .005); N.push(g.attributes.normal.array[i * 3], g.attributes.normal.array[i * 3 + 1], Math.min(.3, g.attributes.normal.array[i * 3 + 2])) } for (const i of g.index.array) I.push(o + i) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
export class Heads {
  constructor(to, max = 72, small = false) { const g = block_(small ? 20 : 24, small ? 22 : 28); this.a = ATT.map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a }); this.m = new THREE.InstancedMesh(g, skin, max); this.m.frustumCulled = false; this.m.receiveShadow = true; this.m.count = 0; to.add(this.m); this.max = max }
  start() { this.m.count = 0 }
  put(mat, E, L) { const i = this.m.count; if (i >= this.max) return; this.m.count++; this.m.setMatrixAt(i, mat); for (let j = 0; j < 4; j++) for (let n = 0; n < 4; n++) this.a[j].array[i * 4 + n] = E[j * 4 + n]; for (let n = 0; n < 8; n++) this.a[4 + (n >> 2)].array[i * 4 + n % 4] = L[n] }
  end() { this.m.visible = this.m.count > 0; this.m.instanceMatrix.needsUpdate = true; for (const a of this.a) a.needsUpdate = true }
}
