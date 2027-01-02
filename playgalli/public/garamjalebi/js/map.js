// THE SMALL MAP: the real bends of the road with north at the top, as on any map. Used while riding (small) and on the start and break screens (with names)
import * as K from './route.js'
import { PINDS } from './stops.js'
import { STALLS } from './stall.js'
const c = Math.cos(K.NORTH), n = Math.sin(K.NORTH), turn = (p) => [p.x * c - p.z * n, p.x * n + p.z * c] // east, south
const road = []; for (let s = K.START; s <= K.FINISH; s += 12) road.push(turn(K.at(s))); road.push(turn(K.at(K.FINISH)))
const X = road.map((q) => q[0]), Y = road.map((q) => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y)
// names = with the names of the villages. Returns the picture and at(s), which moves the rider
export function map(names) {
  const [W, H, L, R, T] = names ? [232, 150, 38, 62, 16] : [96, 96, 10, 12, 12], k = Math.min((W - L - R) / (x1 - x0), (H - 2 * T) / (y1 - y0)), dx = L + (W - L - R - (x1 - x0) * k) / 2, dy = T + (H - 2 * T - (y1 - y0) * k) / 2
  const P = (p) => { const q = turn(p); return [dx + (q[0] - x0) * k, dy + (q[1] - y0) * k] }, line = (a) => 'M' + a.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L'), d = line(road.map((q) => [dx + (q[0] - x0) * k, dy + (q[1] - y0) * k]))
  // the canal is drawn a little farther from the road than it is, or the two lines would lie on each other
  const a = K.zone('canal').a, e = K.zone('canalend').b, far = 7 / k, water = []; if (K.CITY) { const p = K.at(a, far), q = K.at(e, far); water.push(P({ x: p.x - Math.sin(p.h) * 330, z: p.z + Math.cos(p.h) * 330 })); for (let s = a; s <= e; s += 12) water.push(P(K.at(s, far))); water.push(P({ x: q.x + Math.sin(q.h) * 240, z: q.z - Math.cos(q.h) * 240 })) } else { for (let s = a; s <= e; s += 12) water.push(P(K.at(s, far * (1 - K.smooth(e - 60, e + 60, s))))); for (let s = e; s < K.GAP.b; s += 6) water.push(P(K.at(s, -4))); { const q = K.at(K.GAP.b, -4), h = q.h - 1.7; water.push(P({ x: q.x + Math.sin(h) * 110, z: q.z - Math.cos(h) * 110 })) } }
  const rs = K.zone('rail').a + 2, rail = [P(K.at(rs, -110)), P(K.at(rs, 90))], NAMES = PINDS.filter((q) => !q.quiet), spots = NAMES.map((q, i) => ({ ...q, p: P(K.at(i === NAMES.length - 1 ? K.FINISH : Math.max(q.s, K.START))) }))
  const house = ([x, y]) => `<path class="home" d="M${x - 7} ${y + .5}l7-7 7 7h-2v6h-10v-6z"/>`
  // where each name stands beside its dot: [x, y, anchor]
  const AT = K.CITY ? [[9, -1, 'start'], [-4, -8, 'start'], [-8, 5, 'end'], [-8, 6, 'end'], [-8, 9, 'end'], [9, 8, 'start'], [9, 7, 'start'], [12, -11, 'end']] : [[-9, 4, 'end'], [-9, 5, 'end'], [-9, 4, 'end'], [-6, -8, 'end'], [2, -9, 'start'], [10, 0, 'start'], [11, 3, 'start']], text = names ? spots.map((q, i) => `<text x="${q.p[0] + AT[i][0]}" y="${q.p[1] + AT[i][1]}" text-anchor="${AT[i][2]}">${q.en}</text>`).join('') : ''
  const el = document.createElement('div'); el.className = 'map'; el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the road from ${PINDS[0].en} to ${PINDS[PINDS.length - 1].en}"><path class="water" d="${line(water)}"/><path class="rail" d="${line(rail)}"/><path class="edge" d="${d}"/><path class="road" d="${d}"/><path class="gone" d="${d}" pathLength="1000" stroke-dasharray="0 2000"/>${spots.slice(0, -1).map((q) => `<circle class="pind" cx="${q.p[0]}" cy="${q.p[1]}" r="${names ? 3.6 : 2.8}"/>`).join('')}${STALLS.map((s) => P(K.at(s))).map((p) => `<path class="stall" d="M${p[0] - 5} ${p[1]}a5 5 0 0 1 10 0z"/>`).join('')}${house(spots[spots.length - 1].p)}${text}${names ? `<text class="by" x="${W}" y="${H - 1}" text-anchor="end">Places © OpenStreetMap</text>` : ''}<circle class="me" r="${names ? 6 : 5}"/></svg>`
  const me = el.querySelector('.me'), gone = el.querySelector('.gone')
  return { el, at(s) { s = K.clamp(s, K.START, K.FINISH); const [x, y] = P(K.at(s)); me.setAttribute('cx', x.toFixed(1)); me.setAttribute('cy', y.toFixed(1)); gone.setAttribute('stroke-dasharray', `${((s - K.START) / (K.FINISH - K.START) * 1000).toFixed(1)} 2000`) } }
}
