// THE MOTORBIKE AND ITS RIDER: an old 125 as they run in every Punjabi street. No brand on it. Models look along +z, x is their left
import * as THREE from 'three'
import { Kit, S } from './kit.js'
import { spiral } from './places.js'
export const WR = .305, BACK = -.6, FRONT = .65
const RED = '#a5120f', CHROME = '#e9e6df', DARK = '#1c1b1a', ALU = '#a9a7a1'
export function wheel(r = WR, { spokes = 32, w = .042, hub = .062, rim = CHROME, tyre = '#1d1b19', lugs = 44 } = {}) {
  const k = new Kit(), y = Math.PI / 2; k.ring(0, 0, 0, r - w, w, tyre, S.rubber, 0, y, 40, 10); for (let i = 0; i < lugs; i++) { const a = i / lugs * 6.283; k.box(0, Math.cos(a) * (r - .004), Math.sin(a) * (r - .004), w * 1.35, .006, .014, '#141312', S.rubber, 0, -a + Math.PI / 2 * 0) }
  k.ring(0, 0, 0, r - w * 2, .014, rim, S.metal, 0, y, 40, 6); k.geo(new THREE.CylinderGeometry(hub, hub, .1, 20), ALU, S.metal, 0, 0, 0, 0, 0, y); k.geo(new THREE.CylinderGeometry(hub * 1.25, hub * 1.25, .02, 20), ALU, S.metal, .04, 0, 0, 0, 0, y)
  for (let i = 0; i < spokes; i++) { const a = i / spokes * 6.283, b = a + (i % 4 < 2 ? .42 : -.42), x = i % 2 ? .045 : -.045; k.tube([[x, Math.cos(a) * hub, Math.sin(a) * hub], [0, Math.cos(b) * (r - w * 2), Math.sin(b) * (r - w * 2)]], .0028, CHROME, S.metal, 4, [1, 0, 0], false) }
  return k.build()
}
// used by every motorbike: the back with lamp, plate and carrier (the tray stands on it), and the bar with mirrors and tassels
export function rear(k, { guard = CHROME, gk = S.metal, z = BACK, r = .375, y = .305, w = .068, lamp = true } = {}) {
  const L = [-1, 1]
  const arc = (z, r, a0, a1, w, c, m) => { const p = []; for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([0, y + Math.cos(a) * r, z + Math.sin(a) * r]) } k.tube(p, p.map(() => [w, .008]), c, m, 12) }
  if (r) arc(z, r, .3, -1.75, w, guard, gk); if (lamp) k.loft([[0, .665, -.87, .05, .035, 3], [0, .66, -.93, .048, .034, 3], [0, .66, -.95, .03, .02, 3]], '#c4120c', S.glow, 16, 3); k.box(0, .47, -.965, .2, .13, .006, '#e8c42a', S.white, 0, -.15); k.box(0, .5, -.97, .15, .06, .004, '#1a1a1a', S.plain, 0, -.15)
  for (const s of L) { k.tube([[0, .7, -.82], [s * .15, .7, -.84]], .007, CHROME, S.metal, 6); k.ball(s * .165, .7, -.845, .026, '#ff8a1a', S.glow, 1, 10); k.tube([[s * .1, .83, -.45], [s * .13, .86, -.62], [s * .13, .865, -.98]], .009, CHROME, S.metal, 6) } for (let i = 0; i < 4; i++) k.tube([[-.13, .865, -.68 - i * .1], [.13, .865, -.68 - i * .1]], .007, CHROME, S.metal, 6)
}
export function bar(k, { blink = true } = {}) {
  const L = [-1, 1];k.tube([[-.35, .99, .3], [-.24, 1.0, .36], [-.11, .93, .43], [.11, .93, .43], [.24, 1.0, .36], [.35, .99, .3]], .0115, CHROME, S.metal, 10); for (const s of L) { k.tube([[s * .25, 1.0, .355], [s * .37, .988, .29]], .018, '#151413', S.rubber, 10); k.tube([[s * .22, .99, .39], [s * .35, .98, .34]], .006, CHROME, S.metal, 6); k.tube([[s * .2, 1.0, .38], [s * .26, 1.12, .38], [s * .3, 1.17, .36]], .006, CHROME, S.metal, 6); k.at(s * .32, 1.19, .355, s * -.15); k.geo(new THREE.SphereGeometry(.056, 18, 12).scale(1.15, .8, .3), DARK, S.paint); k.geo(new THREE.CircleGeometry(.05, 18).scale(1.12, .78, 1).rotateY(Math.PI), '#cfe0ea', S.metal, 0, 0, -.018); k.end(); if (blink) k.ball(s * .17, .8, .52, .026, '#ff8a1a', S.glow, 1, 10)
    for (let i = 0; i < 3; i++) { const c = ['#e0a31c', '#c8263f', '#1d8a7a'][i], x = s * (.35 + i * .008), z = .29 - i * .012; k.tube([[x, .985, z], [x + s * .01, .9, z - .01], [x + s * .012, .83, z - .03]], [.004, .011, .015], c, S.cloth, 6) } }
  k.tube([[.1, .95, .42], [.12, .8, .5], [.05, .6, .42], [.02, .55, .2]], .005, '#111', S.rubber, 5); k.tube([[-.1, .95, .42], [-.12, .78, .52], [-.09, .4, .62]], .005, '#111', S.rubber, 5);
}
export function frame(paint = RED, { cans = false, lite = false, ride = false } = {}) {
  const k = new Kit(), L = [-1, 1]
  // tank with a chrome side and a cap, long seat, side covers
  k.loft([[0, .80, -.1, .07, .055, 2.6], [0, .83, 0, .105, .09, 2.6], [0, .855, .16, .135, .115, 2.5], [0, .86, .3, .125, .11, 2.4], [0, .85, .4, .075, .075, 2.2], [0, .84, .43, .03, .035]], paint, S.paint, 28, 6)
  for (const s of L) { k.loft([[s * .1, .82, 0, .01, .03], [s * .128, .83, .14, .012, .055], [s * .121, .835, .3, .012, .045], [s * .09, .84, .38, .008, .02]], CHROME, S.metal, 12, 4); k.loft([[s * .1, .66, -.36, .008, .03, 3], [s * .115, .66, -.28, .02, .09, 3], [s * .11, .67, -.12, .018, .085, 3], [s * .09, .68, -.05, .008, .03, 3]], paint, S.paint, 16, 4); k.box(s * .134, .655, -.24, .006, .028, .12, '#e8d9a0', S.metal) }
  k.cyl(0, .965, .24, .03, .016, CHROME, S.metal); k.loft([[0, .8, -.74, .07, .02, 3], [0, .815, -.66, .115, .045, 3.4], [0, .81, -.35, .125, .05, 3.4], [0, .8, -.1, .11, .048, 3], [0, .8, .0, .06, .03, 3]], '#171514', S.rubber, 22, 5); for (const s of L) k.tube([[s * .118, .775, -.68], [s * .127, .77, -.35], [s * .112, .765, -.08]], .007, CHROME, S.metal, 6)
  // frame tubes, swing arm, shocks with springs
  k.tube([[0, .82, .5], [0, .62, .4], [0, .34, .3], [0, .28, .12]], .02, DARK, S.paint, 8); k.tube([[0, .8, .46], [0, .74, .1], [0, .72, -.3], [0, .74, -.7]], .022, DARK, S.paint, 8)
  for (const s of L) { k.tube([[s * .09, .4, -.12], [s * .1, .32, BACK]], [.02, .014], DARK, S.paint, 8); k.tube([[s * .1, .72, -.5], [s * .115, .33, BACK + .02]], .012, CHROME, S.metal, 8); const p = [], N = lite ? 2 : 70; for (let i = 0; i <= N; i++) { const u = i / N, a = u * 6.283 * 9; p.push([s * (.102 + .012 * u) + Math.cos(a) * .024, .7 - .27 * u, -.5 - .075 * u + Math.sin(a) * .024]) } k.tube(p, .0045, CHROME, S.metal, 5); k.cyl(s * .1, .68, -.5, .028, .05, DARK, S.paint) }
  // engine: cases, leaning cylinder with fins, cables, chrome pipe
  k.loft([[-.11, .33, .06, .001, .001], [-.105, .33, .06, .09, .09], [-.05, .33, .05, .125, .115], [.05, .33, .05, .125, .115], [.105, .33, .06, .09, .09], [.11, .33, .06, .001, .001]], ALU, S.metal, 22, 3, [0, 0, 1]); k.loft([[-.075, .36, -.12, .05, .06], [0, .36, -.12, .085, .085], [.075, .36, -.12, .05, .06]], ALU, S.metal, 16, 3, [0, 0, 1])
  k.at(0, .43, .15, 0, .32); for (let i = 0; i < 9; i++) k.box(0, .0 + i * .02, 0, .155 - (i % 2) * .025, .011, .15 - (i % 2) * .025, '#8f8d88', S.metal); k.box(0, .19, 0, .12, .06, .13, ALU, S.metal); k.end(); k.tube([[0, .56, .02], [0, .58, -.08]], .028, DARK, S.rubber, 8)
  k.tube([[-.03, .55, .27], [-.05, .45, .38], [-.09, .28, .31], [-.12, .22, .1], [-.125, .235, -.2], [-.13, .27, -.4]], .018, CHROME, S.metal, 10); k.loft([[-.13, .25, -.3, .02, .02], [-.135, .27, -.4, .036, .036], [-.14, .31, -.72, .04, .04], [-.14, .325, -.86, .034, .034], [-.14, .326, -.87, .012, .012]], CHROME, S.metal, 16, 4)
  k.loft([[.095, .4, .02, .012, .02, 3], [.1, .38, -.1, .014, .05, 3], [.1, .33, -.5, .014, .05, 3], [.1, .32, -.68, .012, .05, 3]], paint, S.paint, 14, 4); for (const s of L) { k.tube([[s * .06, .29, -.02], [s * .23, .29, -.02]], .014, DARK, S.rubber, 8); k.tube([[s * .1, .36, -.42], [s * .22, .36, -.42]], .013, DARK, S.rubber, 8) } k.tube([[.13, .26, -.1], ride ? [.15, .22, -.42] : [.2, .02, -.2]], .009, DARK, S.metal, 6)
  // back: chrome mudguard, lamp, plate, blinkers, carrier
  rear(k)
  if (cans) for (const s of L) for (const z of [-.42, -.78]) { k.loft([[s * .3, .3, z, .13, .13], [s * .3, .34, z, .15, .15], [s * .3, .72, z, .15, .15], [s * .3, .8, z, .08, .08], [s * .3, .86, z, .085, .085]], '#c9c6bd', S.metal, 18, 3); k.cyl(s * .3, .86, z, .095, .03, '#aaa79f', S.metal); k.tube([[s * .1, .86, z], [s * .3, .9, z]], .01, DARK, S.metal, 5) }
  return k.build()
}
// what turns with the handlebar: fork, lamp, mudguard, bar, mirrors with tassels
export function front(paint = RED) {
  const k = new Kit(), L = [-1, 1]; for (const s of L) { k.tube([[s * .075, .305, FRONT + .01], [s * .075, .6, .545], [s * .075, .88, .45]], [.022, .02, .017], CHROME, S.metal, 10); k.tube([[s * .075, .56, .56], [s * .075, .84, .463]], .027, paint, S.paint, 10) }
  const p = []; for (let i = 0; i <= 14; i++) { const a = 1.05 - 1.95 * i / 14; p.push([0, .305 + Math.cos(a) * .37, FRONT + Math.sin(a) * .37]) } k.tube(p, p.map(() => [.058, .008]), CHROME, S.metal, 12)
  k.loft([[0, .8, .46, .03, .03], [0, .8, .5, .075, .075], [0, .8, .57, .09, .09], [0, .8, .6, .092, .092]], paint, S.paint, 22, 4); k.ring(0, .8, .6, .088, .009, CHROME, S.metal); k.ball(0, .8, .585, .08, '#fff1cf', S.glow, 1, 14); k.cyl(0, .89, .46, .042, .05, DARK, S.paint); k.cyl(0, .94, .46, .038, .003, '#e8e4da')
  bar(k); return k.build()
}
// the person: sitting, hands on the bar, feet on the pegs
export function rider({ kurta = '#d9cfb8', pants = '#e6dfcf', vest = '#4a3423', helmet = '#8c1a14', cloth, shawl } = {}) {
  const k = new Kit(), skin = '#8a5a3c', L = [-1, 1]
  for (const s of L) { k.loft([[s * .07, .9, -.24, .1, .1], [s * .13, .93, -.05, .1, .095], [s * .175, .87, .16, .078, .075], [s * .18, .76, .2, .07, .075], [s * .19, .52, .06, .075, .085], [s * .19, .4, -.01, .062, .07], [s * .19, .37, -.02, .045, .05]], pants, S.cloth, 18, 5); k.loft([[s * .19, .38, -.04, .035, .035], [s * .19, .325, -.04, .042, .035], [s * .195, .315, .06, .046, .03], [s * .195, .315, .14, .034, .018]], '#4a2f1b', S.paint, 14, 4) }
  // long shirt: back, chest, shoulders; its tail hangs over the seat
  k.loft([[0, .84, -.24, .2, .15], [0, .93, -.24, .2, .15], [0, 1.06, -.21, .168, .125], [0, 1.24, -.155, .19, .125], [0, 1.38, -.105, .205, .1], [0, 1.44, -.085, .13, .075], [0, 1.475, -.075, .065, .06]], kurta, S.cloth, 28, 6)
  for (const s of L) k.loft([[s * .12, .93, -.16, .09, .03], [s * .2, .9, -.03, .075, .022], [s * .25, .82, .1, .055, .012]], kurta, S.cloth, 14, 4)
  if (vest) k.loft([[0, .97, -.235, .196, .146], [0, 1.08, -.205, .178, .136], [0, 1.24, -.157, .197, .136], [0, 1.37, -.112, .19, .11], [0, 1.425, -.092, .13, .08]], vest, S.cloth, 28, 6)
  if (shawl) k.loft([[0, .98, -.24, .25, .17], [0, 1.15, -.19, .255, .165], [0, 1.32, -.13, .25, .14], [0, 1.44, -.09, .16, .11], [0, 1.52, -.07, .09, .085]], shawl, S.cloth, 28, 6)
  for (const s of L) { k.loft([[s * .185, 1.375, -.105, .062, .062], [s * .25, 1.28, -.05, .062, .064], [s * .3, 1.14, .04, .05, .055], [s * .315, 1.08, .13, .046, .05], [s * .315, 1.035, .23, .04, .044]], kurta, S.cloth, 16, 5); k.loft([[s * .315, 1.04, .22, .026, .028], [s * .315, 1.02, .29, .04, .032], [s * .313, 1.0, .335, .034, .03]], skin, S.skin, 12, 4) }
  k.tube([[0, 1.45, -.08], [0, 1.56, -.05]], .052, skin, S.skin, 10); k.ball(0, 1.62, -.02, .092, skin, S.skin, 1.2, 14)
  if (helmet) { const g = new THREE.SphereGeometry(.142, 30, 22, 0, 6.2832, 0, 1.75); g.scale(.92, 1.02, 1.08); k.geo(g, helmet, S.paint, 0, 1.65, -.035, -.18); k.ring(0, 1.635, -.03, .131, .008, '#1a1817', S.rubber, Math.PI / 2 - .18, 0, 30, 6); k.loft([[-.1, 1.68, .09, .01, .006], [0, 1.695, .15, .045, .007], [.1, 1.68, .09, .01, .006]], helmet, S.paint, 12, 5, [0, 0, 1]); const st = new THREE.SphereGeometry(.1435, 8, 20, -.16 - Math.PI / 2, .32, 0, 1.7); st.scale(.92, 1.02, 1.08); k.geo(st, '#efe6d2', S.paint, 0, 1.651, -.035, -.18); st.rotateY(Math.PI); k.geo(st, '#efe6d2', S.paint, 0, 1.651, -.035, -.18); for (const s of L) k.tube([[s * .118, 1.62, .0], [s * .09, 1.52, .04], [0, 1.495, .06]], .007, '#1a1817', S.cloth, 5) }
  else { k.ball(0, 1.69, -.035, .108, cloth, S.cloth, .95, 16); for (let i = 0; i < 4; i++) k.ring(0, 1.66 + i * .03, -.03, .1 - i * .007, .032, cloth, S.cloth, Math.PI / 2 + (i % 2 ? .14 : -.1), 0, 22, 7) }
  return k.build()
}
// the round tray of jalebis on the carrier, tied with a rope. The jalebis are 12 small meshes that fly off one by one
// Lahore: a steel pot of paye or harissa in the middle, naan or small bowls round it. The same twelve that fly off one by one
export const RING = Array.from({ length: 12 }, (_, i) => { const a = (i % 6) * 1.0472 + (i > 5 ? .52 : 0); return [Math.sin(a) * .158, .955 + (i > 5 ? .034 : 0), -.8 + Math.cos(a) * .158, a] })
export function pot() { const k = new Kit(); k.tube([[0, .93, -.8], [0, .95, -.8], [0, 1.02, -.8], [0, 1.09, -.8], [0, 1.1, -.8]], [.07, .095, .1, .088, .098], '#c9c6bc', S.metal, 20); k.tube([[0, 1.1, -.8], [0, 1.125, -.8], [0, 1.14, -.8]], [.096, .07, .02], '#d8d5cb', S.metal, 18); k.ball(0, 1.15, -.8, .014, '#1c1b1a', S.paint, 1, 8); for (const s of [-1, 1]) k.ring(s * .1, 1.05, -.8, .022, .005, CHROME, S.metal, 0, Math.PI / 2, 14, 5); return k.build() }
export const plate = { paye() { const k = new Kit(); k.geo(new THREE.CylinderGeometry(.068, .066, .016, 16), '#d9a35a', S.cloth, 0, .01, 0); k.geo(new THREE.CylinderGeometry(.048, .048, .018, 14), '#ecca8c', S.cloth, 0, .011, 0); for (let i = 0; i < 7; i++) k.ball(Math.cos(i * 2.4) * .033, .02, Math.sin(i * 2.4) * .033, .006, '#9a5a26', S.plain, .4, 5); return k.build() }, harissa() { const k = new Kit(); k.tube([[0, 0, 0], [0, .02, 0], [0, .045, 0]], [.03, .05, .06], '#efe6d2', S.white, 14); k.cyl(0, .036, 0, .052, .01, '#b98a4a', S.plain, .054, 14); k.ball(.01, .048, .01, .012, '#7a3a16', S.plain, .5, 6); return k.build() } }
export function tray() { const k = new Kit(), p = [0, .885, -.8]; k.loft([[0, .875, -.8, .15, .15], [0, .885, -.8, .185, .185], [0, .95, -.8, .215, .215], [0, .955, -.8, .222, .222]], '#d2cec4', S.metal, 30, 3); k.cyl(0, .925, -.8, .195, .012, '#f1e7cf', S.cloth, .2, 26); k.ring(0, .955, -.8, .22, .007, CHROME, S.metal, Math.PI / 2, 0, 34, 6); for (const a of [.8, -.8]) k.tube([[Math.sin(a) * .23, .95, -.8 + Math.cos(a) * .23], [Math.sin(a) * .2, .87, -.8 + Math.cos(a) * .2]], .006, '#8b6a3c', S.cloth, 5); return k.build() }
export const sweet = () => { const k = new Kit(); spiral(k, 0, 0, 0, .085, 0, '#f07c0a'); return k.build() }
export const SPOTS = Array.from({ length: 12 }, (_, i) => { const l = i < 6 ? 0 : i < 10 ? 1 : 2, n = [6, 4, 2][l], a = i * 6.283 / n + l * .5, q = [.115, .075, .035][l]; return [Math.cos(a) * q, .95 + l * .03, -.8 + Math.sin(a) * q, (i * 1.7) % 6.28, .22 * (1 + l * .3)] })
