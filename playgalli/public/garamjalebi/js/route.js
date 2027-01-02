// THE ROUTE: the one place that knows where the road is. Pure numbers, no three.js, so the page and the tests both use it.
// Metres: +y up, -z north, +x east. s = distance along the road, t = metres to the right of its middle. People here drive on the left, so our side is t < 0.
import { CITY } from './track.js'
export { CITY }
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }
export const mix = (a, b, k) => a + (b - a) * k

// [length m, turn in degrees (+ right), slope, half width, place, name]
// The ride starts in Ladhewall and ends in Sehti (Ather, 31 Dec 2026), round by the real places in between: Depalpur, Okara, Khangran Wala, Sher Garh, Raj Garh.
// Heading 0 here is 334 degrees on the compass (Ladhewal to Depalpur), so that the evening sun stands over the canal. NORTH turns it back for the small map
export const NORTH = (CITY ? 245 : 334) * Math.PI / 180
const H0 = (CITY ? 60 : -14) * Math.PI / 180, VILLAGE = [
  [40, 0, 0, 3.7, 'bazaar', 'start'], [70, 12, 0, 3.7, 'bazaar'], [70, -14, 0, 3.6, 'bazaar'],
  [70, 12, .012, 3.0, 'edge', 'edge'], [60, -14, .026, 2.9, 'edge'], [50, 8, 0, 2.9, 'edge'],
  [120, 10, 0, 2.9, 'canal', 'canal'], [130, -11, 0, 2.9, 'canal'], [130, 9, 0, 2.9, 'canal'], [40, 0, 0, 2.9, 'canal', 'canalend'],
  [45, 14, 0, 3.0, 'bridge'], [22, 0, 0, 2.9, 'bridge'], [5, 0, .15, 2.9, 'bridge', 'ramp'], [7, 0, -.05, 2.9, 'bridge', 'gap'], [36, 0, -.045, 2.9, 'bridge', 'after'],
  [100, -24, -.012, 2.9, 'fields'], [90, -34, 0, 2.9, 'fields'], [90, 28, 0, 2.9, 'fields'], [70, -20, 0, 2.9, 'fields'], [50, 0, 0, 2.9, 'fields'],
  [7, 0, .075, 3.0, 'rail', 'railup'], [5, 0, 0, 3.0, 'rail', 'rail'], [7, 0, -.075, 3.0, 'rail'], [60, 52, 0, 2.9, 'fields'],
  [60, 30, 0, 2.8, 'village', 'village'], [38, 56, 0, 2.9, 'village'], [55, 0, 0, 2.7, 'village'], [36, -44, 0, 2.9, 'village'], [60, 34, 0, 2.8, 'village'],
  [90, 14, 0, 3.0, 'avenue', 'avenue'], [120, 26, 0, 3.0, 'avenue'], [110, -12, 0, 3.0, 'avenue'], [100, 40, 0, 3.0, 'avenue'], [90, 24, 0, 3.0, 'avenue'], [110, 0, 0, 3.2, 'home', 'finish'], [50, 0, 0, 3.6, 'home', 'yard'],
]
// LAHORE, in the real order and direction: Railway Station, the old city, Badshahi Mosque, Data Darbar, the Mall (GPO, Zoo), Canal Road with an underpass, Mughalpura, Shalimar Gardens.
// The road is one side of a dual carriageway, so everybody goes our way (or should). Places: station, old, park, circular, mall, canal, under, mughal, gt
const LAHORE = [
  [60, 0, 0, 5.0, 'station', 'start'], [70, -8, 0, 5.0, 'station'],
  [70, 12, 0, 4.2, 'old', 'food'], [80, -16, 0, 4.1, 'old'], [80, 14, 0, 4.1, 'old'], [60, -2, 0, 4.6, 'old', 'gate'],
  [80, 0, 0, 5.4, 'park', 'mosque'], [76, -106, 0, 5.4, 'park', 'azadi'],
  [60, 5, 0, 5.4, 'circular', 'darbar'], [70, -5, 0, 5.4, 'circular'], [40, 0, 0, 5.4, 'circular', 'bhati'],
  [56, -50, 0, 5.4, 'mall', 'mall'], [80, 7, 0, 5.4, 'mall'], [80, -7, 0, 5.4, 'mall', 'gpo'], [60, -16, 0, 5.4, 'mall'], [100, 6, 0, 5.4, 'mall', 'court'], [90, -6, 0, 5.4, 'mall', 'cross'], [70, -12, 0, 5.4, 'mall', 'zoo'], [110, 5, 0, 5.4, 'mall'], [70, -5, 0, 5.4, 'mall', 'corner'], [68, -79, 0, 5.4, 'mall'],
  [110, 6, 0, 5.4, 'canal', 'canal'], [34, 0, -.14, 5.2, 'under', 'under'], [30, 0, 0, 5.2, 'under', 'deck'], [34, 0, .14, 5.2, 'under', 'out'], [110, -10, 0, 5.4, 'canal'], [100, 8, 0, 5.4, 'canal'], [60, -4, 0, 5.4, 'canal', 'canalend'],
  [70, 0, 0, 5.4, 'mughal', 'mughal'], [8, 0, .045, 5.4, 'rail', 'railup'], [5, 0, 0, 5.4, 'rail', 'rail'], [8, 0, -.045, 5.4, 'rail'], [70, 0, 0, 5.4, 'mughal'], [66, -35, 0, 5.4, 'gt', 'gt'], [100, 6, 0, 5.4, 'gt'], [90, -6, 0, 5.4, 'gt'], [110, 0, 0, 4.6, 'home', 'finish'], [50, 0, 0, 4.6, 'home', 'yard'],
]
const PLAN = CITY ? LAHORE : VILLAGE
export const STEP = .25, ZONES = []
let len = 0
for (const [l, turn, slope, half, place, name = ''] of PLAN) { ZONES.push({ a: len, b: len + l, turn, slope, half, place, name }); len += l }
export const LEN = len, zone = (n) => ZONES.find((z) => z.name === n), zoneAt = (s) => ZONES.find((z) => s < z.b) || ZONES[ZONES.length - 1], place = (s) => zoneAt(s).place
export const START = 10, FINISH = zone('finish').b, GAP = CITY ? { a: -99, b: -98 } : zone('gap')

// tables every 25 cm. Turns and slopes are blurred so there is no kink between two pieces; the lip of the bridge stays sharp
const N = Math.round(LEN / STEP) + 1
const table = (f) => Float64Array.from({ length: N }, (_, i) => f(zoneAt(Math.min(i * STEP, LEN - 1e-6))))
const blur = (a, m) => { const r = Math.ceil(m * 2.6 / STEP), w = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-.5 * ((i - r) * STEP / m) ** 2)), sum = w.reduce((p, q) => p + q); return a.map((_, i) => { let v = 0; for (let j = -r; j <= r; j++) v += a[clamp(i + j, 0, N - 1)] * w[j + r]; return v / sum }) }
const BEND = blur(table((z) => z.turn * Math.PI / 180 / (z.b - z.a)), 5), RAW = table((z) => z.slope), HALFS = blur(table((z) => z.half), 4), SLOPE = blur(RAW, CITY ? 5 : 1.6)
const ramp = CITY ? { a: -120, b: -119 } : zone('ramp'); if (!CITY) for (let i = 0; i < N; i++) { const s = i * STEP; if (s > ramp.a - 6 && s < GAP.b) SLOPE[i] = s < GAP.a ? .16 * smooth(ramp.a - 5, GAP.a - 2, s) : RAW[i] }
const H = new Float64Array(N), X = new Float64Array(N), Y = new Float64Array(N), Z = new Float64Array(N)
Y[0] = CITY ? 2.5 : .35; H[0] = H0
for (let i = 1; i < N; i++) {
  H[i] = H[i - 1] + (BEND[i - 1] + BEND[i]) / 2 * STEP; const h = (H[i - 1] + H[i]) / 2
  X[i] = X[i - 1] + Math.sin(h) * STEP; Z[i] = Z[i - 1] - Math.cos(h) * STEP; Y[i] = Y[i - 1] + (SLOPE[i - 1] + SLOPE[i]) / 2 * STEP
}
const read = (A, s) => { const f = clamp(s / STEP, 0, N - 1.001), i = f | 0; return A[i] + (A[i + 1] - A[i]) * (f - i) }
export const axisY = (s) => read(Y, s), slope = (s) => read(SLOPE, s), curve = (s) => read(BEND, s), heading = (s) => read(H, s), half = (s) => read(HALFS, s)
export function at(s, t = 0) { const h = heading(s); return { x: read(X, s) + Math.cos(h) * t, y: axisY(s), z: read(Z, s) + Math.sin(h) * t, h } }
// place in the world -> { s, t, d }. near = where you were a moment ago
export function locate(x, z, near = -1) {
  let best = 1e9, k = 0
  const a = near < 0 ? 0 : clamp(Math.round(near / STEP) - 60, 0, N - 1), b = near < 0 ? N : Math.min(N, a + 121), step = near < 0 ? 16 : 3
  for (let i = a; i < b; i += step) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; k = i } }
  let s = k * STEP, t = 0
  for (let i = 0; i < 3; i++) { const h = heading(s), dx = x - read(X, s), dz = z - read(Z, s); t = dx * Math.cos(h) + dz * Math.sin(h); s = clamp(s + dx * Math.sin(h) - dz * Math.cos(h), 0, LEN) }
  return { s, t, d: Math.hypot(x - read(X, s), z - read(Z, s)) }
}
const hash = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v) }
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) }
export const random = (seed) => () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296 }

// ---- the canal: beside the road on the right, then it swings off and the road bends across it
export const WATER = 1.35, BANK = 5.6
const c0 = zone('canal').a, c1 = zone('canalend').b, CAN = []
// Lahore: straight on at both ends, the road turns away from it
if (CITY) { const p = at(c0 + 6, 14.6), q = at(c1, 14.6), far = (o, sg, bend) => { let x = o.x, z = o.z, h = o.h; const a = []; for (let i = 0; i < 34; i++) { x += Math.sin(h) * 20 * sg; z -= Math.cos(h) * 20 * sg; if (i > 6) h += bend; a.push([x, z]) } return a }; CAN.push(...far(p, -1, 0).reverse()); for (let s = c0 + 6; s <= c1; s += 6) { const o = at(s, 14.6); CAN.push([o.x, o.z]) } CAN.push(...far(q, 1, .02)) }
else { const h0 = heading(c0 + 6), p0 = at(c0 + 6, 13), back = []; let x = p0.x, z = p0.z, a = h0; for (let i = 0; i < 34; i++) { a -= i < 11 ? .19 : 0; x -= Math.sin(a) * 8; z += Math.cos(a) * 8; back.push([x, z]) } CAN.push(...back.reverse()) } // it comes out of the fields inside the ring
if (!CITY) for (let s = c0 + 6; s <= c1 - 24; s += 6) { const p = at(s, 13); CAN.push([p.x, p.z]) }
// then it swings to the left and goes under the bridge, and off into the land outside the ring
if (!CITY) { const p = at(c1 - 18, 13), g = at((GAP.a + GAP.b) / 2), a = g.h - 1.12, q = [g.x - Math.sin(a) * 34, g.z + Math.cos(a) * 34]; for (let i = 0; i < 12; i++) { const u = i / 12; CAN.push([(1 - u) ** 2 * p.x + 2 * u * (1 - u) * q[0] + u * u * g.x, (1 - u) ** 2 * p.z + 2 * u * (1 - u) * q[1] + u * u * g.z]) } let a_ = a, x = g.x, z = g.z; for (let i = 0; i < 34; i++) { CAN.push([x, z]); if (i > 2) a_ = Math.max(a_ - .06, a - .45); x += Math.sin(a_) * 20; z -= Math.cos(a_) * 20 } }
export const CANAL = CAN
export function canal(x, z) { let m = 1e9; for (let i = 1; i < CAN.length; i++) { const [ax, az] = CAN[i - 1], [bx, bz] = CAN[i], ux = bx - ax, uz = bz - az, k = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1), d = (x - ax - ux * k) ** 2 + (z - az - uz * k) ** 2; if (d < m) m = d } return Math.sqrt(m) }

// ---- the country before Sehti, after six photos by Ather (1 Jan 2027): a sandy track beside tall maize, rice standing in water, simbal trees in red flower, buffaloes on the way home
const av = CITY ? 0 : zone('avenue').a
export const SEHTI = CITY ? null : { maize: [av + 17, av + 147], rice: [av + 165, av + 292], simbal: [av + 302, av + 420], herd: [av + 424, av + 506] }, RICE = -.04 // the water stands at this height
export const stretch = (s) => SEHTI ? Object.keys(SEHTI).find((k) => s >= SEHTI[k][0] && s < SEHTI[k][1]) : undefined
const wet = (() => { if (CITY) return null; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let s = SEHTI.rice[0]; s <= SEHTI.rice[1]; s += 4) for (const t of [-52, 52]) { const p = at(s, t); a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.z); d = Math.max(d, p.z) } return [a, b, c, d] })()
// metres inside a rice field, below 0 outside
export function paddy(x, z) { if (!wet || x < wet[0] || x > wet[1] || z < wet[2] || z > wet[3]) return -99; const l = locate(x, z), t = Math.abs(l.t); return Math.min(l.s - SEHTI.rice[0], SEHTI.rice[1] - l.s, t - half(l.s) - 5, 46 - t) }

// ---- the land: flat fields, banks beside the canal, the road on its low dam. The mesh and the wheels ask the same function
export function land(x, z) {
  const c = canal(x, z); if (CITY) return mix(-.6, 2.44 + .05 * (noise(x / 9, z / 9) - .5), smooth(BANK - 2.6, BANK + .8, c)); let y = .3 * (noise(x / 23, z / 23) - .5) + .12 * (noise(x / 5, z / 5) - .5); { const e = paddy(x, z); if (e > -2) y = mix(y, -.34, smooth(-2, 1.2, e)) }
  y = mix(y, 2.0, 1 - smooth(BANK + 3.5, BANK + 10, c)); return mix(-.6, y, smooth(BANK - 2.6, BANK + .8, c))
}
export function ground(x, z, l = locate(x, z)) {
  const w = half(l.s), out = l.d - w, y = axisY(l.s); if (CITY) return out <= .3 ? y : y < 2.3 ? land(x, z) : mix(y, land(x, z), smooth(.3, 4, out)); const over = l.s > ramp.a - 9 && l.s < GAP.b + 9
  if (over) { const c = canal(x, z); return c < BANK + 1 ? land(x, z) : mix(y - .05, land(x, z), smooth(.6, 6, out)) }
  return out <= 0 ? y : mix(y - .06 * smooth(0, .4, out), land(x, z), smooth(1.8, 7.5, out))
}
// how far to each side one can ride before something stops the bike: walls in the streets, hedges and crops outside
export function room(s) { const p = place(s), w = half(s); if (CITY) return w + (p === 'old' ? .7 : p === 'home' ? .9 : -.12); return p === 'bazaar' ? w + 1.5 : p === 'village' ? w + .5 : p === 'home' ? w + 1.2 : p === 'bridge' && s > ramp.a - 7 && s < GAP.b + 5 ? w : w + 3.4 }

// Lahore: metres of the other carriageway beside ours (0 = none), behind a strip of MEDIAN metres
export const MEDIAN = 1.7, TWIN = 9.8, twin = (s) => CITY && ['circular', 'mall', 'gt'].includes(place(s)) ? TWIN : 0
// ---- the fields: plots of 62 x 74 m. kind 0 wheat, 1 mustard, 2 sugar cane, 3 ploughed, 4 fodder, 5 yard
export const PLOT = [62, 74], PLOTS = 64, plots = new Uint8Array(PLOTS * PLOTS)
{ const r = random(11); for (let i = 0; i < plots.length; i++) { const v = r(); plots[i] = v < .28 ? 0 : v < .62 ? 1 : v < .76 ? 2 : v < .86 ? 3 : 4 } }
export const plotIndex = (x, z) => { const m = (v) => ((v % PLOTS) + PLOTS) % PLOTS; return m(Math.floor(z / PLOT[1])) * PLOTS + m(Math.floor(x / PLOT[0])) }
export const plot = (x, z) => plots[plotIndex(x, z)]
export const inset = (x, z) => { const u = ((x / PLOT[0]) % 1 + 1) % 1 * PLOT[0], v = ((z / PLOT[1]) % 1 + 1) % 1 * PLOT[1]; return Math.min(u, PLOT[0] - u, v, PLOT[1] - v) }      // metres to the mud wall between two plots
if (CITY) plots.fill(5); else for (const z of ZONES) for (let s = z.a; s < z.b; s += 8) for (const t of [-22, 22]) { const p = at(s, t); if (['bazaar', 'village', 'home'].includes(z.place)) plots[plotIndex(p.x, p.z)] = z.place === 'home' && t > 0 ? 4 : 5; else if (z.place === 'avenue') { const k = stretch(s); if (k === 'simbal' || k === 'rice') plots[plotIndex(p.x, p.z)] = 4; if (k === 'maize' && t < 0) plots[plotIndex(p.x, p.z)] = 0 } else if (z.place === 'edge') plots[plotIndex(p.x, p.z)] = t < 0 ? 2 : 0; else if (z.place === 'fields' && plots[plotIndex(p.x, p.z)] > 2 && noise(s, t) > .3) plots[plotIndex(p.x, p.z)] = t < 0 ? 1 : 2 }
// Lahore: the crossings with traffic lights. s = the white stop line, the middle of the crossing street is CROSS_MID metres farther on
export const CROSS_MID = 12, CROSS = !CITY ? [] : [['azadi', -22], ['mall', -20], ['court', -22], ['zoo', -22], ['corner', 52], ['gt', -29]].map(([n, d]) => zone(n).a + d)
export const crossing = (s, room = 0) => CROSS.some((c) => s > c - 2 - room && s < c + CROSS_MID + 9 + room)
