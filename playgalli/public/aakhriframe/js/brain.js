// THE OTHERS AT THE TABLE. They look for shots as a person does (which ball, which pocket, is the way free), play the best few through the same rules in their head, and then their hand shakes a little
import { play, MAX } from './physics.js'
const { hypot, atan2, max, min, sqrt, PI, abs, cos, sin } = Math
// shake: degrees. pace: part of the speed. look: how many shots they think through. miss: how often they do not see the best one
export const LEVEL = [{ shake: 1.15, pace: .13, look: 5, miss: .45 }, { shake: .5, pace: .07, look: 9, miss: .2 }, { shake: .17, pace: .03, look: 16, miss: 0 }]
const clear = (w, ax, ay, bx, by, skip, room) => { const dx = bx - ax, dy = by - ay, l = hypot(dx, dy); if (l < 1e-6) return true; return !w.balls.some((b) => { if (b.out || skip.includes(b.id)) return false; const t = ((b.x - ax) * dx + (b.y - ay) * dy) / l; if (t < 0 || t > l) return false; return abs((b.x - ax) * dy - (b.y - ay) * dx) / l < room }) }
export function ideas(m) {
  const { w, T } = m, c = w.balls[0], R = T.R, out = []
  for (const t of m.on()) for (const p of T.pockets) {
    const aim = p.side ? [p.x, p.y] : [p.x < 0 ? R * .5 : T.L - R * .5, p.y < 0 ? R * .5 : T.W - R * .5], px = aim[0] - t.x, py = aim[1] - t.y, pd = hypot(px, py); if (pd < 1e-3) continue; if (p.side && abs(py) / pd < .62) continue
    const gx = t.x - px / pd * 2 * R, gy = t.y - py / pd * 2 * R, cx = gx - c.x, cy = gy - c.y, cd = hypot(cx, cy), k = cd < 1e-4 ? 1 : (cx * px + cy * py) / cd / pd; if (k < .22) continue
    if (gx < R * .9 || gy < R * .9 || gx > T.L - R * .9 || gy > T.W - R * .9 || !clear(w, t.x, t.y, aim[0], aim[1], ['c', t.id], 2 * R * .97) || !clear(w, c.x, c.y, gx, gy, ['c', t.id], 2 * R * .985)) continue
    const worth = m.game === 'century' ? 1 + t.v * .07 : m.game === 'snooker' ? 1 + t.v * .06 : 1; out.push({ id: t.id, angle: atan2(cy, cx), need: sqrt(2 * T.roll * 9.81 * (cd + pd / (k * k))) * 1.28 + .25, ease: worth * k / (.35 + pd) / (.5 + cd), cd, pd, k })
  }
  return out.sort((a, b) => b.ease - a.ease)
}
function value(m, s) {
  const q = play(m.w, s), r = m.judge(q.ev); if (r.end) return r.end === 'win' ? 999 : -999; let v = r.foul ? -60 - r.lose * 8 : 0; const c = q.w.balls[0], R = m.R
  if (r.win) { v += 100 + r.win * (m.game === 'pool' ? 12 : 5); const near = q.w.balls.filter((b) => b.v && !b.out && (m.game !== 'snooker' || (m.need === 'red' ? b.v > 3 : b.v === 1 || !m.reds()))).map((b) => hypot(b.x - c.x, b.y - c.y)); if (near.length) v += 12 - 10 * abs(min(...near) - .45); v -= 6 * (c.x < 2 * R || c.y < 2 * R || c.x > m.T.L - 2 * R || c.y > m.T.W - 2 * R) }
  else if (!r.foul) { const near = m.w.balls.filter((b) => b.v && !b.out).map((b) => { const e = q.w.balls.find((x) => x.id === b.id); return hypot(e.x - c.x, e.y - c.y) }); v += min(20, 8 * min(...near)) } // a quiet shot: leave the white far away
  return v
}
// gives the shot they want and the shot their hand makes
export async function think(m, level, { breathe = () => 0, random = Math.random } = {}) {
  const L = LEVEL[level], c = m.cue, R = m.R, g = () => (random() + random() + random() + random() - 2) / 1.15; let best = null, n = 0
  const test = async (s) => { if (++n % 5 === 0) await breathe(); s.v = value(m, s); if (!best || s.v > best.v) best = s; return s.v }
  if (m.hand) { const T = m.T; if (m.game === 'pool' && m.broke) { let top = null; for (let i = 0; i < 40; i++) { const x = R * 2 + random() * (T.L - 4 * R), y = R * 2 + random() * (T.W - 4 * R); if (!m.may(x, y)) continue; c.x = x; c.y = y; const e = ideas(m)[0]; if (e && (!top || e.ease > top.ease)) top = { ...e, x, y } } const [x, y] = top ? [top.x, top.y] : m.nearest(T.L / 4, T.W / 2); c.x = x; c.y = y } }
  if (m.game === 'pool' && !m.broke) { const a = atan2(m.by('n1').y - c.y, m.by('n1').x - c.x); best = { angle: a + g() * .01, speed: MAX * .92, tip: { x: 0, y: .05 }, v: 1 } }
  else {
    const list = ideas(m); if (L.miss && list.length > 1 && random() < L.miss) list.splice(0, 1 + (random() < .4 && list.length > 2))
    for (const s of list.slice(0, L.look)) { let ok = false; for (const k of [1, 1.35, 1.9]) for (const d of [0, .0022, -.0022]) { if (d && ok) continue; const v = await test({ angle: s.angle + d, speed: min(MAX * .9, max(.7, s.need * k)), tip: { x: 0, y: 0 }, id: s.id }); if (v > 90) ok = true } if (ok && level > 1) for (const y of [-.35, .3]) await test({ ...best, tip: { x: 0, y } }) }
    if (!best || best.v < 60) for (const t of m.on().map((b) => [hypot(b.x - c.x, b.y - c.y), b]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((q) => q[1])) { const d = hypot(t.x - c.x, t.y - c.y), a = atan2(t.y - c.y, t.x - c.x), wide = Math.asin(min(1, 2 * R / d)); for (const f of [0, .55, -.55, .88, -.88]) for (const sp of [1.1, 2.2]) await test({ angle: a + f * wide, speed: sp, tip: { x: 0, y: 0 }, id: t.id }) }
    if (!best || best.v < -20) for (let i = 0; i < 72; i++) for (const sp of [2.6]) await test({ angle: i / 72 * 2 * PI, speed: sp, tip: { x: 0, y: 0 } })   // no way straight: over the cushions
  }
  return { want: best, angle: best.angle + g() * L.shake * PI / 180, speed: max(.35, min(MAX, best.speed * (1 + g() * L.pace))), tip: best.tip }
}
void cos; void sin
