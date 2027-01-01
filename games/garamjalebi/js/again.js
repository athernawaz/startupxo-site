// REASONS TO RIDE AGAIN: points, the best ride as a ghost, today's order, and a challenge for a friend. No three.js, so tests/again.mjs can read it.
import * as K from './route.js'
import { TRACK } from './track.js'
const { clamp } = K, int = (v, a, b) => /^\d{1,4}$/.test(v) && +v >= a && +v <= b ? +v : null

// food left x heat left. Cold food still counts a little, a fine costs 50
export const points = (R) => Math.max(0, R.sweets * Math.max(10, Math.round(R.warm * 100)) - 50 * (R.police?.fines || 0))

// where a ride was, five times a second: metre, side, height over the road
const HZ = 5
export class Tape {
  constructor(d = []) { this.d = d }
  add(time, r) { const i = Math.floor(time * HZ); while (this.d.length / 3 <= i) this.d.push(Math.round(r.s * 10), Math.round(r.t * 20), Math.round(clamp(r.y - K.axisY(r.s), -2, 6) * 20)) }
  get time() { return (this.d.length / 3 - 1) / HZ }
  at(time) { const n = this.d.length / 3, u = clamp(time * HZ, 0, n - 1), i = Math.min(Math.floor(u), n - 2), f = u - i, q = (j) => K.mix(this.d[i * 3 + j], this.d[i * 3 + 3 + j], f); return { s: q(0) / 10, t: q(1) / 20, y: q(2) / 20 } }
  // when it came to this metre for the first time. i only grows during a ride, start() begins again
  start() { this.i = 0; return this }
  when(s) { const n = this.d.length / 3; s *= 10; while (this.i < n - 1 && this.d[this.i * 3] < s) this.i++; if (!this.i) return 0; const a = this.d[this.i * 3 - 3], b = this.d[this.i * 3]; return (this.i - 1 + (b > a ? clamp((s - a) / (b - a), 0, 1) : 1)) / HZ }
}
const KEY = (trip) => `garam-jalebi-best-${TRACK}-${trip}`
export function best(trip) { try { const q = JSON.parse(localStorage.getItem(KEY(trip))); return q && q.points > 0 && Number.isInteger(q.ride) && q.ride >= 0 && q.ride < 9 && Array.isArray(q.d) && q.d.length > 30 && q.d.length % 3 === 0 && q.d.every(Number.isFinite) ? { ...q, tape: new Tape(q.d) } : null } catch { return null } }
export function keepBest(trip, q) { try { localStorage.setItem(KEY(trip), JSON.stringify(q)) } catch { } }

// TODAY'S ORDER: the same for everybody on the same date. Every goal can be reached with every vehicle, see tests/again.mjs
const WHO = ['Nani and her guests', 'The cricket team', 'The wedding band', 'The school teachers', 'The kite flyers', 'The tailor and his helpers', 'The new neighbours', 'The bus drivers', 'The night watchman', 'The cousins from Denmark', 'The book club']
export const dayOf = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)
export function order(day) {
  const r = K.random(day * 7919 + 13); r(); r(); const ride = day * 4 % 9, trip = [0, 0, 1, 1, 2][Math.floor(r() * 5)], n = [10, 9, 8][trip], kind = trip === 2 ? 0 : Math.floor(r() * 3)
  return { kind: 'today', day, who: WHO[day % WHO.length], ride, trip, ...[{ goal: `Bring at least ${n} of 12`, test: (R) => R.sweets >= n }, K.CITY ? { goal: 'Fall no more than once', test: (R) => R.falls < 2 } : { goal: 'Do not fall once', test: (R) => !R.falls }, { goal: 'Bring it while it is still hot', test: (R) => R.sweets > 0 && R.warm > .38 }][kind] }
}
// a stamp for each day it was done. A missed day takes nothing away
export function stamp(save, day) { const o = save.orders ||= { last: 0, n: 0 }; if (o.last === day) return false; o.last = day; o.n++; return true }
export const stamps = (save) => { const n = save.orders?.n || 0; return n ? (n - 1) % 7 + 1 : 0 }

// A CHALLENGE is only numbers in a link: trip, vehicle, points, food left, seconds
const HOME = 'https://startupxo.dk/games/garamjalebi/'
export function link(q, at = globalThis.location) { const own = at && /(^|\.)startupxo(\.dk|-site\.pages\.dev)$|^(localhost|127\.0\.0\.1)$/.test(at.hostname); return `${own ? at.origin + at.pathname : HOME}?track=${TRACK}&vs=${[q.trip, q.ride, q.points, q.sweets, Math.max(1, Math.min(999, q.sec))].join('-')}` }
export function challenge(text) { const a = (text || '').split('-'); if (a.length !== 5) return null; const [trip, ride, pts, sweets, sec] = [int(a[0], 0, 2), int(a[1], 0, 8), int(a[2], 1, 1200), int(a[3], 1, 12), int(a[4], 1, 999)]; return [trip, ride, pts, sweets, sec].includes(null) ? null : { kind: 'dare', trip, ride, points: pts, sweets, sec } }
