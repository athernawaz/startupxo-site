// THE ROADS of the first three rides, without any drawing, so the tests can use them too.
// s: metres along the road. x: metres to the right of the middle line. Pakistan drives on the left, so our half of the road is all of this and the other half lies behind the divider on the right.
// -11 .. -6.2 is the dusty edge where people wait, -6.2 .. 6.2 the road, 6.7 the divider
export const EDGE = -6.2, WALL = 6.25, LEFT = -10.4
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
export const random = (seed) => { let s = (seed * 48271 + 11) % 2147483647; return () => (s = (s * 48271) % 2147483647) / 2147483647 }
const h1 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 }
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h1(i, j), b = h1(i + 1, j), c = h1(i, j + 1), d = h1(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v }

// hole [s, x, half length, half width, depth]; slab [s, x from, x to, length, height, tilt]: rises along its length and then breaks off; sink [from, to, x from, x to, depth];
// breaker: s; gutter [s, x]: open, with a branch stuck in it; water [s, x, half length, half width]; dig [from, to, x from, x to]: fenced off
export const RIDES = [
  { id: 'one', no: 1, name: 'Churail wakes up', ur: 'چڑیل جاگ اٹھی', from: 'New Karachi', to: 'Nagan Chowrangi', about: 'The first run. Wide road, lazy potholes and a bus that hates mornings.', sky: 0, seed: 11, time: 225, full: 12,
    parts: [[150, 0], [90, 190], [90, 0], [100, -150], [120, 0], [80, 120], [70, -120], [150, 0], [90, -170], [140, 0], [90, 140], [180, 0]],
    stops: [{ s: 62, name: 'New Karachi', ur: 'نیو کراچی', n: 4, who: ['master'] }, { s: 430, name: 'Powerhouse', ur: 'پاور ہاؤس', n: 4 }, { s: 830, name: 'UP Mor', ur: 'یوپی موڑ', n: 4 }],
    end: { name: 'Nagan Chowrangi', ur: 'ناگن چورنگی' },
    holes: [[170, 2.4, 1.9, 1.5, .24], [205, -3, 2.2, 1.6, .26], [262, .4, 1.8, 1.6, .28], [300, 3.9, 2.6, 1.7, .26], [520, -1.2, 2.2, 1.7, .3], [552, 3.6, 2, 1.5, .28], [598, -3.6, 2.6, 1.6, .3], [668, 1, 2.2, 1.8, .32], [705, -2.6, 2.2, 1.6, .3], [738, 3.4, 2.2, 1.7, .3], [930, 0, 2.6, 2, .32], [962, -4, 2, 1.5, .3], [1000, 3.2, 2.6, 1.8, .32], [1052, -1.4, 2.4, 1.8, .34], [1096, 2.8, 2.2, 1.7, .34], [1160, -3, 2.4, 1.7, .32]],
    slabs: [], sinks: [], breakers: [360, 780, 1210], gutters: [[640, -4.6], [1130, .6]], water: [[1052, -1.4, 5, 2.8]], digs: [[880, 912, 1.6, 6.2]], cars: 52, knots: [[290, 'truck'], [690, 'vans'], [1190, 'carts']], crawl: [[540, 660, 5]] },
  { id: 'two', no: 2, name: 'Biryani', ur: 'بریانی', from: 'Nagan Chowrangi', to: 'Sohrab Goth', about: 'Khala Zubaida has a pot of biryani. The road has sunk in seven places.', sky: 2, seed: 23, time: 330, full: 22, pot: true,
    parts: [[170, 0], [100, -160], [80, 0], [90, 110], [60, 0], [90, -110], [200, 0], [110, 170], [100, 0], [80, -95], [70, 100], [170, 0], [100, -180], [170, 0]],
    stops: [{ s: 58, name: 'Nagan Chowrangi', ur: 'ناگن چورنگی', n: 8, who: ['khala', 'master'] }, { s: 520, name: 'Shafiq Mor', ur: 'شفیق موڑ', n: 8, who: ['karim'] }, { s: 1010, name: 'Gulshan Mor', ur: 'گلشن موڑ', n: 6, who: ['bilal'] }],
    end: { name: 'Sohrab Goth', ur: 'سہراب گوٹھ' },
    holes: [[150, -2.6, 2.2, 1.6, .28], [186, 2, 2.2, 1.8, .3], [330, -.8, 2.6, 1.8, .34], [372, 3.8, 2.4, 1.6, .32], [436, -3.4, 2.2, 1.7, .32], [610, 1.8, 2.4, 1.8, .34], [765, -2.4, 2.6, 1.8, .36], [800, 2.8, 2.2, 1.7, .34], [905, 0, 2.8, 2.1, .36], [948, -4, 2, 1.5, .32], [1110, 3.2, 2.4, 1.8, .36], [1150, -2, 2.6, 1.9, .36], [1268, 1, 2.6, 2, .38], [1310, -3.8, 2.4, 1.6, .34], [1352, 3.6, 2.6, 1.7, .36]],
    slabs: [[262, -5.9, .2, 7, .42, .05], [650, -.4, 6, 8, .55, -.06], [700, -6, -.6, 7, .45, .05], [1190, -3.4, 3, 9, .62, 0], [1420, 0, 6, 8, .55, -.05]], sinks: [[276, 300, -6.2, 1, .3], [560, 590, -6.2, 6.2, .34], [1060, 1084, -1, 6.2, .32], [1380, 1408, -6.2, 6.2, .36]], breakers: [470, 975], gutters: [[400, 1], [860, 3.4], [1230, -4.4]], water: [[575, 0, 12, 5.6], [1394, -1, 11, 5]], digs: [[718, 752, 1.4, 6.2], [1290, 1330, 1.8, 6.2]], cars: 60, knots: [[330, 'vans'], [890, 'truck'], [1160, 'carts']], crawl: [[380, 490, 5], [800, 870, 5]] },
  { id: 'three', no: 3, name: 'Toofan', ur: 'طوفان', from: 'Sohrab Goth', to: 'Liaquatabad', about: 'Pappu wants your passengers. Fly over, or go below where the crowd is?', sky: 1, seed: 37, time: 400, full: 34, rival: true,
    parts: [[190, 0], [110, 180], [110, 0], [90, -120], [110, 0], [90, 130], [420, 0], [110, -150], [100, 0], [80, 100], [80, -100], [150, 0], [100, 170], [190, 0]],
    stops: [{ s: 60, name: 'Sohrab Goth', ur: 'سہراب گوٹھ', n: 10, who: ['master'] }, { s: 480, name: 'Ayesha Manzil', ur: 'عائشہ منزل', n: 8, who: ['sana'] }, { s: 885, name: 'Karimabad', ur: 'کریم آباد', n: 10, who: ['amma'] }, { s: 1330, name: 'Dak Khana', ur: 'ڈاک خانہ', n: 6, who: ['groom'] }],
    end: { name: 'Liaquatabad', ur: 'لیاقت آباد' }, fly: [690, 1080, 6.2],
    holes: [[165, 2, 2.4, 1.8, .32], [212, -2.8, 2.4, 1.7, .32], [262, 3.6, 2.2, 1.6, .32], [318, -.4, 2.6, 2, .36], [392, -3.8, 2.2, 1.6, .34], [560, 1.6, 2.6, 1.9, .36], [604, -3, 2.4, 1.7, .36], [655, 4, 2.2, 1.6, .4], [662, -2.4, 2.8, 1.9, .42], [752, -4.6, 2.4, 1.7, .36], [790, -2.2, 2.4, 1.6, .36], [832, -5, 2.2, 1.5, .34], [945, -3.4, 2.6, 1.9, .38], [985, -5.2, 2, 1.5, .34], [1030, -2.4, 2.4, 1.6, .36], [1135, 1.4, 2.6, 1.9, .36], [1180, -3.4, 2.4, 1.7, .36], [1255, 2.6, 2.6, 1.9, .38], [1410, -1, 2.8, 2.1, .38], [1452, 3.8, 2.4, 1.7, .36], [1530, -3.4, 2.6, 1.8, .38], [1580, 1.2, 2.6, 2, .38], [1650, -2, 2.6, 1.9, .38]],
    slabs: [[436, -6, .4, 8, .5, .05], [1215, -6, 0, 8, .5, .05], [1490, -.2, 6, 9, .6, -.05]], sinks: [[1278, 1306, -6.2, 6.2, .36], [1600, 1630, -6.2, .5, .34]], breakers: [430, 850, 1690], gutters: [[240, -4.8], [1000, -7], [1380, 3.4]], water: [[1292, 0, 12, 5.6], [945, -3.4, 7, 3]], digs: [[340, 372, 1.6, 6.2], [1555, 1572, 2.6, 6.2]], cars: 62, knots: [[230, 'vans'], [575, 'truck'], [1190, 'carts'], [1430, 'truck'], [1700, 'vans']], crawl: [[600, 680, 5], [1230, 1310, 4.5]] },
]
export class Road {
  constructor(def) {
    Object.assign(this, def); this.def = def; const raw = []; for (const [m, r] of def.parts) for (let i = 0; i < m; i++) raw.push(r ? 1 / r : 0)
    const L = this.len = raw.length, W = 14, k = this.k = new Float32Array(L + 1); let run = 0; for (let i = -W; i <= W; i++) run += raw[Math.max(0, i)]; for (let i = 0; i <= L; i++) { k[i] = run / (2 * W + 1); run += raw[Math.min(L - 1, i + W + 1)] - raw[Math.max(0, i - W)] }
    this.px = new Float32Array(L + 1); this.pz = new Float32Array(L + 1); this.ph = new Float32Array(L + 1); let x = 0, z = 0, h = 0; for (let i = 0; i <= L; i++) { this.px[i] = x; this.pz[i] = z; this.ph[i] = h; h += k[i]; x += Math.sin(h); z -= Math.cos(h) }
    this.goal = L - 62; this.holes = [...def.holes]; const r = random(def.seed * 3 + 5); for (let s = 92; s < L - 84; s += (13 - def.no * 1.2) * (.6 + .9 * r())) { const x = -5.4 + 10.8 * r(), l = .9 + .8 * r(), w = .7 + .55 * r(); if (def.stops.some((q) => Math.abs(q.s - s) < 16) || def.holes.some((q) => Math.abs(q[0] - s) < q[2] + 2.5) || def.slabs.some((q) => s > q[0] - 7 && s < q[0] + q[3] + 9) || def.digs.some((q) => s > q[0] - 12 && s < q[1] + 5) || def.fly && x > -.9 && s > def.fly[0] - 12 && s < def.fly[1] + 12) continue; this.holes.push([s, x, l, w, .15 + .13 * r()]) } this.end = { ...def.end, s: this.goal }
    // what lies in each 10 m, so a wheel asks only for what is near
    const B = this.bins = Array.from({ length: Math.ceil(L / 10) + 2 }, () => []), put = (a, b, o) => { for (let i = Math.max(0, Math.floor(a / 10)); i <= Math.min(B.length - 1, Math.floor(b / 10)); i++) B[i].push(o) }
    for (const [s, x, l, w, d] of this.holes) put(s - l * 1.3, s + l * 1.3, { t: 'hole', s, x, l, w, d: d * 1.2 }); for (const [s, x] of def.gutters) put(s - 1, s + 1, { t: 'hole', s, x, l: .62, w: .62, d: .42, sharp: 1 })
    for (const [s, a, b, l, h, tilt] of def.slabs) put(s, s + l, { t: 'slab', s, a, b, l, h, tilt }); for (const [s0, s1, a, b, d] of def.sinks) put(s0 - 1, s1 + 1, { t: 'sink', s0, s1, a, b, d }); for (const s of def.breakers) put(s - 2, s + 2, { t: 'bump', s })
  }
  at(s, x = 0, o = {}) { const c = Math.min(this.len - .001, Math.max(0, s)), i = Math.floor(c), f = c - i, g = (a) => a[i] + (a[i + 1] - a[i]) * f, h = g(this.ph), over = s - c; o.h = h; o.x = g(this.px) + Math.cos(h) * x + Math.sin(h) * over; o.z = g(this.pz) + Math.sin(h) * x - Math.cos(h) * over; return o }
  kAt(s) { return this.k[Math.min(this.len, Math.max(0, Math.round(s)))] }
  // the flyover: how high its deck is. It carries the right part of the road, x > .2
  deck(s) { if (!this.fly) return 0; const [a, b, h] = this.fly; return h * ss(a, a + 110, s) * ss(b, b - 110, s) }
  split(s) { return this.deck(s) > .25 }
  // the height of the ground a wheel or a foot stands on
  ground(s, x, up = x > .2) {
    let y = 0; if (up && this.fly) { const d = this.deck(s); if (d > .25) return d + .02 * noise(s * .5, x) ; y += d }
    y += .05 * (noise(s * .23, x * .3) - .5) + .025 * (noise(s * .9, x * .8 + 40) - .5)
    if (x < EDGE) { const k = ss(EDGE, EDGE - .5, x); y -= .1 * k; y += .1 * k * (noise(s * .55, x * .7 + 9) - .5) }
    const b = this.bins[Math.max(0, Math.min(this.bins.length - 1, Math.floor(s / 10)))]
    for (const o of b) {
      if (o.t === 'hole') { const a = (s - o.s) / o.l, c = (x - o.x) / o.w, d = Math.sqrt(a * a + c * c) * (o.sharp ? 1 : .82 + .36 * noise(s * 1.1 + o.s, x * 1.1)); if (d < 1) y -= o.d * ss(1, o.sharp ? .8 : .62, d) }
      else if (o.t === 'slab') { if (s >= o.s && s <= o.s + o.l && x > o.a && x < o.b) y += o.h * (s - o.s) / o.l + o.tilt * (x - (o.a + o.b) / 2) * ss(0, 2, s - o.s) }
      else if (o.t === 'sink') { const q = ss(o.s0 - .7, o.s0 + .7, s) * ss(o.s1 + .7, o.s1 - .7, s) * ss(o.a - .4, o.a + .4, x) * ss(o.b + .4, o.b - .4, x); y -= o.d * q * (.7 + .6 * noise(s * .3, x * .35)) }
      else if (Math.abs(s - o.s) < 1.1) y += .17 * Math.cos((s - o.s) / 1.1 * 1.5708) ** 2 * ss(WALL, WALL - .3, x)
    }
    return y
  }
  // 0 whole road, 1 bare earth: for the picture, and for the dust behind the wheels
  broken(s, x) { let q = x < EDGE ? ss(EDGE + .5 * noise(s * .7, 3) , EDGE - .6, x) : 0; if (x > .2 && this.split(s)) return 0
    const b = this.bins[Math.max(0, Math.min(this.bins.length - 1, Math.floor(s / 10)))]; for (const o of b) { if (o.t === 'hole') { const d = Math.hypot((s - o.s) / o.l, (x - o.x) / o.w) * (.82 + .36 * noise(s * 1.1 + o.s, x * 1.1)); q = Math.max(q, o.sharp ? ss(1.5, .7, d) : ss(1.18, .8, d)) } else if (o.t === 'sink') q = Math.max(q, .75 * ss(o.s0 - 1, o.s0 + 1, s) * ss(o.s1 + 1, o.s1 - 1, s) * ss(o.a - .5, o.a + .5, x) * ss(o.b + .5, o.b - .5, x) * ss(.3, .6, noise(s * .6, x * .6))) }
    for (const [s0, s1, a, c] of this.digs) q = Math.max(q, ss(s0 - 2, s0 + 1, s) * ss(s1 + 2, s1 - 1, s) * ss(a - .6, a + .5, x) * ss(c + 1, c, x)); return q }
  wet(s, x) { let q = 0; for (const [a, b, l, w] of this.water) q = Math.max(q, 1 - Math.hypot((s - a) / l, (x - b) / w)); return q }
}
