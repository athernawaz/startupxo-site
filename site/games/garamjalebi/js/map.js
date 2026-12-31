// THE SMALL MAP: the real bends of the road, turned so that you ride from left to right. Used at the top while riding (small) and on the start and break screens (with names)
import * as K from './route.js'
import { PINDS } from './places.js'
const A = K.at(K.START), B = K.at(K.FINISH), L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L
// names = with the names of the villages. Returns the picture and at(s), which moves the rider
export function map(names) {
  const W = names ? 340 : 170, X0 = names ? 8 : 6, X1 = W - (names ? 14 : 12), H = names ? 74 : 36, side = names ? 60 : 42, k = names ? 4 : 3.4
  const put = (p) => { const x = p.x - A.x, z = p.z - A.z; return [X0 + (x * ux + z * uz) / L * (X1 - X0), (z * ux - x * uz) / L * side * -k] }
  const road = []; for (let s = K.START; s <= K.FINISH; s += 12) road.push(put(K.at(s))); road.push(put(B))
  const ys = road.map((q) => q[1]), mid = H / 2 - (Math.min(...ys) + Math.max(...ys)) / 2, P = (p) => { const q = put(p); return [q[0], q[1] + mid] }, line = (a) => 'M' + a.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')
  const c = K.zone('canal').a, e = K.zone('canalend').b, off = names ? 26 : 38, water = []; for (let s = c; s <= e; s += 12) water.push(P(K.at(s, off))); { const q = K.at(e, off); water.push(P({ x: q.x + Math.sin(q.h) * 230, z: q.z - Math.cos(q.h) * 230 })) }
  const rs = K.zone('rail').a + 2, rail = [P(K.at(rs, -90)), P(K.at(rs, 90))], d = line(road.map((q) => [q[0], q[1] + mid])), spots = PINDS.map((q, i) => ({ ...q, p: P(K.at(i === PINDS.length - 1 ? K.FINISH : Math.max(q.s, K.START))) }))
  const house = ([x, y]) => `<path class="home" d="M${x - 7} ${y + .5}l7-7 7 7h-2v6h-10v-6z"/>`
  const text = names ? spots.map((q, i) => { const last = i === spots.length - 1, up = i % 2; return `<text x="${i ? last ? W : q.p[0] : 0}" y="${up ? 10 : H - 2}" text-anchor="${i ? last ? 'end' : 'middle' : 'start'}">${q.en}</text>` }).join('') : ''
  const el = document.createElement('div'); el.className = 'map'; el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the road from ${PINDS[0].en} to ${PINDS[PINDS.length - 1].en}"><path class="water" d="${line(water)}"/><path class="rail" d="${line(rail)}"/><path class="edge" d="${d}"/><path class="road" d="${d}"/><path class="gone" d="${d}" pathLength="1000" stroke-dasharray="0 2000"/>${spots.slice(0, -1).map((q) => `<circle class="pind" cx="${q.p[0]}" cy="${q.p[1]}" r="${names ? 3.6 : 2.8}"/>`).join('')}${house(spots[spots.length - 1].p)}${text}<circle class="me" r="${names ? 6 : 5}"/></svg>`
  const me = el.querySelector('.me'), gone = el.querySelector('.gone')
  return { el, at(s) { s = K.clamp(s, K.START, K.FINISH); const [x, y] = P(K.at(s)); me.setAttribute('cx', x.toFixed(1)); me.setAttribute('cy', y.toFixed(1)); gone.setAttribute('stroke-dasharray', `${((s - K.START) / (K.FINISH - K.START) * 1000).toFixed(1)} 2000`) } }
}
