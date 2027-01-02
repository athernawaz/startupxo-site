// THE SOUND: all of it is made here, no files. The engine is a small four-stroke: one thump for two turns of the crank
export class Sound {
  constructor() { this.vol = 1; this.off = localStorage.getItem('jalebi-mute') === '1'; this.ctx = null; this.bike = [1, 1]; this.voice = '' }
  start() {
    Tunes.start()
    if (this.ctx) { this.ctx.resume(); return } const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), sr = C.sampleRate
    this.out = C.createGain(); this.out.gain.value = this.off ? 0 : .8 * this.vol; const lim = C.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; this.out.connect(lim).connect(C.destination)
    const n = this.noise = C.createBuffer(1, sr * 2, sr), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    // 8 thumps in one second, each a bit different; played faster it is the engine
    const e = C.createBuffer(1, sr, sr), q = e.getChannelData(0); for (let k = 0; k < 8; k++) { const o = k * sr / 8 | 0, A = .85 + .3 * Math.random(); for (let i = 0; i < sr / 2; i++) { const t = i / sr, j = (o + i) % sr; q[j] += A * (Math.sin(6.283 * 31 * t) * Math.exp(-t * 26) + .55 * Math.sin(6.283 * 74 * t + .5) * Math.exp(-t * 38) + .28 * Math.sin(6.283 * 163 * t) * Math.exp(-t * 60) + (Math.random() - .5) * .5 * Math.exp(-t * 70)) * Math.min(1, t * 900) } }
    this.eng = C.createBufferSource(); this.eng.buffer = e; this.eng.loop = true; this.engF = C.createBiquadFilter(); this.engF.type = 'lowpass'; this.engF.frequency.value = 700; this.engG = C.createGain(); this.engG.gain.value = 0; this.eng.connect(this.engF).connect(this.engG).connect(this.out); this.eng.start()
    const loop = (type, f, Q) => { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = n; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = Q; g.gain.value = 0; s.connect(b).connect(g).connect(this.out); s.start(0, Math.random()); return [b, g] }
    ;[this.windF, this.wind] = loop('bandpass', 500, .5);[this.gritF, this.grit] = loop('bandpass', 1400, .7);[, this.pass] = loop('lowpass', 260, 1);[, this.fry] = loop('highpass', 4200, .4)
    this.hornG = C.createGain(); this.hornG.gain.value = 0; const hf = C.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 1500; hf.Q.value = .8; for (const f of [392, 494]) { const o = C.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(hf); o.start() } hf.connect(this.hornG).connect(this.out); this.rev = 900; this.beat = 0
  }
  mute(v) { this.off = v; try { localStorage.setItem('jalebi-mute', v ? '1' : '0') } catch { } if (this.out) this.out.gain.setTargetAtTime(v ? 0 : .8 * this.vol, this.ctx.currentTime, .03) }
  volume(v) { this.vol = v; Tunes.volume(v); if (this.out) this.out.gain.setTargetAtTime(this.off ? 0 : .8 * v, this.ctx.currentTime, .03) }
  hit(f, len, vol, type = 'lowpass', to = f * .3) { if (!this.ctx) return; const C = this.ctx, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime; s.buffer = this.noise; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + len) }
  tone(f, to, len, vol, type = 'sine', wait = 0) { if (!this.ctx) return; const C = this.ctx, o = C.createOscillator(), g = C.createGain(), t = C.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + .02) }
  // the village: a dhol and whistles, a small tune, or a sinking horn and grumbling
  crowd(m) {
    if (!this.ctx) return
    if (m === 2) { for (let b = 0; b < 4; b++) for (const [at, low] of [[0, 1], [.17, 0], [.26, 0], [.43, 1], [.52, 0], [.69, 1], [.78, 0], [.87, 0]]) { const w = b * .96 + at; low ? this.tone(118, 58, .2, .55, 'sine', w) : this.tone(330, 250, .07, .22, 'triangle', w) } for (const w of [.5, 1.6, 2.7]) { this.tone(1500, 2500, .16, .05, 'sine', w); this.tone(2500, 1700, .26, .05, 'sine', w + .17) } }
    if (m > 0) [392, 494, 587, 784, 587, 784].forEach((f, i) => this.tone(f, f * .995, .5, .16, 'triangle', i * .13))
    else { [311, 294, 277, 233].forEach((f, i) => this.tone(f, f * (i === 3 ? .82 : .97), i === 3 ? 1.1 : .32, .13, 'sawtooth', i * .34)); for (let i = 0; i < 16; i++) this.tone(120 + Math.random() * 70, 90 + Math.random() * 40, .16 + Math.random() * .14, .07, 'sawtooth', .3 + i * .19 + Math.random() * .1) }
  }
  event(k, a) {
    if (k === 'jolt') { this.hit(500, .16, .5 * Math.min(1, a + .3)); this.tone(120, 50, .14, .4) } else if (k === 'land') { this.hit(420, .25, .7); this.tone(95, 38, .22, .7) } else if (k === 'crash') { this.hit(2600, .5, .8); this.tone(140, 40, .3, .8); for (let i = 0; i < 6; i++) this.tone(900 + 1700 * Math.random(), 700, .22, .1, 'triangle', .05 + i * .09); this.hit(1800, 1, .3, 'bandpass', 700) } else if (k === 'splash') { this.hit(1800, .9, .9, 'lowpass', 300); this.tone(180, 60, .4, .4) } else if (k === 'scrape') this.hit(2400, .4, .4, 'bandpass', 900)
    else if (k === 'red') for (let i = 0; i < 2; i++) { this.tone(2350, 2300, .34, .2, 'square', i * .42); this.tone(2480, 2430, .34, .12, 'sine', i * .42) } else if (k === 'fine') { this.hit(3200, .12, .25, 'bandpass', 2400); this.tone(330, 247, .4, .16, 'triangle', .1) } else if (k === 'cluck') for (let i = 0; i < 5; i++) this.tone(900 + 300 * Math.random(), 500, .07, .16, 'sawtooth', i * .1); else if (k === 'close') this.hit(900, .35, .3, 'bandpass', 300); else if (k === 'lose') this.tone(520, 300, .18, .12, 'triangle', .06);
    else if (k === 'fresh') [523, 659, 784].forEach((f, i) => this.tone(f, f, .22, .2, 'triangle', i * .09)); else if (k === 'goat') { for (let i = 0; i < 7; i++) this.tone(430 + 40 * (i % 2), 400, .07, .1, 'sawtooth', i * .055) } else if (k === 'moo') this.tone(150, 95, 1.1, .22, 'sawtooth') 
  }
  // the first page: a small drum when a journey is chosen, and the voice of each vehicle
  pick() { this.start(); this.tone(150, 70, .16, .4); this.tone(330, 250, .07, .2, 'triangle', .12) }
  hello() { this.start(); if (this.voice === 'horse' || this.voice === 'donkey') this.call(this.voice); else if (this.voice === 'electric') [660, 880].forEach((f, i) => this.tone(f, f, .25, .1, 'sine', i * .12)); else for (const d of [0, .2]) for (const f of [392, 494]) this.tone(f, f, .12, .09, 'square', d) }
  // going back: the tune that many cars and rickshaws here play, the start of Fuer Elise by Beethoven (1810). Animals need none
  tune(dt) { if ((this.next = (this.next || 0) - dt) > 0) return; const T = [76, 75, 76, 75, 76, 71, 74, 72, 69, 0, 60, 64, 69, 71, 0, 64, 68, 71, 72, 0, 64], n = T[this.note_ = ((this.note_ ?? -1) + 1) % T.length]; this.next = .17; if (n) { const f = 440 * 2 ** ((n - 57) / 12); this.tone(f, f, .22, .07, 'square') } }
  // one hoof on the road
  hoof(n, who) { if (!this.ctx) return; const big = who === 'horse', f = (big ? 760 : 980) * [1, .86, 1.07, .92][n]; this.tone(f, f * .55, .055, big ? .2 : .13, 'triangle'); this.hit(big ? 1500 : 2100, .05, .16, 'bandpass', 900); if (big && n % 2 === 0) for (const q of [4200, 5650]) this.tone(q + 90 * n, q, .2, .018, 'sine', .02) }
  // the horn of whoever has no horn: a bray, or the bells of the tanga
  call(who) { if (!this.ctx) return; if (who === 'donkey') for (let i = 0; i < 3; i++) { this.tone(430, 720, .3, .16, 'sawtooth', i * .62); this.tone(300, 190, .3, .16, 'sawtooth', i * .62 + .3) } else for (let i = 0; i < 5; i++) for (const q of [2100, 3180, 4720]) this.tone(q, q * .995, .32, .05, 'sine', i * .11) }
  update(dt, r, k, o) {
    if (!this.ctx) return; const own = this.voice === 'horse' || this.voice === 'donkey', el = this.voice === 'electric'; if (own && k.horn && !o.quiet && !(this.told > 0)) { this.call(this.voice); this.told = this.voice === 'donkey' ? 2 : .7 } this.told = (this.told || 0) - dt
    if (!this.whine) { this.whine = this.ctx.createOscillator(); this.whine.type = 'triangle'; this.whineG = this.ctx.createGain(); this.whineG.gain.value = 0; this.whine.connect(this.whineG).connect(this.out); this.whine.start() } this.whine.frequency.setTargetAtTime(90 + Math.abs(r.v) * 26, this.ctx.currentTime, .05); this.whineG.gain.setTargetAtTime(el && !o.quiet && !r.down ? .012 + .03 * Math.min(1, Math.abs(r.v) / 20) + (k.gas ? .02 : 0) : 0, this.ctx.currentTime, .08)
    const t = this.ctx.currentTime, set = (p, v, c = .06) => p.setTargetAtTime(v, t, c), v = Math.abs(r.v); if (r.v < -.2 && !o.quiet && o.tune) this.tune(dt); else this.note_ = undefined
    // four gears
    const g = v < 6 ? 0 : v < 12 ? 1 : v < 18.5 ? 2 : 3, ratio = [640, 390, 275, 215][g], want = o.quiet ? 0 : Math.max(k.gas ? 1700 : 1150, v * ratio * .94) + (r.air ? 1500 : 0); this.rev += (want - this.rev) * (1 - Math.exp(-dt * 9)); const f = this.rev / 120
    set(this.eng.playbackRate, Math.max(.4, f / 8 * this.bike[0])); set(this.engF.frequency, (420 + this.rev * .16 + (k.gas ? 700 : 0)) * this.bike[1]); set(this.engG.gain, o.quiet || own || el ? 0 : r.down ? .1 : k.gas ? .62 : .36); set(this.wind.gain, o.quiet ? 0 : .2 * Math.min(1, (v / 25) ** 2)); set(this.windF.frequency, 300 + v * 28); set(this.grit.gain, o.off && !r.air ? .22 * Math.min(1, v / 14) : .025 * Math.min(1, v / 14)); set(this.hornG.gain, k.horn && !o.quiet && !own ? .2 : 0, .012); set(this.pass.gain, o.near * .5, .1); set(this.fry.gain, o.fry * .06, .2)
    // Lahore: somebody is always on the horn
    if (o.city && !o.quiet && (this.beep = (this.beep ?? 1) - dt) < 0) { this.beep = .5 + Math.random() * 2.4; const q = [420, 520, 640, 310][Math.random() * 4 | 0], w = .012 + .03 * Math.random(); for (let i = 0; i < 1 + Math.random() * 3; i++) { this.tone(q, q * .99, .13, w, 'square', i * .19); this.tone(q * 1.26, q * 1.25, .13, w * .7, 'square', i * .19) } }
    this.beat -= dt; if (this.beat < 0 && !o.quiet) { this.beat = .5 + Math.random() * 2.2; if (o.birds) { const q = 2600 + Math.random() * 1900; for (let i = 0; i < 1 + Math.random() * 4; i++) this.tone(q, q * (.75 + Math.random() * .5), .07, .022, 'sine', i * .11) } }
  }
  hold(on) { Tunes.hold(on); if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume() }
}
