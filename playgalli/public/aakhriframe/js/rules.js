// THE GAMES: Century, snooker and pool. Who is at the table, what counts, what is a foul. Nothing is drawn here
import { table, ball, copy, still, play, TABLES } from './physics.js'
const { hypot, sqrt, max, min, cos, sin, PI } = Math
export const GAMES = {
  century: { table: 'snooker', name: 'Century', lengths: [50, 100] },
  snooker: { table: 'snooker', name: 'Snooker', lengths: [6, 15] },
  pool: { table: 'pool', name: 'Pool', lengths: [] } }
export const COLOUR = { 1: 'red', 2: 'yellow', 3: 'green', 4: 'brown', 5: 'blue', 6: 'pink', 7: 'black', 8: 'red' }
const solid = (n) => n > 0 && n < 8, stripe = (n) => n > 8
export class Match {
  // players: [{ name, level }], level -1 is a person. length: points in Century, reds in snooker
  constructor(game, players, { length, roll, lean, start = 0, random = Math.random } = {}) {
    this.game = game; this.random = random; this.length = length || GAMES[game].lengths[0]; this.T = table(GAMES[game].table, { roll, lean }); this.players = players.map((p) => ({ ...p, score: 0, best: 0, safe: 0, set: null }))
    this.turn = start; this.run = 0; this.shots = 0; this.over = false; this.hand = true; this.placed = false; this.need = 'red'; this.broke = false; this.rack()
  }
  get me() { return this.players[this.turn] } get cue() { return this.w.balls[0] } get R() { return this.T.R }
  by(id) { return this.w.balls.find((b) => b.id === id) }
  // where a coloured ball belongs
  spot(v) { const { L, W, R } = this.T, d = .164 * W, b = .2065 * L; return v === 2 ? [b, W / 2 - d] : v === 3 ? [b, W / 2 + d] : v === 4 ? [b, W / 2] : v === 5 ? [L / 2, W / 2] : v === 6 ? [.75 * L, W / 2] : v === 7 ? [.909 * L, W / 2] : this.game === 'pool' ? [.75 * L, W / 2] : [.83 * L, W / 2] }
  rack() {
    const { L, W, R } = this.T, B = [], g = R * 2.006, rows = (n, x0, f) => { let i = 0; for (let r = 0; r < n; r++) for (let j = 0; j <= r; j++) f(i++, x0 + r * g * sqrt(3) / 2, W / 2 + (j - r / 2) * g) }
    if (this.game === 'pool') { const o = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 15, 7]; B.push(ball('c', 0, .25 * L, W / 2)); rows(5, .74 * L, (i, x, y) => B.push(ball('n' + o[i], o[i], x, y))) }
    else { B.push(ball('c', 0, .2065 * L - .03, W / 2 - .082 * W)); for (let v = 2; v < 8; v++) B.push(ball('k' + v, v, ...this.spot(v))); if (this.game === 'century') B.push(ball('k8', 8, ...this.spot(8))); else { const n = this.length === 15 ? 5 : 3; rows(n, .75 * L + g * 1.02, (i, x, y) => B.push(ball('r' + i, 1, x, y))) } }
    this.w = { T: this.T, t: 0, balls: B }
  }
  reds() { return this.w.balls.filter((b) => b.v === 1 && !b.out && b.id !== 'n1').length }
  low() { return min(...this.w.balls.filter((b) => b.v > 1 && !b.out).map((b) => b.v)) }
  left(set) { return this.w.balls.filter((b) => !b.out && (set === 'solid' ? solid(b.v) : stripe(b.v))).length }
  // the balls that the white one may touch first
  on() {
    const on = this.w.balls.filter((b) => b.v && !b.out); if (this.game === 'century') return on
    if (this.game === 'snooker') return on.filter((b) => this.need === 'red' ? b.v === 1 : this.need === 'colour' ? b.v > 1 : b.v === this.low())
    if (!this.broke) return on; const s = this.me.set; if (!s) return on.filter((b) => b.v !== 8); const mine = on.filter((b) => s === 'solid' ? solid(b.v) : stripe(b.v)); return mine.length ? mine : on.filter((b) => b.v === 8)
  }
  // may the white ball be put down here?
  free(x, y, but = 'c') { const { L, W, R } = this.T; if (x < R * 1.05 || y < R * 1.05 || x > L - R * 1.05 || y > W - R * 1.05) return false; return !this.w.balls.some((b) => b.id !== but && !b.out && hypot(b.x - x, b.y - y) < 2 * R * 1.01) }
  may(x, y) { const { L, W } = this.T; if (!this.free(x, y)) return false; if (this.game === 'pool') return this.broke || x <= .25 * L + .001; const b = .2065 * L; return x <= b + .0005 && hypot(x - b, y - W / 2) <= .164 * W + .0005 }
  // the nearest place where it may stand
  nearest(x, y) { const { L, W, R } = this.T; if (this.game !== 'pool') { const b = .2065 * L, r = .164 * W; x = min(x, b); const d = hypot(x - b, y - W / 2); if (d > r) { x = b + (x - b) * r / d; y = W / 2 + (y - W / 2) * r / d } } else { x = max(R * 1.06, min(this.broke ? L - R * 1.06 : .25 * L, x)); y = max(R * 1.06, min(W - R * 1.06, y)) } for (let q = 0; q < 1.2; q += .004) for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, X = x + cos(a) * q, Y = y + sin(a) * q; if (this.may(X, Y)) return [X, Y]; if (!q) break } return [x, y] }
  // what a finished shot is worth. Pure: changes nothing
  judge(ev, w) {
    const c = ev.find((e) => e.type === 'click' && (e.a === 'c' || e.b === 'c')), id = c && (c.a === 'c' ? c.b : c.a), hit = id ? this.by(id).v : 0, all = ev.filter((e) => e.type === 'pot'), white = all.some((e) => e.id === 'c'), pots = all.filter((e) => e.id !== 'c'), r = { hit, pots, white, foul: '', lose: 0, win: 0, stay: false }
    if (this.game === 'century') { const wrong = pots.filter((e) => e.v !== hit); r.foul = white ? 'white' : !hit ? 'miss' : wrong.length ? 'wrong' : ''; if (r.foul) r.lose = max(4, ...wrong.map((e) => e.v)); else { r.win = pots.reduce((a, e) => a + e.v, 0); r.stay = r.win > 0 } return r }
    if (this.game === 'snooker') {
      const need = this.need, low = this.low(), ok = need === 'red' ? hit === 1 : need === 'colour' ? hit > 1 : hit === low, target = need === 'red' ? 1 : need === 'colour' ? hit : low, wrong = pots.filter((e) => e.v !== target); r.foul = white ? 'white' : !hit ? 'miss' : !ok ? 'first' : wrong.length ? 'wrong' : ''
      if (r.foul) r.lose = max(4, ok ? 0 : hit, need === 'clear' ? low : ok && need === 'colour' ? hit : 0, ...pots.map((e) => e.v)); else { r.win = pots.reduce((a, e) => a + e.v, 0); r.stay = r.win > 0 } return r
    }
    const mine = this.me.set, ids = this.on(), eight = pots.some((e) => e.v === 8); r.eight = eight; r.foul = white ? 'white' : !hit ? 'miss' : this.broke && !ids.some((b) => b.id === id) ? 'first' : ''; const good = pots.filter((e) => e.v !== 8 && (!mine || (mine === 'solid' ? solid(e.v) : stripe(e.v)))); r.win = r.foul ? 0 : good.length; r.stay = !r.foul && good.length > 0; r.last = mine && ids.length === 1 && ids[0].v === 8; if (eight && this.broke) r.end = r.last && !r.foul ? 'win' : 'lose'; else if (eight) r.stay = !r.foul; return r
  }
  back(id) { const b = this.by(id), { L, R } = this.T, set = (x, y) => { b.out = false; b.x = x; b.y = y; b.vx = b.vy = b.wx = b.wy = b.wz = 0; b.new = true }; for (const v of this.game === 'pool' ? [8] : [b.v, 7, 6, 5, 4, 3, 2]) { const [x, y] = this.spot(v); if (this.free(x, y, id)) return set(x, y) } const [x0, y0] = this.spot(b.v); for (let d = 0; d < L; d += .004) for (const s of [1, -1]) if (this.free(x0 + s * d, y0, id)) return set(x0 + s * d, y0) }
  next() { const n = this.players.length; let i = this.turn; do i = (i + 1) % n; while (this.players[i].safe && i !== this.turn); this.turn = i; this.run = 0 }
  // the balls have stopped (after: the table as it is now): count, put back, change turns. Returns what happened
  settle(ev, after) {
    const r = this.judge(ev), low = this.need === 'clear' ? this.low() : 0, p = this.me, who = this.turn; this.w.balls = after.balls; r.who = who; this.shots++; this.hand = false
    if (this.game === 'century') {
      for (const e of r.pots) this.back(e.id); p.score = max(0, p.score + r.win - r.lose); this.run += r.win; p.best = max(p.best, this.run)
      if (p.score >= this.length) { p.safe = this.players.filter((q) => q.safe).length + 1; r.safe = p.safe; r.stay = false } const left = this.players.filter((q) => !q.safe); if (left.length === 1) { this.over = true; this.loser = this.players.indexOf(left[0]); this.winner = this.players.findIndex((q) => q.safe === 1) }
    } else if (this.game === 'snooker') {
      const o = this.players[1 - who], need = this.need, ended = need === 'clear' && !r.foul && r.pots.some((e) => e.v === 7); for (const e of r.pots) if (e.v > 1 && (need !== 'clear' || r.foul || e.v !== r.hit)) this.back(e.id);
      if (r.foul) o.score += r.lose; else { p.score += r.win; this.run += r.win; p.best = max(p.best, this.run) }
      if (need === 'red' && r.win) this.need = 'colour'; else this.need = this.reds() ? 'red' : 'clear'
      if (ended || low === 7 && r.foul) { if (p.score === o.score) { this.by('k7').out && this.back('k7'); r.again = true; this.turn = this.random() < .5 ? 0 : 1; this.run = 0; this.hand = true; this.white(); return r } this.over = true; this.winner = this.players[0].score > this.players[1].score ? 0 : 1; this.loser = 1 - this.winner }
    } else {
      const was = this.broke; this.broke = true; p.score += r.win; if (r.win && was && !p.set && !r.foul) { const f = r.pots.find((e) => e.v !== 8); p.set = solid(f.v) ? 'solid' : 'stripe'; this.players[1 - who].set = p.set === 'solid' ? 'stripe' : 'solid'; r.set = p.set }
      if (r.end) { this.over = true; this.winner = r.end === 'win' ? who : 1 - who; this.loser = 1 - this.winner } else if (r.eight) this.back('n8'); this.run = r.stay ? this.run + r.win : 0; p.best = max(p.best, this.run)
    }
    if (this.over) return r; if (!r.stay) this.next(); if (r.white || this.game === 'pool' && r.foul) { this.hand = true; this.white() } return r
  }
  white() { const { L, W } = this.T, c = this.cue; c.out = false; c.vx = c.vy = c.wx = c.wy = c.wz = 0; const [x, y] = this.nearest(this.game === 'pool' ? .25 * L : .2065 * L - .03, W / 2 - (this.game === 'pool' ? 0 : .082 * W)); c.x = x; c.y = y }
  // points that can still be made in snooker
  possible() { const r = this.reds(); return this.need === 'clear' ? this.w.balls.filter((b) => b.v > 1 && !b.out).reduce((a, b) => a + b.v, 0) : r * 8 + 27 + (this.need === 'colour' ? 7 : 0) }
}
export { copy, still, play, TABLES }
