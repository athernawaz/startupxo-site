// THE SOUND: all of it is worked out here, no recordings and no voices. Wood on wood, a striker that slides over powder, the net, sparrows, crickets and a fan. The songs come from /music.js
export class Sound {
  constructor() { try { this.off = localStorage.getItem('carrom-mute') === '1' } catch { this.off = false } this.air = '' }
  start() {
    Tunes.start()
    if (this.c) { if (this.c.state !== 'running' && !this.held) this.c.resume?.(); return } const A = window.AudioContext || window.webkitAudioContext; if (!A) return
    const c = this.c = new A(), G = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g }, lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.connect(c.destination); this.out = G(this.off ? 0 : .9, lim)
    const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const loop = (type, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = G(0, this.out); s.buffer = n; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(g); s.start(0, Math.random()); return { f: b.frequency, g: g.gain } }; this.slide = loop('bandpass', 1500, .8); this.hum = loop('lowpass', 210, 1)
    const room = c.createConvolver(), ir = c.createBuffer(2, c.sampleRate * .9, c.sampleRate); for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3.4 * .5 } room.buffer = ir; room.connect(G(.3, this.out)); this.fx = G(.9, this.out); this.fx.connect(room)
    this.chirp = c.currentTime + 1; this.timer = setInterval(() => this.tick(), 60); this.place(this.air)
  }
  hit(t, f, len, v, tone = 1, to = this.fx, pan = 0) { const c = this.c, g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(to) } else g.connect(to); if (tone) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + .012); o.connect(g); o.start(t); o.stop(t + len) } else { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2; s.connect(b).connect(g); s.start(t, Math.random()); s.stop(t + len) } }
  tick() {
    const c = this.c; if (c.state !== 'running') return; 
    if (c.currentTime > this.chirp && this.air) { const t = c.currentTime + .05, p = Math.random() * 1.4 - .7; if (this.air === 'night') { for (let i = 0; i < 3; i++) this.tone(t + i * .055, 4300, 4250, .035, .012, p); this.chirp = t + .45 + Math.random() * .25 } else { const n = 2 + Math.random() * 4 | 0, f = 3000 + Math.random() * 1700; for (let i = 0; i < n; i++) this.tone(t + i * .11, f * (1 + .1 * Math.random()), f * .78, .06, this.air === 'morning' ? .03 : .014, p); this.chirp = t + 1 + Math.random() * (this.air === 'morning' ? 3.5 : 7) } }
  }
  tone(t, a, b, l, v, pan = 0) { const c = this.c, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner?.() || c.createGain(); if (p.pan) p.pan.value = pan; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.linearRampToValueAtTime(0, t + l); o.connect(g).connect(p).connect(this.fx); o.start(t); o.stop(t + l + .01) }
  // the songs are played by /music.js, for all games
  music(k) { Tunes.level(k) }
  place(a) { this.air = a; if (this.c) this.hum.g.setTargetAtTime(a === 'morning' ? .05 : a === 'fan' ? .07 : 0, this.c.currentTime, .6) }
  // v = how fast the pieces slide, all together
  sliding(v) { if (!this.c) return; const t = this.c.currentTime; this.slide.g.setTargetAtTime(Math.min(.16, v * .00022), t, .03); this.slide.f.setTargetAtTime(700 + Math.min(1900, v * 3), t, .05) }
  hold(v) { this.held = v; Tunes.hold(v); if (!this.c) return; v ? this.c.suspend?.() : this.c.resume?.() }
  mute(v) { this.off = v; try { localStorage.setItem('carrom-mute', v ? '1' : '0') } catch { } if (this.c) this.out.gain.setTargetAtTime(v ? 0 : .9, this.c.currentTime, .03) }
  bell(f, t, v = .16, l = .5) { const c = this.c, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + l); g.connect(this.fx); for (const [m, a] of [[1, 1], [2.76, .3]]) { const o = c.createOscillator(), h = c.createGain(); h.gain.value = a; o.frequency.value = f * m; o.connect(h).connect(g); o.start(t); o.stop(t + l) } }
  // k: strike, hit, rail, sink and what happens to people. n = how strong, x = where on the board (-1 .. 1)
  event(k, n = 1, x = 0) {
    const c = this.c; if (!c || c.state !== 'running') return; const t = c.currentTime, p = x * .6, up = (l, v = .15, d = .09) => l.forEach((f, i) => this.bell(f, t + i * d, v)); if (k === 'hit' || k === 'rail') { if ((this.n = this.at === t ? this.n + 1 : 0) > 5) return; this.at = t }
    if (k === 'strike') { this.hit(t, 1500, .03, .2 + .3 * n, 0, this.fx, p); this.hit(t, 620, .05, .25 * n + .1, 1, this.fx, p) } else if (k === 'hit') { const v = .08 + .5 * n, f = 1500 + Math.random() * 500; this.hit(t, f, .035 + .03 * n, v, 1, this.fx, p); this.hit(t, 3400, .018, v * .8, 0, this.fx, p) } else if (k === 'rail') { this.hit(t, 260 + Math.random() * 60, .09, .15 + .5 * n, 1, this.fx, p); this.hit(t, 900, .04, .1 + .25 * n, 0, this.fx, p) } else if (k === 'sink') { this.hit(t, 210, .12, .5, 1, this.fx, p); this.hit(t + .05, 520, .16, .3, 0, this.fx, p); this.hit(t + .11, 900, .04, .2, 1, this.fx, p) }
    else if (k === 'place') this.hit(t, 1100, .03, .12, 1, this.fx, p); else if (k === 'good') up([784, 1175], .11); else if (k === 'two') up([784, 988, 1319], .12); else if (k === 'rani') up([587, 740, 880, 1175, 1480], .17, .1); else if (k === 'cover') up([880, 740], .13, .14); else if (k === 'bad') up([392, 330], .14, .15); else if (k === 'won') up([587, 740, 880, 1175, 880, 1175, 1480], .17, .12); else if (k === 'lost') up([587, 494, 440, 370], .13, .17); else if (k === 'light') { this.hit(t, 1900, .05, .4, 0); this.hit(t + .18, 1900, .04, .3, 0); up([1175, 1480], .1) } else if (k === 'tap') this.bell(660, t, .07, .12)
  }
}
