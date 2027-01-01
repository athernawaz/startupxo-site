// THE FOUR MOTORBIKES. Shapes everybody in Punjab knows, but our own drawings: no maker's name and no badge. The rider sits the same on each, so seat, pegs, bar and carrier stay where they are in bike.js
import * as THREE from 'three'
import { Kit, S } from './kit.js'
import { wheel, frame, front, rear, bar, WR, BACK, FRONT } from './bike.js'
const CHROME = '#e9e6df', DARK = '#1c1b1a', ALU = '#a9a7a1', L = [-1, 1], Y = Math.PI / 2
const seat = (k, a, b, h = .05, c = '#171514') => k.loft([[0, .795, a, .06, .02, 3], [0, .81, a + .08, .115, h * .9, 3.6], [0, .81, (a + b) / 2, .122, h, 3.6], [0, .8, b - .08, .105, h * .95, 3], [0, .79, b, .05, .025, 3]], c, S.rubber, 22, 5)
const shocks = (k, z, y = .32, spring = CHROME) => { for (const s of L) { k.tube([[s * .1, .72, z + .1], [s * .115, y + .01, z + .02]], .012, CHROME, S.metal, 8); const p = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * 6.283 * 8; p.push([s * (.102 + .012 * u) + Math.cos(a) * .024, .7 - .27 * u, z + .1 - .075 * u + Math.sin(a) * .024]) } k.tube(p, .0046, spring, S.metal, 5) } }
const pegs = (k) => { for (const s of L) { k.tube([[s * .06, .29, -.02], [s * .23, .29, -.02]], .014, DARK, S.rubber, 8); k.tube([[s * .1, .36, -.42], [s * .22, .36, -.42]], .013, DARK, S.rubber, 8) } k.tube([[.12, .25, -.1], [.15, .22, -.4]], .009, DARK, S.metal, 6) }
const fork = (k, z, y, paint, { guard = CHROME, gk = S.metal, r = .345, gaiter } = {}) => { for (const s of L) { k.tube([[s * .07, y, z + .01], [s * .07, .58, z - .1], [s * .07, .88, .45]], [.02, .018, .016], CHROME, S.metal, 10); if (gaiter) for (let i = 0; i < 7; i++) k.ring(s * .07, .6 + i * .032, z - .108 - i * .0116, .026, .011, '#171514', S.rubber, Y - .33, 0, 14, 6); else k.tube([[s * .07, .57, z - .097], [s * .07, .84, .463]], .026, paint, S.paint, 10) } const p = []; for (let i = 0; i <= 14; i++) { const a = 1.0 - 1.9 * i / 14; p.push([0, y + Math.cos(a) * r, z + Math.sin(a) * r]) } k.tube(p, p.map(() => [.055, .008]), guard, gk, 12) }
const lamp = (k, paint, r = .09) => { k.loft([[0, .8, .46, .03, .03], [0, .8, .5, r * .83, r * .83], [0, .8, .57, r, r], [0, .8, .6, r * 1.02, r * 1.02]], paint, S.paint, 22, 4); k.ring(0, .8, .6, r * .98, .009, CHROME, S.metal); k.ball(0, .8, .585, r * .9, '#fff1cf', S.glow, 1, 14); k.cyl(0, .89, .46, .04, .05, DARK, S.paint); k.cyl(0, .94, .46, .036, .003, '#e8e4da') }
const tubes = (k) => { k.tube([[0, .82, .5], [0, .62, .4], [0, .34, .3], [0, .28, .12]], .018, DARK, S.paint, 8); k.tube([[0, .8, .46], [0, .73, .1], [0, .71, -.3], [0, .74, -.7]], .021, DARK, S.paint, 8) }

// the small one: thin tank with a white side, flat long seat, the cylinder lies down and looks forward
function frame70() {
  const k = new Kit(), red = '#a8140f', z = -.58
  k.loft([[0, .795, -.06, .05, .045, 3], [0, .815, .02, .085, .07, 3.4], [0, .83, .18, .102, .085, 3.4], [0, .83, .32, .092, .078, 3.2], [0, .815, .42, .05, .05, 3], [0, .81, .45, .02, .025]], red, S.paint, 28, 6); k.cyl(0, .91, .22, .026, .016, CHROME, S.metal)
  for (const s of L) { k.loft([[s * .082, .8, .0, .006, .018, 3], [s * .1, .805, .12, .007, .032, 3], [s * .1, .81, .28, .007, .03, 3], [s * .075, .81, .4, .005, .014, 3]], '#efe9da', S.paint, 12, 4); k.loft([[s * .085, .62, -.34, .008, .05, 3.4], [s * .1, .63, -.26, .016, .085, 3.4], [s * .095, .64, -.1, .014, .08, 3.4], [s * .08, .66, -.04, .007, .03, 3]], red, S.paint, 16, 4); k.box(s * .117, .66, -.2, .004, .014, .13, '#efe9da', S.paint); k.tube([[s * .09, .4, -.12], [s * .095, .3, z]], [.018, .013], DARK, S.paint, 8) }
  tubes(k); seat(k, -.76, .0, .045); for (const s of L) k.tube([[s * .118, .775, -.7], [s * .122, .77, -.35], [s * .108, .765, -.08]], .006, CHROME, S.metal, 6); shocks(k, z, .3)
  k.loft([[-.1, .33, .02, .001, .001], [-.095, .33, .02, .08, .08], [-.04, .33, .01, .11, .1], [.04, .33, .01, .11, .1], [.095, .33, .02, .08, .08], [.1, .33, .02, .001, .001]], ALU, S.metal, 22, 3, [0, 0, 1])
  k.at(0, .355, .1, 0, 1.42); for (let i = 0; i < 9; i++) k.box(0, i * .017, 0, .125 - (i % 2) * .02, .009, .12 - (i % 2) * .02, '#8f8d88', S.metal); k.box(0, .155, 0, .1, .055, .105, ALU, S.metal); k.end(); k.tube([[0, .42, .24], [0, .56, .2], [0, .62, .06]], .02, DARK, S.rubber, 8)
  k.tube([[-.03, .3, .3], [-.07, .22, .26], [-.1, .2, .05], [-.115, .23, -.25]], .016, CHROME, S.metal, 10); k.loft([[-.115, .23, -.2, .018, .018], [-.12, .25, -.3, .032, .032], [-.125, .29, -.68, .034, .034], [-.125, .3, -.8, .028, .028], [-.125, .3, -.81, .01, .01]], CHROME, S.metal, 16, 4)
  k.loft([[.088, .38, .02, .01, .03, 3], [.092, .37, -.1, .012, .05, 3], [.092, .32, -.48, .012, .05, 3], [.092, .3, -.64, .01, .045, 3]], ALU, S.metal, 14, 4); pegs(k); rear(k, { z, r: .35, y: .29, w: .06 }); return k.build()
}
function front70() { const k = new Kit(); fork(k, .62, .29, '#a8140f', { r: .335 }); lamp(k, '#a8140f', .08); bar(k); return k.build() }

// the two-stroke: round black tank with a gold line, short hump seat, a tall cylinder with wide fins, a long cigar for a silencer
function frame100() {
  const k = new Kit(), black = '#12110f', gold = '#c9962a'
  k.loft([[0, .79, -.12, .045, .04, 2.2], [0, .825, -.03, .088, .08, 2.2], [0, .86, .12, .135, .115, 2.1], [0, .872, .26, .142, .122, 2.1], [0, .86, .38, .1, .09, 2.1], [0, .84, .45, .03, .035]], black, S.paint, 30, 6); k.cyl(0, .985, .22, .032, .018, CHROME, S.metal)
  for (const s of L) { k.tube([[s * .07, .845, -.04], [s * .128, .875, .1], [s * .138, .885, .24], [s * .1, .88, .37]], [.006, .009, .009, .005], gold, S.paint, 6); k.tube([[s * .075, .81, -.03], [s * .127, .815, .1], [s * .138, .82, .24], [s * .098, .83, .37]], .004, gold, S.paint, 5); k.geo(new THREE.CylinderGeometry(.095, .095, .05, 26), black, S.paint, s * .095, .64, -.2, 0, 0, Y); k.ring(s * .122, .64, -.2, .07, .006, gold, S.paint, 0, Y, 24, 5); k.tube([[s * .09, .4, -.12], [s * .1, .32, BACK]], [.02, .014], DARK, S.paint, 8) }
  tubes(k); seat(k, -.72, -.02, .052); k.loft([[0, .82, -.62, .1, .03, 3], [0, .845, -.68, .105, .035, 3], [0, .83, -.76, .06, .03, 3]], '#171514', S.rubber, 16, 4); shocks(k, BACK, .32)
  k.loft([[-.12, .33, .04, .001, .001], [-.115, .33, .04, .1, .09], [-.05, .33, .03, .135, .11], [.05, .33, .03, .135, .11], [.115, .33, .04, .1, .09], [.12, .33, .04, .001, .001]], ALU, S.metal, 22, 3, [0, 0, 1])
  k.at(0, .42, .1, 0, .12); for (let i = 0; i < 10; i++) k.box(0, i * .021, 0, .19 - (i % 2) * .02, .008, .18 - (i % 2) * .02, i > 7 ? '#c9c6bf' : '#4a4844', S.metal); k.box(0, .0, 0, .1, .2, .1, '#4a4844', S.metal); k.cyl(0, .21, 0, .014, .05, '#efe9da', S.plain); k.end(); k.tube([[0, .5, .0], [0, .54, -.12]], .032, DARK, S.rubber, 8)
  k.tube([[-.03, .5, .2], [-.06, .42, .33], [-.1, .27, .28], [-.125, .24, .05]], .019, CHROME, S.metal, 10); k.loft([[-.125, .24, .08, .02, .02], [-.13, .24, -.05, .036, .036], [-.14, .28, -.45, .042, .042], [-.145, .33, -.88, .026, .026], [-.145, .335, -.98, .014, .014]], CHROME, S.metal, 18, 5)
  k.loft([[.1, .4, .02, .012, .03, 3], [.104, .38, -.1, .014, .052, 3], [.104, .33, -.5, .014, .052, 3], [.104, .32, -.68, .012, .05, 3]], black, S.paint, 14, 4); pegs(k); rear(k); return k.build()
}
function front100() { const k = new Kit(); fork(k, FRONT, WR, '#12110f', { r: .37, gaiter: true }); lamp(k, CHROME, .098); bar(k); return k.build() }

// the scooter: everything under round tin, a floor for the feet, a shield for the knees and small wheels
const MINT = '#8fb5a4', CREAM = '#efe6d0'
function frameS() {
  const k = new Kit(); k.loft([[0, .46, .0, .1, .14, 3], [0, .54, -.08, .15, .21, 3], [0, .565, -.3, .172, .225, 2.8], [0, .575, -.6, .165, .2, 2.6], [0, .58, -.84, .115, .15, 2.4], [0, .56, -.95, .04, .06]], MINT, S.paint, 30, 6)
  for (const s of L) { k.loft([[s * .12, .47, -.1, .02, .05], [s * .165, .475, -.24, .06, .135, 2.3], [s * .172, .48, -.5, .078, .16, 2.3], [s * .155, .5, -.74, .05, .12, 2.2], [s * .11, .52, -.9, .012, .03]], MINT, S.paint, 24, 6); k.tube([[s * .205, .49, -.14], [s * .252, .5, -.42], [s * .215, .52, -.76]], .006, CHROME, S.metal, 6); for (let i = 0; i < 4; i++) k.box(s * .246, .42 + i * .025, -.3, .008, .008, .12, DARK, S.plain) }
  k.box(0, .262, .16, .46, .03, .5, MINT, S.paint); for (let i = -3; i <= 3; i++) k.box(i * .06, .292, .15, .018, .008, .44, '#1a1817', S.rubber); k.tube([[-.23, .278, .4], [-.235, .278, -.06]], .009, CHROME, S.metal, 6); k.tube([[.23, .278, .4], [.235, .278, -.06]], .009, CHROME, S.metal, 6)
  k.loft([[0, .27, .385, .235, .022, 4], [0, .4, .445, .24, .02, 4], [0, .6, .45, .235, .02, 3.6], [0, .78, .43, .2, .022, 3], [0, .89, .41, .12, .024, 2.6], [0, .94, .4, .05, .024]], MINT, S.paint, 30, 5); k.box(0, .52, .405, .3, .2, .06, CREAM, S.paint)
  k.loft([[0, .8, -.8, .07, .02, 3], [0, .815, -.7, .125, .048, 3.4], [0, .815, -.4, .135, .052, 3.4], [0, .805, -.1, .115, .05, 3], [0, .795, .02, .05, .025, 3]], '#6b2a1c', S.rubber, 24, 5); for (const s of L) k.tube([[s * .118, .785, -.72], [s * .136, .78, -.4], [s * .11, .775, -.08]], .006, CREAM, S.plain, 6)
  k.tube([[-.1, .2, -.3], [-.13, .19, -.6], [-.13, .2, -.82]], [.03, .035, .02], '#4a4844', S.metal, 10); k.box(0, .2, -.35, .16, .14, .3, '#4a4844', S.metal); k.tube([[.12, .22, -.08], [.16, .19, -.36]], .009, DARK, S.metal, 6); rear(k, { r: 0 }); return k.build()
}
function frontS() {
  const k = new Kit(), z = .63; k.loft([[0, .46, z - .25, .05, .03, 2.4], [0, .5, z - .16, .085, .055, 2.4], [0, .52, z, .1, .06, 2.4], [0, .47, z + .16, .092, .05, 2.4], [0, .38, z + .255, .06, .03, 2.4], [0, .33, z + .28, .02, .015]], MINT, S.paint, 24, 6); k.tube([[0, .52, z - .07], [0, .7, .5], [0, .96, .4]], .024, CHROME, S.metal, 10); k.tube([[.085, .48, z - .05], [.095, .34, z - .06], [.085, .235, z]], [.02, .024, .02], '#6a6760', S.metal, 9)
  k.loft([[-.2, 1.0, .36, .02, .025, 2.4], [-.12, .985, .4, .04, .05, 2.4], [0, .98, .425, .075, .075, 2.4], [.12, .985, .4, .04, .05, 2.4], [.2, 1.0, .36, .02, .025, 2.4]], MINT, S.paint, 20, 5, [0, 0, 1]); k.loft([[0, .985, .43, .06, .06], [0, .985, .5, .07, .068], [0, .985, .515, .071, .069]], MINT, S.paint, 20, 3); k.ring(0, .985, .515, .067, .009, CHROME, S.metal); k.ball(0, .985, .5, .062, '#fff1cf', S.glow, 1, 14); for (const s of L) k.ball(s * .19, .74, .455, .022, '#ff8a1a', S.glow, 1, 10); bar(k, { blink: false }); return k.build()
}
function wheelS() { const k = new Kit(), r = .235, w = .055; k.ring(0, 0, 0, r - w, w, '#1d1b19', S.rubber, 0, Y, 36, 10); for (const s of L) { k.geo(new THREE.CylinderGeometry(r - w * 1.45, r - w * 1.2, .03, 26), CREAM, S.paint, s * .03, 0, 0, 0, 0, Y); k.geo(new THREE.CylinderGeometry(.04, .055, .03, 16), CHROME, S.metal, s * .055, 0, 0, 0, 0, Y); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.ball(s * .048, Math.cos(a) * .09, Math.sin(a) * .09, .012, '#3a3834', S.metal, 1, 6) } } return k.build() }

// rule: what is different on the road (see T in ride.js). snd: how fast the engine sounds and how bright
export const BIKES = [
  { key: '70', name: '70', about: 'Small and light. It turns the quickest.', rule: { top: 28, pull: 5.3, key: 27, flip: 35 }, snd: [1.12, .85], r: .29, z: [-.58, .62], make: () => [frame70(), front70(), wheel(.29, { w: .036, hub: .055, lugs: 40 })] },
  { key: '100', name: '100', about: 'A two-stroke. Leaps away in blue smoke.', rule: { top: 28, pull: 6.6 }, snd: [2, 1.7], smoke: 1, r: WR, z: [BACK, FRONT], make: () => [frame100(), front100(), wheel(WR, { rim: CHROME })] },
  { key: '125', name: '125', about: 'The strong one. The fastest of the four.', rule: {}, snd: [1, 1], r: WR, z: [BACK, FRONT], make: () => [frame(undefined, { ride: true }), front(), wheel()] },
  { key: 'scooter', name: 'Scooter', about: 'Small wheels, soft ride. Potholes hurt less.', rule: { top: 27.5, pull: 5.2, soft: 7 }, snd: [1.45, 1.25], r: .235, z: [-.55, .63], make: () => [frameS(), frontS(), wheelS()] },
]
