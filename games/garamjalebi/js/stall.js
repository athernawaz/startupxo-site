// THE FRESH FOOD STOPS: where they stand and what they do. No three.js
import * as K from './route.js'
// on our own side of the road, away from crossings, check posts and road signs
export const STALLS = K.CITY ? [910, 1790] : [640, 1790]
export const SLOW = 9, REACH = 7, GIVE = 3
// r.fresh: 0 not used, 1 used. Slow down beside it and up to three go on the tray
export class Stalls {
  constructor(tell) { this.tell = tell; this.all = STALLS.map((s) => ({ s, used: 0, told: 0, stay: 0 })) }
  next(s) { return this.all.find((o) => !o.used && o.s + REACH > s) }
  update(dt, R, most) {
    const r = R.r, o = this.next(r.s); if (!o || R.done || r.down) return; const d = o.s - r.s, missing = R.sweets < most
    if (missing && !o.told && d < 105 && d > 25) { o.told = 1; this.tell('ahead') }
    if (!missing || Math.abs(d) > REACH) return
    if (r.v < SLOW && K.half(r.s) + r.t - r.hw < (K.CITY ? 2.6 : 2.2)) { o.stay += dt; if (o.stay > .25) { const n = Math.min(GIVE, most - R.sweets); o.used = 1; R.sweets += n; this.tell('fresh', n) } }
    else if (d < -REACH + 1 && !o.missed) { o.missed = 1; this.tell('missed') }
  }
}
