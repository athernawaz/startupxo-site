// THE ROADS. Every road is a list of straights and bends. From it come the middle line, its height and the shape of the land around it. No drawing here, so the tests can use it.
// x is to the right, y up, and the road starts out towards -z. lat: metres to the right of the middle line
export const HALF = 4, EDGE = 5.3, STEP = 4
// [metres, radius (+ right, - left, 0 straight)]. grade: how steep. river: how far down the valley floor lies
export const ROADS = [
  { id: 'passu', name: 'Passu', ur: 'پسو', about: 'Long open bends below the stone towers.', grade: .062, sun: [-30, 15], floor: 46, wide: 120, points: 4000, seed: 11, cars: 15,
    parts: [[120, 0], [110, 130], [60, 0], [130, -110], [70, 0], [90, 95], [110, -140], [80, 0], [120, 85], [110, -85], [90, 0], [150, 150], [60, 0], [100, -75], [90, 90], [130, 0], [90, -95], [60, 0], [110, 80], [120, -100], [90, 0], [90, 70], [90, -80], [150, 0], [110, 120], [110, -110], [170, 0]] },
  { id: 'attabad', name: 'Attabad Lake', ur: 'عطا آباد', about: 'Cliffs on one side, blue water on the other.', grade: .067, sun: [-26, 13], lake: true, floor: 60, wide: 420, points: 5500, seed: 23, cars: 20,
    parts: [[110, 0], [80, -70], [70, 65], [110, 0], [80, 60], [80, -55], [60, 75], [90, 0], [90, -60], [50, 0], [80, 50], [80, -60], [150, 0], [70, 55], [60, -50], [60, 55], [60, 0], [100, -80], [80, 48], [80, -52], [160, 0], [80, 60], [70, -46], [70, 50], [90, 0], [90, -65], [90, 65], [60, 0], [70, -48], [70, 52], [170, 0]] },
  { id: 'hunza', name: 'Hunza', ur: 'ہنزہ', about: 'Gold trees, stone walls and five hairpins.', grade: .074, sun: [-34, 14], floor: 70, wide: 90, points: 8000, seed: 37, cars: 20,
    parts: [[110, 0], [60, 48], [90, 0], [60, -24], [105, 0], [58, 23], [95, 0], [62, -25], [45, 0], [60, 50], [80, 0], [50, -42], [90, 0], [60, 24], [90, 0], [60, -46], [90, 0], [55, 40], [55, -38], [75, 0], [60, 45], [80, 0], [60, -24], [100, 0], [56, 45], [90, 0], [50, -42], [60, 45], [50, -50], [60, 48], [180, 0]] },
]
export const byId = (id) => ROADS.find((r) => r.id === id) || ROADS[0]
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
// ---- noise that is the same on every machine
const PERM = new Uint8Array(512); { let s = 1234567; const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1);[p[i], p[j]] = [p[j], p[i]] } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255] }
export function noise(x, z) { const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); const a = PERM[i & 255], b = PERM[(i + 1) & 255], J = j & 255, K = (j + 1) & 255; const p = PERM[a + J], q = PERM[b + J], r = PERM[a + K], t = PERM[b + K]; return (p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v) / 127.5 - 1 }
export function fbm(x, z, n) { let a = .5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, z); const t = x * 1.62 + z * 1.18; z = z * 1.62 - x * 1.18 + 7.3; x = t + 3.1; a *= .5 } return s }
export function ridge(x, z, n) { let a = .5, s = 0, w = 1; for (let i = 0; i < n; i++) { let v = 1 - Math.abs(noise(x, z)); v *= v * w; w = Math.min(1, v * 1.6); s += a * v; const t = x * 1.66 + z * 1.14; z = z * 1.66 - x * 1.14 + 5.1; x = t + 9.7; a *= .5 } return s }
export const rnd = (seed) => { let s = (seed * 48271 + 11) % 2147483647; return () => (s = (s * 48271) % 2147483647) / 2147483647 }

export class Road {
  constructor(def) {
    Object.assign(this, def); this.def = def; const raw = []; for (const [m, r] of def.parts) for (let i = 0; i < m; i++) raw.push(r ? 1 / r : 0)
    // bends begin softly: the bend is averaged over 24 m
    const L = this.len = raw.length, k = new Float32Array(L + 1); let run = 0; const W = 12; for (let i = -W; i <= W; i++) run += raw[Math.max(0, i)] ?? 0; for (let i = 0; i <= L; i++) { k[i] = run / (2 * W + 1); run += (raw[Math.min(L - 1, i + W + 1)] ?? 0) - (raw[Math.max(0, i - W)] ?? 0) } this.k = k
    const N = L + 1; this.px = new Float32Array(N); this.py = new Float32Array(N); this.pz = new Float32Array(N); this.ph = new Float32Array(N); let x = 0, y = 0, z = 0, h = 0
    for (let i = 0; i < N; i++) { this.px[i] = x; this.py[i] = y; this.pz[i] = z; this.ph[i] = h; h += k[i]; x += Math.sin(h); z -= Math.cos(h); y -= def.grade * (1 + .35 * noise(i / 210, def.seed)) * (.35 + .65 * ss(0, 70, i)) * (1 - .9 * ss(L - 150, L - 30, i)) }
    // the land follows a much smoother line: where the valley runs, and how high, for every z
    const z0 = this.z0 = 400, z1 = this.z1 = this.pz[N - 1] - 400, n = this.an = Math.ceil((z0 - z1) / 8) + 1, A = new Float32Array(n), H = new Float32Array(n), C = new Float32Array(n); for (let i = 0; i < N; i++) { const j = Math.round((z0 - this.pz[i]) / 8); A[j] += this.px[i]; H[j] += this.py[i]; C[j]++ }
    let f = 0; while (!C[f]) f++; for (let j = 0; j < n; j++) { if (C[j]) { A[j] /= C[j]; H[j] /= C[j] } else if (j < f) { A[j] = 0; H[j] = this.def.grade * .6 * (f - j) * 8 } else { A[j] = A[j - 1]; H[j] = H[j - 1] - .1 } }
    const blur = (a, r, t) => { for (; t--;) { const o = a.slice(); let s = 0; for (let i = -r; i <= r; i++) s += o[Math.min(n - 1, Math.max(0, i))]; for (let i = 0; i < n; i++) { a[i] = s / (2 * r + 1); s += o[Math.min(n - 1, i + r + 1)] - o[Math.max(0, i - r)] } } }; blur(A, 22, 2); blur(H, 10, 2); this.A = A; this.H = H
    this.low = Math.min(...this.py) - 14 // the lake
    const M = this.sn = Math.floor(L / STEP) + 1; this.sx = new Float32Array(M); this.sz = new Float32Array(M); this.sy = new Float32Array(M); this.so = new Float32Array(M)
    for (let i = 0; i < M; i++) { const j = Math.min(L, i * STEP); this.sx[i] = this.px[j]; this.sz[i] = this.pz[j]; this.sy[i] = this.py[j]; this.so[i] = this.py[j] - this.valley(this.px[j], this.pz[j]) }
    this.sheds = def.id === 'attabad' ? [[462, 528], [1002, 1120], [1600, 1735]] : []
  }
  // where the road is at s metres, lat metres to the right
  at(s, lat = 0, o = {}) { const c = Math.min(this.len - .001, Math.max(0, s)), i = Math.floor(c), f = c - i, g = (a) => a[i] + (a[i + 1] - a[i]) * f, h = g(this.ph), over = s - c; o.h = h; o.k = g(this.k); o.x = g(this.px) + Math.cos(h) * lat + Math.sin(h) * over; o.z = g(this.pz) + Math.sin(h) * lat - Math.cos(h) * over; o.y = g(this.py); o.g = (this.py[i + 1] - this.py[i]); return o }
  kAt(s) { return this.k[Math.min(this.len, Math.max(0, Math.round(s)))] }
  axis(z) { const t = Math.min(this.an - 1.001, Math.max(0, (this.z0 - z) / 8)), i = Math.floor(t), f = t - i; return [this.A[i] + (this.A[i + 1] - this.A[i]) * f, this.H[i] + (this.H[i + 1] - this.H[i]) * f] }
  floorAt(z) { return this.lake ? this.low : this.axis(z)[1] - this.floor }
  // the big shape: river on the left, mountain on the right
  valley(x, z) { const [a, h] = this.axis(z), u = x - a, fl = this.lake ? this.low - 9 : h - this.floor - 2, W = this.id === 'hunza' ? 210 : 105
    if (u >= 0) { const t = Math.min(u, 900); return h + (this.id === 'hunza' ? t * .16 + ss(120, 520, t) * 150 : t * .34 + ss(60, 420, t) * 150) + Math.max(0, u - 900) * .2 }
    if (u > -W) { const t = -u / W; return h + (fl - h) * (t * .55 + .45 * ss(0, 1, t)) }
    const v = -u - W - this.wide; return v < 0 ? fl : fl + v * .10 + ss(0, 260, v) * 34 }
  // nearest place on the road: [metres along, metres to the right, height, distance]
  near(x, z, o = []) { let b = 0, bd = 1e18; const { sx, sz, sn } = this; for (let i = 0; i < sn; i++) { const dx = x - sx[i], dz = z - sz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; b = i } } return this.fine(x, z, b * STEP, o) }
  fine(x, z, s, o = []) { const j0 = Math.max(0, s - 5), j1 = Math.min(this.len, s + 5); let b = j0, bd = 1e18; for (let i = j0; i <= j1; i++) { const dx = x - this.px[i], dz = z - this.pz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; b = i } } const h = this.ph[b], dx = x - this.px[b], dz = z - this.pz[b]; o[0] = b; o[1] = dx * Math.cos(h) + dz * Math.sin(h); o[2] = this.py[b] + (dx * Math.sin(h) - dz * Math.cos(h)) * -this.grade * .9; o[3] = Math.sqrt(bd); return o }
  // the height of the land anywhere
  height(x, z, n = this._n ||= []) {
    const { sx, sz, so, sn } = this; let w = 0, t = 0, b = 0, bd = 1e18; for (let i = 0; i < sn; i++) { const dx = x - sx[i], dz = z - sz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; b = i } const q = 1 / (d + 60), e = q * q; w += e; t += e * so[i] }
    this.fine(x, z, b * STEP, n); const d = n[3], lat = n[1], far = Math.exp(-(d * d) / 36000), [ax] = this.axis(z), u = x - ax; let y = this.valley(x, z) + t / w * far
    const a = ss(6, 70, d), A = ss(120, 800, d); y += fbm(x / 46, z / 46, 4) * 9 * a + (ridge(x / 260 + this.seed, z / 260, 4) - .42) * (20 + 110 * A) * ss(20, 260, d) * (u < -60 ? (this.lake ? .25 : .4) * ss(this.wide + 60, this.wide + 420, -u) + .05 : 1)
    y += this.big(x, z, u, d)
    // terraces with fields in Hunza
    if (this.id === 'hunza' && d > 12) { const q = ss(12, 34, d) * (1 - ss(190, 330, d)) * ss(-170, -110, u); if (q > 0) { const T = 3.4, f = y / T, i = Math.floor(f), g = f - i; y += ((i + ss(.72, 1, g)) * T - y) * q * .9 } }
    const shoulder = d < 48 && b * STEP < this.len ? 1 - ss(18, 48, d) : 0
    if (shoulder) { const cut = this.cut(n[0]); if (lat > 0) y = y + shoulder * cut * ss(cut > 9 ? 7.4 : 5.2, 10.5, lat); else y -= (1.5 + 2.2 * (1 + noise(n[0] / 60, 5))) * ss(5.4, 11, -lat) * shoulder }
    const k = ss(lat > 0 && this.sheds.some(([a, b]) => n[0] > a - 9 && n[0] < b + 9) ? 7 : 5.3, 10.5, d); y = n[2] - .32 + (y - n[2] + .32) * k
    // level ground for the chai stop
    const e = this.pad ||= this.at(this.len + 2, 11, {}), q = Math.hypot(x - e.x, z - e.z); return q < 24 && d > 5 ? e.y - .1 + (y - e.y + .1) * ss(11, 24, q) : y }
  cut(s) { return this.id === 'hunza' ? 1.2 + 2.5 * Math.max(0, noise(s / 70, 3)) : 3 + 9 * Math.max(0, noise(s / 90, 3) + .35) + (this.sheds.some(([a, b]) => s > a - 14 && s < b + 14) ? 9 : 0) }
  // the great mountains, kilometres away
  big(x, z, u, d) { if (d < 300) return 0; let y = 0; const E = this.pz[this.len], X = x - this.px[this.len], k = ss(300, 1900, d)
    const sunny = u < 0 ? .32 : 1 // low hills where the sun stands, so its light reaches the road
    y += k * sunny * ridge(x / 1900 + this.seed * 1.7, z / 1900 + 3, 6) * (900 + 900 * ss(900, 3600, d))
    const a = X / 1000, b = (E - z) / 1000 // kilometres right of and beyond the end of the road
    const hill = (cx, cz, r) => Math.max(0, 1 - Math.hypot(a - cx, b - cz) / r)
    if (this.id === 'passu') { const m = hill(.35, 2.1, 1.7), q = ridge(x / 300, z / 380, 6); y += ss(0, .75, m) * (430 + 1900 * q * q + 260 * ridge(x / 130, z / 130, 3)) }
    else if (this.id === 'attabad') { const m = hill(.7, 3.0, 2.3); y += m ** 1.3 * 1700 + ss(0, .6, m) * 500 * ridge(x / 520, z / 520, 5) }
    else { const m = hill(.9, 5.6, 4.2); y += m ** 1.7 * 4300 + ss(0, .5, m) * 620 * ridge(x / 800, z / 800, 6) }
    return y }
}
