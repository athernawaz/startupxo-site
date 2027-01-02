// DHALAAN: the pages, the hands on the keys, the camera and the clock. The rules are in rules.js
import * as THREE from 'three'
import { sky, Picture, U } from './light.js'
import { photos } from './kit.js'
import { land } from './land.js'
import { ROADS, byId } from './road.js'
import { body, Skater, PEOPLE } from './rider.js'
import { paint, SAYS } from './art.js'
import { plants } from './plants.js'
import { things, artMat } from './things.js'
import { Cars } from './cars.js'
import { Game, pilot, kmh } from './rules.js'
import { Fx } from './fx.js'
import { Sound } from './sound.js'
import { Pad, next } from './pad.js'
const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), B = document.body
const store = { road: 'passu', who: 0, seen: 0, best: {} }; try { const o = JSON.parse(localStorage.getItem('dhalaan') || '{}'); if (ROADS.some((r) => r.id === o.road)) store.road = o.road; if (o.who >= 0 && o.who < 3) store.who = o.who | 0; store.seen = o.seen | 0; if (o.best && typeof o.best === 'object') store.best = o.best } catch { }
const save = () => { try { localStorage.setItem('dhalaan', JSON.stringify(store)) } catch { } }
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, num = (n) => Math.round(n).toLocaleString('en-US'), stars = (n) => `<span class="stars" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => i < n ? '<b>★</b>' : '★').join('')}</span>`, pick = (l) => l[Math.floor(Math.random() * l.length)]
const phone = matchMedia('(pointer: coarse)').matches, small = phone && Math.min(screen.width, screen.height) < 820, sound = new Sound(), pad = new Pad()
let mode = 'home', game, road, world, land_, grow, built, people = [], me, pals = [], fx, cars, D, art, am, busy = false, time = 0, input = phone ? 'touch' : 'keys', fade = 1, endT = 0, home = 0
// ---- the picture
let r; try { r = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }) } catch { $('#no').textContent = 'This game needs 3D graphics, which this browser has switched off. Try another browser.'; $('#load').hidden = true; throw new Error('no 3D') }
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .1, 16000), pic = new Picture(r, sc, cam, small ? 1.6 : 1.5), sk = sky(sc, r); r.shadowMap.enabled = true; sk.fine(small ? 1024 : 2048)
const bar = (k) => { $('#load i').style.width = k * 100 + '%' }, breath = () => new Promise((f) => setTimeout(f))
async function build(id) {
  busy = true; if (world) { sc.remove(world); world.traverse((o) => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material?.name === 'leaf') o.material.map?.dispose() }); U.lit.value?.dispose() }
  const def = byId(id); world = new THREE.Group(); sc.add(world); game = new Game(def); road = game.road; sk.set(...road.sun); await breath(); land_ = await land(world, road, breath); await breath(); grow = await plants(world, road, !small, breath); await breath(); built = await things(world, road, art, breath); sk.follow(0, 0, 0); map(); busy = false
}
function casting() { const who = store.who; for (const p of people) { sc.remove(p.g); p.g.visible = true } me = people[who]; pals = people.filter((p) => p !== me); sc.add(me.g, ...pals.map((p) => p.g)) }
// the same road again from the top, or the first page's own ride
function fresh(at) { game = new Game(road.def); game.road = road; if (at) { game.p.s = at; game.p.v = 11; for (const q of game.pals) q.s = at + 16 + q.id * 11 } cars.set(game); fx.clear(); follow.s = null; $('#pts').textContent = '0'; shown.pts = 0 }
// ---- a little map of the next half kilometre, ahead is up
let dots = [], line
function map() { $('#map').innerHTML = '<svg viewBox="-38 -128 76 150"><path/><circle r="4" fill="#1f8a84"/><circle r="4" fill="#e0a31c"/><circle r="5.5" fill="#e02a1f"/></svg><span></span>'; dots = all('#map circle'); line = $('#map path') }
function drawMap(p) { const o = road.at(p.s, 0, {}), c = Math.cos(o.h), s = Math.sin(o.h), K = .27, to = (S, X) => { const q = road.at(S, X, tmp), x = q.x - o.x, z = q.z - o.z; return [(x * c + z * s) * K, (-x * s + z * c) * K] }, P = []; for (let S = Math.max(0, p.s - 60); S <= Math.min(road.len, p.s + 460); S += 12) { const q = to(S, 0); if (Math.abs(q[0]) > 44) break; P.push(q.map((v) => v.toFixed(1)).join(' ')) } line.setAttribute('d', 'M' + P.join('L')); [game.pals[0], game.pals[1], p].forEach((q, i) => { const [x, y] = to(q.s, 0); dots[i].setAttribute('cx', x.toFixed(1)); dots[i].setAttribute('cy', y.toFixed(1)); dots[i].style.display = Math.abs(x) > 42 || y < -126 || y > 18 ? 'none' : '' }); text('#map span', `${Math.max(0, (road.len - 34 - p.s) / 1000).toFixed(1)} km`) }
// ---- pages
const open = (m) => { mode = m; B.className = `${input} ${m === 'pause' || m === 'end' ? 'pause' : m}`; $('#home').hidden = m !== 'home'; $('#hud').hidden = m === 'home'; $('#menu').hidden = m !== 'pause' && m !== 'end'; pad.fresh(); keys.clear(); fingers.clear(); hint('') }
function cards() {
  $('#roads').innerHTML = ROADS.map((d) => { const b = store.best[d.id]; return `<button class="stone" data-road="${d.id}" aria-pressed="${d.id === store.road}"><span lang="ur" dir="rtl">${d.ur}</span><strong>${d.name}</strong><p>${d.about}</p><small>${b ? `${stars(b.stars)}<span style="all:unset">${num(b.pts)}</span>` : `<span style="all:unset">${(d.parts.reduce((a, p) => a + p[0], 0) / 1000).toFixed(1)} km</span>`}</small></button>` }).join('')
  $('#who').innerHTML = PEOPLE.map((p, i) => `<button data-who="${i}" aria-pressed="${i === store.who}">${p.name}</button>`).join(''); const n = pad.names; $('#with').innerHTML = `<span>${n.gas} Tuck</span><span>${n.brake} Slide</span>`
}
const focus = (b) => { if (input !== 'touch') b?.focus({ preventScroll: true }) }
async function choose(id) { if (busy) return; store.road = id; save(); all('.stone').forEach((b) => b.setAttribute('aria-pressed', b.dataset.road === id)); if (road.id === id) return; fade = 1.6; pic.mat.uniforms.uFade.value = 1; await build(id); fresh(HOME); fade = 1 }
const HOME = 130
function toHome() { open('home'); cards(); sound.hold(false); sound.music(1); fresh(HOME); fade = .9; focus($('#go')) }
async function ride() { if (busy) return; sound.start(); sound.hold(false); open('ride'); sound.music(2); fresh(); fade = .9; tips.i = store.seen ? 99 : 0; tips.t = 0; pace() }
function rest() { if (mode !== 'ride' || game.done) return; open('pause'); sound.quiet(); setTimeout(() => mode === 'pause' && sound.hold(true), 200); page('Short break', `${road.name}, ${clock(game.t)}`, false, [['on', 'Ride on', 1], ['again', 'Start again'], ['home', 'First page']]) }
function on() { sound.hold(false); open('ride'); last = 0 }
function finish() {
  const g = game, q = g.result(), old = store.best[road.id], best = !old || g.pts > old.pts; store.best[road.id] = { pts: Math.max(g.pts, old?.pts | 0), stars: Math.max(q.stars, old?.stars | 0), time: Math.min(g.t, old?.time || 1e9) }; store.seen = 1; save(); open('end'); const i = ROADS.findIndex((d) => d.id === road.id), nx = ROADS[i + 1]
  page('Chai time!', best && old ? 'Your best ride on this road so far.' : g.falls ? `You got up ${g.falls === 1 ? 'once' : g.falls + ' times'} and made it down.` : 'Down in one go, without a fall.', true, [nx ? ['next', `On to ${nx.name}`, 1] : ['again', 'Ride again', 1], ...(nx ? [['again', 'Ride again']] : []), ['home', 'First page']])
}
function page(say, sub, sum, acts) {
  const g = game; $('#say').textContent = say; $('#sub').textContent = sub; $('#sum').innerHTML = (sum ? [['Points', num(g.pts)], ['Top km/h', Math.round(kmh(g.top))], ['Time', clock(g.t)]] : [['Points', num(g.pts)], ['Top km/h', Math.round(kmh(g.top))], ['Falls', g.falls]]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
  const W = { end: 'Reach the chai stop', points: `${num(road.points)} points`, clean: 'No falls' }; $('#goals').innerHTML = g.result().goals.map(([k, y]) => `<li class="${(k === 'end' ? g.done : y) ? 'y' : ''}">${W[k]}</li>`).join('')
  $('#acts').innerHTML = acts.map(([k, t, m]) => `<button data-do="${k}"${m ? ' class="main"' : ''}>${t}</button>`).join(''); focus($('#acts .main'))
}
const DO = { on, again: () => ride(), home: toHome, async next() { const i = ROADS.findIndex((d) => d.id === road.id); await choose(ROADS[i + 1].id); ride() } }
const silent = () => all('.sound').forEach((b) => { b.classList.toggle('off', sound.off); b.setAttribute('aria-label', sound.off ? 'Sound is off' : 'Sound is on') }), flip = () => { sound.start(); sound.mute(!sound.off); silent() }
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (!b.matches('.sound')) { sound.start(); sound.event('tap') } if (b.matches('.sound')) flip(); else if (b.id === 'go') ride(); else if (b.id === 'stop') rest(); else if (b.dataset.road) choose(b.dataset.road); else if (b.dataset.who) { store.who = +b.dataset.who; save(); casting(); all('#who button').forEach((x, i) => x.setAttribute('aria-pressed', i === store.who)) } else if (b.dataset.do) DO[b.dataset.do]() })
// ---- hands. What was used last decides what the page shows
const keys = new Set(), fingers = new Map(), K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 't', KeyW: 't', Space: 's', ArrowDown: 's', KeyS: 's' }, use = (k) => { if (k !== input) { input = k; B.classList.remove('touch', 'keys', 'pad'); B.classList.add(k); if (mode === 'home') { const f = document.activeElement?.dataset?.road; cards(); if (f) focus($(`[data-road=${f}]`)) } } }
const list = () => all(mode === 'home' ? '#home button, #home footer a' : '#menu button').filter((b) => b.offsetParent), step = (d) => { const l = list(), f = l.includes(document.activeElement) ? document.activeElement : null; (f ? next(f, d, l) : mode === 'home' ? $('#go') : $('#acts .main'))?.focus({ preventScroll: true }) }
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || B.classList.contains('loading')) return; if (e.code === 'KeyM') { if (!e.repeat) flip(); return } use('keys'); if (mode === 'ride') { if (K[e.code]) { keys.add(K[e.code]); e.preventDefault() } else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) rest(); return } const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.code]; if (d) { step(d); e.preventDefault() } else if (e.code === 'Escape' && !e.repeat) { if (mode === 'pause') on(); else if (mode === 'end') toHome() } else if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !list().includes(document.activeElement)) { e.preventDefault(); (mode === 'home' ? $('#go') : $('#acts .main'))?.click() } })
addEventListener('keyup', (e) => { if (K[e.code]) keys.delete(K[e.code]) }); addEventListener('blur', () => { keys.clear(); fingers.clear() })
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'ride' && !game.done) rest(); else sound.hold(true) } else if (mode !== 'pause') sound.hold(false) })
// a finger anywhere works the nearest round button, so the thumb needs no aim
const near = (e) => { const left = e.clientX < innerWidth / 2; let b = '', d = 1e9; for (const i of all('#touch i')) { if ('lr'.includes(i.dataset.k) !== left) continue; const q = i.getBoundingClientRect(), k = Math.hypot(e.clientX - q.left - q.width / 2, (e.clientY - q.top - q.height / 2) * .6) - q.width / 2; if (k < d) { d = k; b = i.dataset.k } } return b }
const lights = () => { const on = new Set(fingers.values()); all('#touch i').forEach((i) => i.classList.toggle('on', on.has(i.dataset.k))) }
addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; use('touch'); sound.start(); if (mode === 'ride' && !e.target.closest('button')) { fingers.set(e.pointerId, near(e)); lights() } }); addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, near(e)); lights() } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (fingers.delete(e.pointerId)) lights() }); for (const n of ['contextmenu', 'gesturestart']) addEventListener(n, (e) => e.preventDefault())
function hands(dt) {
  pad.read(dt); if (pad.used) use('pad'); if (pad.lost && mode === 'ride') rest()
  if (pad.hits.includes(3)) flip()
  if (mode === 'ride') { if (pad.hits.includes(9)) return rest(); const F = new Set([...keys, ...fingers.values()]), i = game.p.in, want = (F.has('r') ? 1 : 0) - (F.has('l') ? 1 : 0) || pad.steer, k = 1 - Math.exp(-dt * (Math.abs(want) < Math.abs(i.steer) ? 14 : 8)); if (!game.done) { i.steer += (want - i.steer) * k; i.tuck = F.has('t') || pad.gas > .3 ? 1 : 0; i.slide = F.has('s') || pad.brake > .3 || pad.horn ? 1 : 0 } return }
  if (pad.go) step(pad.go); if (pad.hits.includes(0)) { sound.start(); const a = document.activeElement; (list().includes(a) ? a : mode === 'home' ? $('#go') : $('#acts .main'))?.click() } else if (pad.hits.includes(1)) { if (mode === 'pause') on(); else if (mode === 'end') toHome() } else if (pad.hits.includes(9) && mode === 'pause') on()
}
// ---- words on the way
const hint = (h) => { const t = $('#tip'); if (h) t.innerHTML = h; t.classList.toggle('on', !!h) }, tips = { i: 99, t: 0, on: 0 }
const TIPS = [[1, () => input === 'touch' ? 'Your left thumb steers' : input === 'pad' ? 'Steer with the left stick' : '<kbd>←</kbd> <kbd>→</kbd> steer'], [7, () => input === 'touch' ? 'Hold Tuck to go faster' : `Hold ${input === 'pad' ? pad.names.gas : '<kbd>↑</kbd>'} to tuck and go faster`], [13.5, () => `${input === 'touch' ? 'Press Slide' : `Press ${input === 'pad' ? pad.names.brake : '<kbd>Space</kbd>'} to slide`} ${input === 'touch' ? 'before' : 'before'} a tight bend: it slows you and gives points`], [22, () => 'Drive on the left. Close passes give points too']]
function teach() { if (tips.i < TIPS.length && game.t > TIPS[tips.i][0]) { hint(TIPS[tips.i][1]()); tips.i++; tips.on = game.t + 5 } else if (tips.on && game.t > tips.on) { hint(''); tips.on = 0 } }
const pop = (a, b) => { $('#pop').innerHTML = `<div><b>${a}</b>${b ? `<span>${b}</span>` : ''}</div>` }, NAME = { truck: 'the truck', van: 'the van', jeep: 'the jeep', bike: 'the motorbike', bus: 'the bus', goat: 'the goats', yak: 'the yaks' }, plus = (n) => ` <em>+${num(n)}</em>`
function events() { for (const e of game.ev.splice(0)) { if (mode !== 'ride') continue
  if (e.type === 'slide') { pop(e.m > 16 ? pick(SAYS.slide) : 'Slide', `${e.m} m${plus(e.pts)}`); sound.event('slide', Math.min(6, game.mul)) } else if (e.type === 'close') { pop(e.tight ? pick(SAYS.close) : 'Close pass', `Past ${NAME[e.kind]}${plus(e.pts)}`); sound.event('close'); pad.shake(.2, .6, 130); if (e.kind === 'goat') sound.event('bleat') } else if (e.type === 'past') { pop(`Past ${pals[e.id].who.name}`, plus(e.pts)); sound.event('past') } else if (e.type === 'fast') { sound.event('fast') } else if (e.type === 'fall') { pop('Gir gaye!', e.why === 'edge' ? 'Too close to the edge' : e.why === 'wall' ? 'Too close to the rock' : `Into ${NAME[e.why]}`); sound.event('fall'); pad.shake(1, .6, 350) } else if (e.type === 'end') { pop('Shabash!', 'The chai is ready'); sound.event('end'); endT = 5.2 } } }
// ---- the camera
const follow = { s: null, p: new THREE.Vector3(), h: 0, f: 62 }, eye = {}, tgt = {}, V = new THREE.Vector3(), look = new THREE.Object3D()
function camera(dt) {
  const p = game.p, tall = innerHeight > innerWidth, rush = clamp((p.v - 9) / 16, 0, 1)
  if (mode === 'home') { home += dt; const a = road.at(p.s - (innerHeight < 480 ? 5 : 3.7) + Math.sin(home * .13) * .7, p.x + 1.75 + Math.sin(home * .09) * .5, eye); cam.position.set(a.x, a.y + 1.05 + .2 * Math.sin(home * .17), a.z); road.at(p.s + 3, p.x + (tall ? -.95 : innerHeight < 480 ? .2 : .5), tgt); cam.up.set(0, 1, 0); cam.lookAt(V.set(tgt.x, tgt.y + (tall ? (innerHeight < 740 ? -.35 : .1) : innerHeight < 480 ? -.15 : .55), tgt.z)); cam.fov = tall ? 66 : 54; cam.updateProjectionMatrix(); follow.s = null; return }
  if (game.done && game.rest < 5 || mode === 'end') { follow.e = Math.min(1, (follow.e || 0) + dt * .45); const e = follow.e * follow.e * (3 - 2 * follow.e), a = road.at(p.s - 3.4, p.x - 2.0 - .8 * e, eye); V.set(a.x, a.y + 1.5, a.z); cam.position.lerp(V, 1 - Math.exp(-dt * 1.3)); road.at(p.s + 2.2, p.x + (tall ? 1.2 : -.6 ), tgt); V.set(tgt.x, tgt.y + (tall ? .2 : 1.25), tgt.z); const q = look.quaternion; look.position.copy(cam.position); look.up.set(0, 1, 0); look.lookAt(V.multiplyScalar(-1).addScaledVector(cam.position, 2)); cam.quaternion.slerp(q, 1 - Math.exp(-dt * 1.6)); return }
  follow.e = 0; const first = follow.s === null, back = 3.9 - .5 * p.tuck + .5 * rush; if (first) { follow.s = p.s; follow.x = p.x; follow.h = 0; follow.r = 0 } const k = 1 - Math.exp(-dt * 7); follow.x += (p.x - follow.x) * k; follow.h += (p.psi * .55 - follow.h) * (1 - Math.exp(-dt * 4)); follow.r += (clamp(-p.lean * .07, -.07, .07) - follow.r) * k
  const a = road.at(p.s - back, follow.x * .93 - Math.sin(follow.h) * back * .6, eye), b = road.at(p.s + 9, follow.x * .72, tgt), up = 1.95 - .28 * p.tuck; cam.position.set(a.x, a.y + up, a.z); const sh = rush * rush * .012 + (game.down ? .03 * game.down : 0); cam.position.y += Math.sin(time * 31) * sh; cam.position.x += Math.sin(time * 27) * sh
  const h = Math.atan2(b.x - a.x, a.z - b.z) + follow.h * .7, pit = Math.atan2(b.y + .95 - a.y - up, Math.hypot(b.x - a.x, b.z - a.z)); cam.rotation.set(pit + (tall ? .03 : 0), -h, follow.r, 'YXZ'); follow.f += ((tall ? 72 : 62) + 15 * rush + 3 * p.tuck - follow.f) * (first ? 1 : 1 - Math.exp(-dt * 3)); cam.fov = follow.f; cam.updateProjectionMatrix()
}
// ---- every picture
const shown = { pts: 0 }, tmp = {}
function draw(dt) {
  const p = game.p, here = road.at(p.s, p.x, tmp), a = { x: here.x, y: here.y, z: here.z, h: here.h, g: here.g, k: here.k }; me.update(p, a, dt, { down: game.down, cheer: game.done && game.rest !== undefined && game.rest < 1 ? 1 : 0 }); me.g.visible = !(game.safe > .4 && Math.sin(time * 26) > .55)
  game.pals.forEach((q, i) => { const s = pals[i]; s.g.visible = Math.abs(q.s - p.s) < 220; if (s.g.visible) s.update(q, road.at(q.s, q.x, tmp), dt, { cheer: q.v < .1 && q.s > road.len - 30 ? 1 : 0 }) })
  const sl = p.sliding ? Math.abs(Math.sin(p.beta)) * clamp(p.v / 12, 0, 1) : 0, off = Math.abs(p.x) > 4 && !game.down ? 1 : 0; fx.mark(sl > .3, a, a.h + p.psi, -p.beta); if ((sl > .25 || off) && Math.random() < dt * 48) fx.puff(a.x, a.y, a.z, .45 + sl * .4, off ? 1 : .15, .16 + .16 * sl)
  fx.update(dt, pic.buffer.height / (2 * Math.tan(cam.fov * Math.PI / 360))); cars.update(game, p.s - (mode === 'home' ? 30 : 0), dt, time); built.update(time); grow.show(p.s, small ? .75 : 1); camera(dt); const f = road.at(p.s + (mode === 'home' ? -6 : 22), 0, tmp); sk.follow(f.x, f.y, f.z)
  const rush = clamp((p.v - 15) / 10, 0, 1); pic.mat.uniforms.uRush.value = mode === 'ride' && !small ? rush * .9 : 0; fade = Math.max(0, fade - dt * 1.9); let down = 0; if (game.down) down = clamp((.42 - game.down) / .36, 0, 1); else if (game.safe > 2) down = clamp((game.safe - 2) / .4, 0, 1); pic.mat.uniforms.uFade.value = Math.max(Math.min(1, fade), mode === 'ride' ? down : 0); r.info.reset(); pic.draw()
  if (mode === 'ride') { shown.pts += (game.pts - shown.pts) * Math.min(1, dt * 12); if (Math.abs(game.pts - shown.pts) < 6) shown.pts = game.pts; text('#pts', num(Math.round(shown.pts / 10) * 10)); text('#speed b', Math.round(kmh(p.v))); const m = $('#mul'); m.classList.toggle('on', game.mul > 1); if (game.mul > 1) text('#mul', '×' + (Math.round(game.mul * 10) / 10)); $('#left').style.transform = `scaleX(${clamp(game.mulT / 7, 0, 1).toFixed(3)})`; drawMap(p) }
}
const was = {}, text = (s, v) => { if (was[s] !== v) { was[s] = v; $(s).textContent = v } }
function hear() { const p = game.p; if (mode !== 'ride') { sound.quiet(); return } let m = 0, x = 0; for (const c of game.cars) { if (c.still || !c.on) continue; const d = c.s - p.s; if (Math.abs(d) < 45) { const k = (1 - Math.abs(d) / 45) ** 2; if (k > m) { m = k; x = c.x - p.x } } if (!c.honk && c.dir < 0 && d > 0 && d < 78 && c.kind !== 'bike' || !c.honk && c.dir > 0 && d > 0 && d < 26 && c.kind === 'truck') { c.honk = true; sound.horn(c.kind, clamp((c.x - p.x) * .15, -.8, .8)) } } const roof = road.sheds.some(([a, b]) => p.s > a && p.s < b) ? 1 : 0; sound.ride(clamp(p.v / 24, 0, 1), p.sliding && !game.down ? Math.abs(Math.sin(p.beta)) * clamp(p.v / 10, 0, 1) : 0, p.tuck, Math.abs(p.x) > 4 ? 1 : 0, m, roof) }
// slower machines get a coarser picture instead of a slow one
const q = { n: 0, t: 0, good: 0 }, pace = () => { q.n = q.t = 0 }, LOW = .5
function quality(ms) { if (document.hidden || window.STILL) return; q.n++; q.t += Math.min(ms, 120); if (q.n < 40) return; const a = q.t / q.n; q.n = q.t = 0; if (a > 21 && pic.share > LOW) pic.size(Math.max(LOW, pic.share - (a > 33 ? .18 : .09))); else if (a > 26 && sk.sun.shadow.mapSize.x > 1024) sk.fine(1024); else if (a > 30 && pic.glow) pic.glow = false; else if (a < 15 && pic.share < 1 && ++q.good > 8) { q.good = 0; pic.size(Math.min(1, pic.share + .06)) } }
let last = 0
function move(dt) { const p = game.p; if (mode === 'home') { pilot(p, road, game.lane(p, -1.7), .9); if (p.s > road.len - 90) { fresh(HOME); fade = 1 } } else if (mode === 'ride') teach(); for (let n = Math.ceil(dt * 60 - 1e-6), i = 0; i < n; i++) game.step(dt / n); events(); if (mode === 'ride' && game.done && (endT -= dt) <= 0) finish() }
function frame(t) { requestAnimationFrame(frame); const ms = last ? t - last : 16; last = t; if (busy || window.STILL) return; const dt = clamp(ms / 1000, .001, .05); hands(dt); if (mode !== 'pause') { time += dt; if (mode !== 'end') move(dt) } hear(); if (mode !== 'pause' || !frame.held) draw(mode === 'pause' ? 0 : dt); frame.held = mode === 'pause'; quality(ms) }
addEventListener('resize', () => { pic.size(); frame.held = false })
// ---- begin
await Promise.all([document.fonts.load('40px Rakkas', 'ڈھلان'), document.fonts.load('700 40px "Baloo 2"', 'Chai')]).catch(() => {})
let n = 0; await photos(!small, () => bar(.05 + .5 * Math.min(1, ++n / 16))); bar(.55); D = await body(); art = await paint(); art.anisotropy = 8; am = artMat(art); bar(.62); people = PEOPLE.map((_, i) => new Skater(D, i, am)); fx = new Fx(sc); cars = new Cars(sc, art); await breath(); await build(store.road); bar(.95); pic.size(small ? .85 : 1); casting(); cards(); silent(); fresh(HOME); await breath(); draw(.016); open('home'); focus($('#go')); last = 0
window.G = { sc, get game() { return game }, get mode() { return mode }, pic, r, cam, sound, draw, move, choose, ride, finish, toHome, get road() { return road }, pilot }; window.READY = 1; requestAnimationFrame(frame)
