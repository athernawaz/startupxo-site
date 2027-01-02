// THE SOUND: everything is made here with Tone.js, no recordings and no voices. The songs come from /music.js
import * as T from '../vendor/tone.js'
export class Sound {
  constructor() { try { this.off = localStorage.getItem('chor-mute') === '1' } catch { this.off = false } this.up = false; this.coins = 0; this.last = -9 }
  async start() {
    Tunes.start()
    if (this.up) { if (T.getContext().state !== 'running') T.getContext().resume?.(); return } this.up = true; T.start()
    const lim = new T.Limiter(-2).connect(T.getDestination()), out = this.out = new T.Gain(this.off ? 0 : 1).connect(lim), room = new T.Reverb({ decay: 1.1, wet: .16 }).connect(out), mus = new T.Gain(.85).connect(room), fx = this.fx = new T.Gain(.9).connect(out)
    this.tum = new T.PluckSynth({ attackNoise: 2.2, dampening: 5200, resonance: .93, volume: -7 }).connect(new T.Filter(900, 'highpass').connect(mus));
    this.bell = new T.PolySynth(T.FMSynth, { harmonicity: 3.01, modulationIndex: 7, envelope: { attack: .001, decay: .16, sustain: 0, release: .08 }, modulationEnvelope: { attack: .001, decay: .1, sustain: 0, release: .05 }, volume: -8 }).connect(fx); this.pop = new T.MembraneSynth({ pitchDecay: .05, octaves: 2, envelope: { attack: .001, decay: .15, sustain: 0, release: .05 }, volume: -14 }).connect(fx)
    this.air = new T.Filter(900, 'bandpass').connect(fx); this.wind = new T.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: .02, decay: .2, sustain: 0 }, volume: -5 }).connect(this.air); this.boom = new T.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: .002, decay: .3, sustain: 0 }, volume: -4 }).connect(fx)
    this.pan = new T.Panner(0).connect(fx); this.horn = new T.PolySynth(T.Synth, { oscillator: { type: 'sawtooth' }, envelope: { attack: .05, decay: .1, sustain: .8, release: .25 }, volume: -19 }).connect(new T.Filter(1500, 'lowpass').connect(this.pan)); this.rum = new T.Noise('brown').start(); this.rumG = new T.Gain(0).connect(this.pan); this.rum.connect(new T.Filter(190, 'lowpass').connect(this.rumG))
    this.pea = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: .01, decay: .05, sustain: .9, release: .05 }, volume: -19 }).connect(fx); this.trill = new T.LFO(29, -130, 130).start(); this.trill.connect(this.pea.detune); this.goatS = new T.Synth({ oscillator: { type: 'sawtooth' }, envelope: { attack: .02, decay: .1, sustain: .6, release: .1 }, volume: -22 }).connect(new T.Filter(1300, 'bandpass').connect(fx)); this.sh = new T.LFO(13, -90, 90).start(); this.sh.connect(this.goatS.detune)
  }
  // the songs are played by /music.js, for all games: a bit faster with the runner, and faster again when the sipahi is close
  music(on) { Tunes.level(on ? 2 : 1); if (!on) Tunes.rate(1) }
  tempo(v, near) { Tunes.rate(1 + Math.max(0, Math.min(.1, (v - 12.5) * .008)) + (near > 0 ? .06 : 0)) }
  rumble(k, x) { if (!this.up) return; this.rumG.gain.rampTo(k * .9, .09); this.pan.pan.rampTo(Math.max(-1, Math.min(1, x)), .1) }
  hold(v) { Tunes.hold(v); if (!this.up) return; if (v) this.rumG.gain.rampTo(0, .05) }
  mute(v) { this.off = v; try { localStorage.setItem('chor-mute', v ? '1' : '0') } catch { } this.out?.gain.rampTo(v ? 0 : 1, .05) }
  whistle(n = 2) { if (!this.up) return; const t = T.now() + .01; for (let i = 0; i < n; i++) this.pea.triggerAttackRelease(i === n - 1 ? 2480 : 2350, i === n - 1 ? .42 : .14, t + i * .2) }
  event(k, a) {
    if (!this.up) return; const t = T.now(); try {
      if (k === 'coin') { this.coins = t - this.last < .5 ? Math.min(7, this.coins + 1) : 0; this.last = t; this.bell.triggerAttackRelease(['D6', 'F#6', 'G6', 'A6', 'C7', 'D7', 'F#7', 'A7'][this.coins], .07, t, .7) } else if (k === 'jump') { this.air.frequency.cancelScheduledValues(t); this.air.frequency.setValueAtTime(500, t); this.air.frequency.exponentialRampToValueAtTime(1700, t + .2); this.wind.triggerAttackRelease(.16, t, .8); this.pop.triggerAttackRelease('D3', .1, t, .6) } else if (k === 'slide') { this.air.frequency.cancelScheduledValues(t); this.air.frequency.setValueAtTime(1500, t); this.air.frequency.exponentialRampToValueAtTime(500, t + .35); this.wind.triggerAttackRelease(.34, t, 1) } else if (k === 'side') this.wind.triggerAttackRelease(.07, t, .35)
      else if (k === 'land') this.pop.triggerAttackRelease(a < -14 ? 'G1' : 'C2', .12, t, .8); else if (k === 'stumble') { this.boom.triggerAttackRelease(.25, t, .9); this.pop.triggerAttackRelease('E2', .2, t, 1); this.whistle(3) } else if (k === 'kick') { this.boom.triggerAttackRelease(.2, t, .6); this.goatS.triggerAttackRelease(430, .5, t + .03) } else if (k === 'gift') ['D5', 'F#5', 'A5', 'D6', 'F#6'].forEach((n, i) => this.bell.triggerAttackRelease(n, .12, t + i * .06, .9)); else if (k === 'horn') { this.horn.triggerAttackRelease(['D4', 'F#4', 'B4'], .28, t); this.horn.triggerAttackRelease(['D4', 'F#4', 'B4'], .6, t + .4) }
      else if (k === 'crash') { this.boom.triggerAttackRelease(.5, t, 1); this.pop.triggerAttackRelease('G1', .4, t, 1); ['A5', 'E5', 'C5'].forEach((n, i) => this.bell.triggerAttackRelease(n, .2, t + .15 + i * .11, .6)) } else if (k === 'caught') { this.whistle(2); ['A4', 'G4', 'Eb4', 'D4'].forEach((n, i) => this.tum.triggerAttack(n, t + .35 + i * .17)) } else if (k === 'task' || k === 'buy') ['A5', 'D6'].forEach((n, i) => this.bell.triggerAttackRelease(n, .2, t + i * .09, .9)); else if (k === 'tap') this.pop.triggerAttackRelease('A3', .05, t, .4)
    } catch { }
  }
}
