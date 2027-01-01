// GARAM JALEBI. Picture, camera, controls and screens. The rules live in ride.js, the way in route.js
import * as THREE from 'three'
import * as K from './route.js'
import { Ride, SWEETS, GOAL, mood } from './ride.js'
import { pilot } from './pilot.js'
import { TRIPS } from './traffic.js'
import { Kit, S, U, photos, solid, air } from './kit.js'
import { sky, land, LOOK } from './land.js'
import { plants, amb } from './plants.js'
import { places, board } from './places.js'
import { city, board as cityBoard } from './city.js'
import { CityMovers } from './citymovers.js'
import { PINDS } from './stops.js'
import { bodies, rideman, Movers, shade } from './movers.js'
import { wheel, frame, front, tray, pot, WR } from './bike.js'
import { BIKES as MOTOR } from './bikes.js'
import { RIDES } from './garage.js'
import './rides.js'
import { Train } from './train.js'
import { Crowd } from './crowd.js'
import { map } from './map.js'
import { Fx } from './fx.js'
import { Sound } from './sound.js'
import { Picture } from './picture.js'
import { Pad, next } from './pad.js'

const BIKES = [...MOTOR, ...RIDES]
const $ = (q) => document.querySelector(q), Q = new URLSearchParams(location.search), BOT = Q.has('bot'), MAN = Q.has('man'); let TOUCH = matchMedia('(pointer: coarse)').matches || Q.has('touch') // changes with what the player uses, see hand()
let steps = 0; const tick = () => { steps++; $('#load i').style.width = Math.min(100, steps / 17 * 100) + '%' }
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z"/></svg>'
const save = (() => { try { return JSON.parse(localStorage.getItem('garam-jalebi')) || {} } catch { return {} } })(); save.stars ||= [0, 0, 0]; save.lahore ||= [0, 0, 0]; const won = K.CITY ? save.lahore : save.stars; save.did ||= {}; if (!BIKES[save.bike]) save.bike = 2
const keep = () => { try { localStorage.setItem('garam-jalebi', JSON.stringify(save)) } catch { } }

const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .12, 2600), picture = new Picture(renderer, scene, camera, TOUCH ? 2 : 1.5), sound = new Sound()
$('#mute').classList.toggle('off', sound.off)
try { await main() } catch (e) { console.error(e); $('#say').textContent = 'The game could not start here. Reload the page, or try a newer browser.'; $('#load').hidden = true }

async function main() {
  const keepG = {}, keepF = {}, big = !TOUCH && renderer.capabilities.maxTextureSize >= 8192, font = document.fonts.load('40px Rakkas', 'گرم Aa').catch(() => {}); await Promise.all([photos(big, tick), font]); tick()
  const sk = await sky(scene, renderer, tick), ld = land(scene, renderer); tick(); await 0; const pl = await plants(scene, tick), B = await bodies(); tick(); Kit.q = .32; for (const c of ['#a5120f', '#1c1b1a', '#1d3f8f']) { keepG[c] = frame(c, { lite: true }); keepF[c] = front(c) } const pw = wheel(WR, { spokes: 12, lugs: 0 }); Kit.q = .62; const town = (K.CITY ? city : places)(scene, K.CITY ? cityBoard() : board(), [(c) => keepG[c], (c) => keepF[c], pw]); Kit.q = 1; tick()
  const movers = new (K.CITY ? CityMovers : Movers)(scene, B, town.pm), fx = new Fx(scene), crowd = new Crowd(scene), train = new Train(scene); if (!K.CITY) { const s = K.zone('finish').a + 26, p = K.at(s, K.half(s) + 5.6), g = movers.model('car', 0); g.position.set(p.x, K.ground(p.x, p.z) + .08, p.z); g.rotation.y = Math.PI / 2 - p.h + .5; scene.add(g) } // the white car on the concrete at Sehti
  // ---- the bike and the rider
  const bike = new THREE.Group(), man = new THREE.Group(), body = new THREE.Group(), fork = new THREE.Group(); bike.rotation.order = man.rotation.order = 'YXZ'; const part = (g, to) => { const m = new THREE.Mesh(g, solid); m.castShadow = m.receiveShadow = true; to.add(m); return m }
  const bf = part(new THREE.BufferGeometry(), body), ff = part(new THREE.BufferGeometry(), fork); const tr = new THREE.Group(); part(tray(), tr); if (K.CITY) part(pot(), tr); body.add(tr); bike.add(body, fork); const w0 = part(new THREE.BufferGeometry(), bike), w1 = part(new THREE.BufferGeometry(), bike), built = []; let my = BIKES[save.bike]
  const seat = new THREE.Vector3(), load = new THREE.Vector3(), men = []; let rig = null, gait = 0
  const mount = (i) => { my = BIKES[i]; if (rig) bike.remove(rig); rig = null; const big = typeof my.make === 'string'; body.children[0].visible = fork.visible = w0.visible = w1.visible = !big; seat.set(...(my.seat || [0, 0, 0])); const [tx, ty, tz, ts] = my.tray || [0, .875, -.8, 1]; load.set(tx, ty, tz); tr.scale.setScalar(ts); tr.position.set(tx, ty - .875 * ts, tz + .8 * ts); sound.bike = my.snd || [1, 1]; sound.voice = my.voice || ''; under.scale.set(big ? my.rule.hw + .2 : .42, 1, big ? my.rule.hl + .2 : 1.15); man.visible = !my.closed; scarf.visible = !my.closed; if (men.length) inner.children[0].geometry = men[big ? 1 : 0]; if (big) { rig = built[i] ||= movers.model(my.make, 0); bike.add(rig); return } const g = built[i] ||= my.make(); bf.geometry = g[0]; ff.geometry = g[1]; w0.geometry = w1.geometry = g[2]; w0.position.set(0, my.r, my.z[1]); w1.position.set(0, my.r, my.z[0]); }; const mk = new Kit(); rideman(mk, B, { kurta: '#8c9ea6', pants: '#8c9ea6', vest: '#33241a', helmet: '#8c1a14' }); const inner = new THREE.Group(); men.push(mk.build()); { const k = new Kit(); rideman(k, B, { kurta: '#8c9ea6', pants: '#8c9ea6', vest: '#33241a', cloth: '#efe9da' }); men.push(k.build()) } part(men[0], inner); man.add(inner); scene.add(bike, man); const under = shade(.42, 1.15); scene.add(under)
  const lamp = new THREE.SpotLight(0xffe2b0, 0, 60, .5, .7, 1.2); scene.add(lamp, lamp.target)
  // the scarf in the wind
  const SC = 11, sg = new THREE.PlaneGeometry(1, 1, SC, 2), sm = air(new THREE.MeshStandardMaterial({ color: 0xc0541a, roughness: .95, side: THREE.DoubleSide })); sm.name = 'scarf'; const scarf = new THREE.Mesh(sg, sm); scarf.castShadow = true; scarf.frustumCulled = false; scene.add(scarf); const joint = Array.from({ length: SC + 1 }, () => new THREE.Vector3()); mount(save.bike)

  let mode = 'menu', trip = 0, time = 0, shake = 0, note = 0, snap = true, camH = 0, camY = 0, fov = 60, lastSweets = SWEETS, seen = 0, tour = 0, met = 0, plan = null
  const ctl = new Pad(); addEventListener('pointerdown', () => sound.ctx?.state === 'suspended' && mode === 'play' && sound.ctx.resume(), true)
  const R = new Ride(event), r = R.r, eye = new THREE.Vector3(), aim = new THREE.Vector3(), tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), tum = { p: new THREE.Vector3(), v: new THREE.Vector3(), a: 0, w: 0 }
  const say = (t) => { const n = $('#note'); n.textContent = t; n.classList.add('on'); note = 1.7 }
  // what is on the tray, and who waits for it
  const FOOD = { jalebi: ['jalebi', 'jalebi'], paye: ['naan', 'naan'], harissa: ['bowl', 'bowls'] }, food = () => R.rule.dish || 'jalebi', some = (n) => `${n} ${FOOD[food()][n === 1 ? 0 : 1]}`, WHO = K.CITY ? 'Your guests are' : 'The village is'
  const START = K.CITY ? 'Take hot naan paye or harissa to Shalimar Gardens.' : 'Bring twelve hot jalebi home before they go cold.'
  const WHY = { hole: 'Pothole', bump: 'Slow down for the speed breaker', land: 'Hard landing', brush: 'Too close', wall: 'Scraped', traffic: K.CITY ? 'Bump' : 'Ouch', splash: 'Into the canal' }
  function event(k, a) {
    sound.event(k, a); if (ctl.on) { const q = { lose: [.35, .5, 160], jolt: [.4 * a, .6 * a, 140], land: [.6, .5, 200], crash: [1, .9, 480], splash: [.9, .7, 420], scrape: [.2, .5, 120], fine: [.5, .3, 320] }[k]; if (q) ctl.shake(Math.min(1, q[0]), Math.min(1, q[1]), q[2]) }
    if (k === 'lose') { fx.drop(a.n, bike, r.vx, r.vz); say(`${WHY[a.why] || 'Careful'}, ${some(a.n)} lost`) }
    if (k === 'jolt') { shake = Math.max(shake, .35 * a); const d = [.55, .46, .34]; fx.burst(6, r.x, r.y + .1, r.z, 1.4, { c: d, a: .25, r0: .1, r1: .7, life: .8 }) }
    if (k === 'land') { shake = Math.min(1, a * .12); fx.burst(16, r.x, r.y + .1, r.z, 2.6, { c: [.62, .52, .38], a: .32, r0: .15, r1: 1.1, life: 1.1 }) }
    if (k === 'crash') { shake = 1; tumble(); const q = rig ? r.hl : 0; fx.burst(rig ? 14 : 26, r.x + Math.sin(r.h) * q, r.y + .3, r.z - Math.cos(r.h) * q, 3.4, { c: [.62, .52, .38], a: .4, r0: .2, r1: 1.4, life: 1.5 }) }
    if (k === 'splash') { shake = .7; tumble(); fx.burst(46, r.x, K.WATER + .1, r.z, 7, { c: [.62, .6, .5], a: .6, r0: .08, r1: .5, life: 1.1, g: 9, drag: .4 }) }
    if (k === 'cluck') fx.burst(14, r.x, r.y + .4, r.z, 2.2, { c: [.75, .6, .45], a: .8, r0: .03, r1: .05, life: 1.3, g: 1.5 })
    if (k === 'scrape') fx.burst(8, r.x, r.y + .6, r.z, 1.6, { c: [.6, .5, .4], a: .3, r0: .1, r1: .5, life: .7 })
    if (k === 'close' && ++seen % (K.CITY ? 6 : 2) === (K.CITY ? 3 : 1)) say('Close one')
    if (k === 'up') snap = true
    if (k === 'red') say('That was red. The warden saw you'); if (k === 'fled') say('He is calling the next police post'); if (k === 'fine') { shake = .25; say(a === 1 ? 'Stopped by the traffic police: a fine' : 'Police post: a double fine') } if (k === 'go') say('Wait for green next time')
    if (k === 'finish') { crowd.gather(r); sound.crowd(mood(R.sweets)); say((K.CITY ? ['Your guests are angry', 'The food is here', 'Your guests are dancing'] : ['The village is angry', 'Home', 'The whole village is dancing'])[mood(R.sweets)]); setTimeout(end, MAN ? 0 : 2600) }
  }
  function tumble() { man.getWorldPosition(tum.p); tum.v.set(r.vx * .75, 2.4, r.vz * .75); tum.a = 0; tum.w = 5.5 }
  function begin(n) { if (resume) { resume = null; sound.hold(false) } trip = n; R.ride(my.rule); R.start(n); crowd.start(); train.start(); met = 0; movers.prepare(R.traffic); fx.fill(tr, SWEETS, R.rule.dish); set(n); mode = 'play'; snap = true; lastSweets = SWEETS; document.body.className = 'play'; $('#hud').hidden = false; $('#touch').hidden = !TOUCH || BOT; $('#menu').hidden = true; ctl.fresh(); awake(); $('#sweets').innerHTML = `<svg viewBox="-12 -12 24 24"><path d="${{ jalebi: 'M0 0c2-2 4 0 3 3s-6 3-7-1 3-8 7-7 7 5 6 9-6 7-10 5', paye: 'M-9 1a9 7.5 0 1 0 18 0a9 7.5 0 1 0-18 0M-3-1h.1M2-2h.1M4 2h.1M-1 4h.1M-5 3h.1', harissa: 'M-10-1h20c0 6-4 9-10 9s-10-3-10-9M-4-5c-1-2 1-2 0-4M3-5c-1-2 1-2 0-4' }[food()]}"/></svg><b>${SWEETS}</b>`; $('#sweets').setAttribute('aria-label', FOOD[food()][1] + ' left'); sound.start(); note = 0; tip = null }
  function set(n) { sk.set(n); ld.set(n, sk); town.set(n, my.rule.low); const l = LOOK[n]; amb.value.set([0x34301f, 0x382a20, 0x3a3630][n]).multiplyScalar([.55, .6, .8][n]); picture.mat.uniforms.uLight.value = l.expo; lamp.power = 1; lamp.intensity = [0, 30, 60][n]; fx.light.value.copy(sk.sun.color).multiplyScalar([1.7, 1.15, .95][n]) }
  // ---- screens
  const how = () => { if (ctl.on) { $('#side').hidden = true; $('#how').innerHTML = legend(true); return } $('#how').textContent = TOUCH ? K.CITY ? 'It goes by itself. Slide a thumb to steer, and brake for red lights.' : 'It goes by itself. Slide a thumb to steer, and keep left.' : `Arrow keys or WASD to ride, space for the horn, P for a break. Or touch the screen, or use a controller. ${K.CITY ? 'Stop at red.' : 'Keep left.'}`; const b = $('#side'); b.hidden = !TOUCH; b.textContent = save.left ? 'Move the brake to the right' : 'Move the brake to the left'; document.documentElement.classList.toggle('lefty', !!save.left) }
  const legend = (all) => { const n = ctl.names, li = (k, t) => `<span>${k}${t}</span>`; return `<span class="keys">${all ? li(n.ok, 'Choose') : ''}${li('<kbd>Left stick</kbd>', 'Steer')}${li(n.gas, 'Ride')}${li(n.brake, 'Brake')}${li(n.back, 'Horn')}${li(n.stop, 'Break')}${all ? li(n.mute, 'Sound') : ''}</span>` }
  let resume = null, since = 0
  // what: start (all trips), pause, end. At the end the buttons wait a moment, so a thumb that is still on the brake does not press them
  function menu(what, text) {
    document.body.className = 'menu ' + what; $('#menu').hidden = false; $('#touch').hidden = true; $('#hud').hidden = true; $('#load').hidden = true; if (text) $('#say').textContent = text; const t = $('#trips'), go = (cls, html, f) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.onclick = () => { if (what !== 'end' || performance.now() - since > 450) f() }; t.append(b); return b }; t.hidden = false; t.innerHTML = ''; since = performance.now(); $('#won').hidden = what !== 'end'
    const open = (i) => i === 0 || won[i] > 0 || won[i - 1] > 0 || Q.has('all')
    if (what === 'pause' || (what === 'start' && resume)) go('go', 'Ride on', resume)
    if (what === 'end' && trip < 2 && open(trip + 1)) go('go', `Next trip: ${TRIPS[trip + 1].name}`, () => begin(trip + 1))
    if (what !== 'start') { go(what === 'end' && trip === 2 ? 'go' : 'alt', what === 'end' ? 'Ride again' : 'Start again', () => begin(trip)); go('alt', 'All trips', () => menu('start', START)) }
    else TRIPS.forEach((q, i) => { const b = go('', `<strong>${q.name}</strong><span>${q.sub}. ${open(i) ? q.about : `Finish ${TRIPS[i - 1].name} first.`}</span>${open(i) ? `<em aria-label="${won[i]} of 3 stars">${stars(won[i])}</em>` : ''}`, () => begin(i)); b.disabled = !open(i) })
    if (what === 'start' && !resume) { const g = document.createElement('div'); g.id = 'tracks'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Where to ride'); for (const [id, ur, en] of [['village', 'گاؤں', 'Village'], ['lahore', 'لاہور', 'Lahore']]) { const b = document.createElement('button'), on = K.CITY === (id === 'lahore'); b.innerHTML = `<b lang="ur" dir="rtl">${ur}</b>${en}`; b.setAttribute('aria-pressed', on); b.onclick = () => { if (on) return; save.track = id; keep(); $('#say').textContent = 'On the way...'; const u = new URL(location); u.searchParams.set('track', id); location.replace(u) }; g.append(b) }
      const f = document.createElement('div'); f.id = 'bikes'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'What you ride'); const p = document.createElement('p'); p.setAttribute('aria-live', 'polite'); const pick = (i) => { save.bike = i; keep(); mount(i); [...f.children].forEach((b, j) => b.setAttribute?.('aria-pressed', j === i)); p.removeAttribute('aria-pressed'); p.textContent = BIKES[i].about }; BIKES.forEach((q, i) => { const b = document.createElement('button'); b.textContent = q.name; if (/\d/.test(q.name)) b.setAttribute('aria-label', q.name + ' motorbike'); b.onclick = () => pick(i); f.append(b) }); f.append(p); t.prepend(g, f); pick(save.bike) }
    $('#route').hidden = what === 'end'; if (what !== 'end') { plan ||= map(true); if (!plan.el.isConnected) $('#route').append(plan.el); plan.at(what === 'pause' || resume ? r.s : K.START) }
    how(); $('#how').hidden = false; $('#more').hidden = !/(^|\.)startupxo(\.dk|-site\.pages\.dev)$|^(localhost|127\.0\.0\.1)$/.test(location.hostname); $('#menu').scrollTop = 0; (t.querySelector('.go') || [...t.querySelectorAll(':scope > button:not(:disabled)')].pop())?.focus({ preventScroll: true })
  }
  const stars = (n) => [0, 1, 2].map((s) => STAR.replace('<svg', `<svg class="${s < n ? 'y' : ''}"`)).join('')
  function end() {
    const s = R.stars, sec = Math.round(R.time), w = R.warm; won[trip] = Math.max(won[trip], s); keep(); mode = 'menu'; resume = null; $('#won').innerHTML = stars(s); $('#won').setAttribute('aria-label', `${s} of 3 stars`)
    const got = R.sweets ? `${K.CITY ? 'There' : 'Home'} in ${sec} seconds with ${R.sweets} of ${SWEETS} ${FOOD[food()][1]}, ${w > .38 ? 'still hot' : w > .15 ? 'still warm' : 'but cold'}.` : `${K.CITY ? 'There' : 'Home'} in ${sec} seconds.`, [n, f] = GOAL[s] || [], fines = R.police?.fines || 0; menu('end', [R.sweets ? `${WHO} angry. ` : `An empty tray! ${WHO} angry. `, '', K.CITY ? 'Your guests are dancing! ' : 'The whole village is dancing! '][mood(R.sweets)] + got + (fines ? ` The traffic police fined you ${['', 'once', 'twice', 'three times'][fines] || fines + ' times'}. For three stars, stop at every red light.` : n ? ` For ${s + 1} stars, bring ${n} home within ${Math.floor(R.rule.warm * f)} seconds.` : ''))
  }
  function pause() { if (mode !== 'play' || R.done) return; mode = 'pause'; sound.hold(true); resume = () => { resume = null; mode = 'play'; sound.hold(false); document.body.className = 'play'; ctl.fresh(); awake(); $('#menu').hidden = true; $('#hud').hidden = false; $('#touch').hidden = !TOUCH }; menu('pause', 'A short break. Nothing gets cold.') }
  // touch or keys: the last one used decides, so a laptop with a touchscreen has both
  function hand(t) { if ((TOUCH === t && !ctl.on) || BOT) return; ctl.on = false; document.body.parentNode.classList.remove('pad'); $('#keys').hidden = true; TOUCH = t; tip = null; $('#touch').hidden = !t || mode !== 'play'; if (mode !== 'play') how() }
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') hand(true) }, true)
  // a game controller takes over at its first button, and gives back when it goes
  function gamepad(dt) {
    ctl.read(dt); if (BOT) return; if (ctl.lost) { hand(matchMedia('(pointer: coarse)').matches); if (mode === 'play' && !R.done) { pause(); $('#say').textContent = 'The controller is gone. Connect it again, or ride on without it.' } return }
    if (ctl.used && !ctl.on) { ctl.on = true; TOUCH = false; tip = null; document.body.parentNode.classList.add('pad'); $('#touch').hidden = true; $('#keys').innerHTML = legend(false); if (mode !== 'play') { how(); ctl.fresh(); if (!$('#menu').contains(document.activeElement)) focusable()[0]?.focus() } else awake(); if (mode !== 'play') return }
    if (!ctl.on) return; const hit = (n) => ctl.hits.includes(n); if (hit(3)) $('#mute').click()
    if (mode === 'play') { $('#keys').hidden = R.done || r.s > K.START + 130; if (hit(9)) pause(); return }
    if ((hit(9) || hit(1)) && resume) return resume(); const list = focusable(), at = list.includes(document.activeElement) ? document.activeElement : null
    if (hit(0) || (hit(9) && !resume)) { at?.click(); return } if (ctl.go) { const b = next(at, ctl.go, list); b?.focus(); b?.scrollIntoView({ block: 'nearest' }) }
  }
  const focusable = () => [...document.querySelectorAll('#trips button:not(:disabled)')]
  // the phone or computer must not go to sleep while only the controller is used
  let lock = null; function awake() { if (!ctl.on || lock || !navigator.wakeLock) return; lock = navigator.wakeLock.request('screen').then((l) => { l.addEventListener('release', () => { lock = null }) }).catch(() => { lock = null }) }
  $('#side').onclick = () => { save.left = !save.left; keep(); how() }
  $('#stop').onclick = pause; $('#mute').onclick = () => { sound.mute(!sound.off); $('#mute').classList.toggle('off', sound.off); if (document.activeElement === $('#mute')) $('#mute').blur() }
  addEventListener('visibilitychange', () => { if (document.hidden && !MAN) pause() })
  // ---- controls
  const down = new Set(), MAP = { ArrowUp: 'g', KeyW: 'g', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'h', KeyH: 'h' }; let thumb = 0, brake = 0, horn = 0, pad = null
  addEventListener('keydown', (e) => { if (e.code === 'KeyP' || e.code === 'Escape') { if (mode === 'pause') resume(); else pause(); return } if (e.code === 'KeyM') return $('#mute').click(); const k = MAP[e.code]; if (k && mode === 'play') { hand(false); down.add(k); e.preventDefault() } }); addEventListener('keyup', (e) => down.delete(MAP[e.code])); addEventListener('blur', () => down.clear())
  const P = $('#pad'), knob = $('#pad i'), move = (e) => { if (pad?.id !== e.pointerId) return; thumb = K.clamp((e.clientX - pad.x) / 58, -1, 1); if (e.clientX - pad.x > 75) pad.x = e.clientX - 75; if (e.clientX - pad.x < -75) pad.x = e.clientX + 75; knob.style.transform = `translate(${thumb * 44}px,0)` }, up = (e) => { if (pad?.id === e.pointerId) { pad = null; thumb = 0; knob.style.transform = ''; P.style.removeProperty('--x'); P.style.removeProperty('--y') } }
  P.addEventListener('pointerdown', (e) => { e.preventDefault(); if (pad) return; pad = { id: e.pointerId, x: e.clientX }; P.setPointerCapture(e.pointerId); const b = P.getBoundingClientRect(); P.style.setProperty('--x', e.clientX - b.left + 'px'); P.style.setProperty('--y', e.clientY - b.top + 'px') }); P.addEventListener('pointermove', move); P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up)
  for (const [id, f] of [['#brake', (v) => brake = v], ['#horn', (v) => horn = v]]) { const b = $(id); b.addEventListener('pointerdown', (e) => { f(1); b.classList.add('on'); b.setPointerCapture(e.pointerId); e.preventDefault() }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { f(0); b.classList.remove('on') }) } addEventListener('contextmenu', (e) => { if (TOUCH) e.preventDefault() }); document.addEventListener('gesturestart', (e) => e.preventDefault())
  const input = () => { const k = R.keys; if (BOT) return pilot(R, +(Q.get('bot') || 1) || 1); if (ctl.on) { k.steer = ctl.steer; k.brake = ctl.brake; k.gas = ctl.brake ? 0 : ctl.gas; k.horn = ctl.horn; return } k.steer = pad ? Math.sign(thumb) * Math.abs(thumb) ** 1.3 : (down.has('r') ? 1 : 0) - (down.has('l') ? 1 : 0); k.brake = down.has('b') || brake ? 1 : 0; k.gas = down.has('g') || (TOUCH && !k.brake) ? 1 : 0; k.horn = down.has('h') || horn ? 1 : 0 }
  // hints stay until the player has done it once
  let tip = null; const done = (n) => { if (!save.did[n]) { save.did[n] = 1; keep() } }
  function hints() { const h = ctl.on ? 'p' : TOUCH ? 't' : 'k', k = R.keys; if (BOT || R.done) return; if (k.gas && Math.abs(k.steer) > .3) done(h + 1); if (k.brake) done(h + 2); const n = !save.did[h + 1] ? h + 1 : !save.did[h + 2] && r.s > 45 ? h + 2 : ''; if (n !== tip) { tip = n; $('#touch').dataset.tip = n } if (note < 0) { const e = $('#note'); if (!n && ctl.on && sound.ctx?.state === 'suspended' && r.s < 90) { e.textContent = 'For sound, click or touch the screen once'; e.classList.add('on'); return } if (n) e.textContent = { p1: `Hold ${ctl.sony ? 'R2' : 'RT'} to ride, left stick to steer`, p2: `Hold ${ctl.sony ? 'L2' : 'LT'} to brake before bumps and sharp turns`, t1: 'Slide a thumb left or right to steer', t2: 'Hold Brake before bumps and sharp turns', k1: 'Hold ↑ to ride, ← → to steer', k2: 'Hold ↓ to brake before bumps and sharp turns' }[n]; e.classList.toggle('on', !!n) } }

  // ---- one picture
  function pose(dt) {
    const bob = r.air ? 0 : Math.sin(time * 41) * .0022 * Math.min(1, r.v / 5) + Math.sin(r.s * 1.9) * .006 * Math.min(1, r.v / 12), dn = r.down ? 1 : 0; tum.k = K.mix(tum.k || 0, dn, 1 - Math.exp(-dt * 9)); if (!dn) tum.k = 0
    bike.position.set(r.x, r.y + bob, r.z); bike.rotation.set(-r.pitch, Math.PI - r.h, (rig ? r.lean * my.roll + tum.k * Math.exp(-(tum.w2 || 0) * 3) * Math.sin((tum.w2 || 0) * 15) * .16 * r.side : r.lean + tum.k * 1.32 * r.side)); tum.w2 = dn ? (tum.w2 || 0) + dt : 0; if (rig) drive(dt); body.rotation.x = r.dive * .035; body.position.y = -Math.abs(r.dive) * .018; fork.position.copy(body.position); w0.rotation.x = w1.rotation.x = r.wheel * .31 / my.r; fork.rotation.y = -R.keys.steer * .05 * (1 - Math.min(1, r.v / 25))
    if (dn && !rig) { tum.v.y -= 9.81 * dt; tum.p.addScaledVector(tum.v, dt); const fl = R.why === 'splash' ? K.WATER - .9 : K.ground(tum.p.x, tum.p.z) + .12; if (tum.p.y < fl) { tum.p.y = fl; tum.v.y *= -.2; tum.v.x *= .93; tum.v.z *= .93; tum.w *= .94 } tum.a += tum.w * dt; man.position.copy(tum.p); man.rotation.set(0, Math.PI - r.h, 0); inner.position.set(0, .3, .2); inner.rotation.set(tum.a, 0, .5); inner.children[0].position.set(0, -1, .2) }
    else if (rig) { man.position.copy(bike.position); man.rotation.copy(bike.rotation); inner.position.copy(seat); inner.position.y += rig.body.position.y; inner.rotation.set(my.voice ? 0 : .02, 0, 0); inner.children[0].position.set(0, 0, 0) }
    else { man.position.copy(bike.position); man.rotation.copy(bike.rotation); inner.position.set(-r.lean * .06, -Math.abs(r.dive) * .02 - .01 + (r.air ? .05 : 0), 0); inner.rotation.set(r.dive * .05 + (r.v / 29) * .05, 0, r.lean * .1); inner.children[0].position.set(0, 0, 0) }
    if (my.smoke && mode === 'play' && !r.down && Math.random() < dt * (R.keys.gas ? 26 : 7)) { tmp.set(...(my.smoke.length ? my.smoke : [-.145, .335, -1.0])).applyMatrix4(bike.matrixWorld); fx.puff(tmp.x, tmp.y, tmp.z, { vx: r.vx * .6, vz: r.vz * .6, vy: .3, c: [.6, .64, .72], a: .2, r0: .03, r1: .4, life: .9, drag: 1.4 }) }
    // scarf: a chain that is pulled along
    const wind = 6 + r.v; man.updateWorldMatrix(true, true); const off = dn && !rig; tmp.set(.04, off ? .5 : 1.46, off ? -.2 : -.15); if (rig) tmp.add(seat); tmp.applyMatrix4(off ? inner.matrixWorld : man.matrixWorld); joint[0].copy(tmp); for (let i = 1; i <= SC; i++) { const j = joint[i], a = joint[i - 1]; if (snap) j.copy(a).addScaledVector(fwd, -.07 * i); j.x += (-fwd.x * r.v * .22 + Math.sin(time * 9 - i * .7) * .45 * Math.min(1, r.v / 8)) * dt * 3; j.z += (-fwd.z * r.v * .22 + Math.cos(time * 7.4 - i * .8) * .3 * Math.min(1, r.v / 8)) * dt * 3; j.y -= dt * (1.9 - wind * .055 + Math.sin(time * 11 - i * .9) * .9 * Math.min(1, r.v / 9)); tmp.copy(j).sub(a); const L = tmp.length() || 1; j.copy(a).addScaledVector(tmp, .05 / L) }
    const p = sg.attributes.position, rx = Math.cos(r.h), rz = Math.sin(r.h); for (let i = 0; i <= SC; i++) for (let j = 0; j < 3; j++) { const w = (j - 1) * (.03 + .02 * i / SC), q = joint[i], f = Math.sin(time * 8 - i * .6) * .6; p.setXYZ(j * (SC + 1) + i, q.x + rx * w * .5, q.y + w * (.8 + .2 * f) + (j === 1 ? .012 : 0), q.z + rz * w * .5) } p.needsUpdate = true; sg.computeVertexNormals()
    // dust from the back wheel, steam from the sweets
    const tail = rig ? 1 : .7; if (!r.down && !r.air && r.v > 5) { const off = Math.abs(r.t) + r.hw - .3 - K.half(r.s) + .5, rate = off > 0 ? Math.min(1, off) * 26 * dt : 3 * dt; if (Math.random() < rate * r.v / 14) fx.puff(r.x - fwd.x * tail, r.y + .08, r.z - fwd.z * tail, { vx: r.vx * .22 + (Math.random() - .5), vz: r.vz * .22 + (Math.random() - .5), vy: .5 + Math.random() * .5, c: [.62, .52, .38], a: off > 0 ? .3 : .1, r0: .12, r1: 1.1, life: 1.5 }); if (r.slip > .4 && Math.random() < 30 * dt) fx.puff(r.x - fwd.x * tail, r.y + .1, r.z - fwd.z * tail, { vx: r.vx * .3 + (Math.random() - .5) * 2, vz: r.vz * .3 + (Math.random() - .5) * 2, vy: 2 + Math.random() * 1.5, c: [.1, .075, .05], a: .9, r0: .02, r1: .05, life: .7, g: 9, drag: .2 }) }
    if (R.sweets && R.warm > .1 && !r.down && Math.random() < dt * 15 * R.warm) { tmp.set(load.x + (Math.random() - .5) * .2, load.y + .125, load.z + (Math.random() - .5) * .2).applyMatrix4(bike.matrixWorld); fx.puff(tmp.x, tmp.y, tmp.z, { vx: r.vx * .82, vz: r.vz * .82, vy: .55, c: [.95, .93, .9], a: .17 * R.warm + .03, r0: .04, r1: .24, life: .85, drag: 1.1 }) }
    if (r.s < 60 && Math.random() < dt * 8) { const q = K.at(9.4, -(K.half(9) + 2.2)); fx.puff(q.x + (Math.random() - .5) * .5, 1.05, q.z + (Math.random() - .5) * .5, { vy: .7, vx: .12, c: [.95, .92, .86], a: .16, r0: .15, r1: .75, life: 2.6, drag: .4 }) }
    under.position.set(r.x, r.air || r.down ? -50 : r.y + .02, r.z); under.rotation.set(-r.pitch, Math.PI - r.h, 0, 'YXZ')
    lamp.position.set(r.x + fwd.x * .7, r.y + .85, r.z + fwd.z * .7); lamp.target.position.set(r.x + fwd.x * 12, r.y, r.z + fwd.z * 12)
  }
  // wheels, hooves and the small shake of a vehicle with more than two wheels
  function drive(dt) {
    const d = r.wheel * .31; for (const q of rig.wheels) q.rotation.x = d / q.r; if (rig.wheels.length === 3) rig.wheels[my.make === 'mytuk' ? 0 : 2].rotation.y = 0
    const go = Math.min(1, r.v / 1.2), fast = K.smooth(4, 11, r.v), legs = rig.legs.length; gait += dt * go * (5.5 + r.v * .95); if (legs) { const swing = (.3 + .34 * fast) * go; rig.legs.forEach((q, i) => { q.rotation.x = Math.sin(gait + K.mix(q.ph, i < 2 ? i * .7 : Math.PI + (i - 2) * .7, fast)) * swing }); const beat = Math.floor(gait / Math.PI * 2); if (beat !== rig.beat) { rig.beat = beat; if (go > .3 && !r.air && !r.down && mode === 'play') sound.hoof(beat % 4, my.voice) } }
    rig.body.position.y = legs ? Math.abs(Math.sin(gait)) * (.012 + .03 * fast) * go : .008 * Math.sin(time * 23) * (my.voice ? 0 : 1) + .012 * Math.sin(time * 5.3) * Math.min(1, r.v / 8); rig.body.rotation.x = r.dive * (legs ? .006 : .028); tr.position.y = load.y - .875 * tr.scale.y + rig.body.position.y
  }
  function look(dt) {
    const tall = camera.aspect < 1, [cd, ch] = my.cam || [3.7, 1.62], D = cd + (tall ? .8 : 0), H = ch + (tall ? .33 : 0); if (snap) { camH = r.h; camY = r.y } camH += Math.atan2(Math.sin(r.h - camH), Math.cos(r.h - camH)) * (1 - Math.exp(-dt * 5.5)); camY += (r.y - camY) * (1 - Math.exp(-dt * (r.air ? 5 : 11))); shake *= Math.exp(-dt * 5)
    const ah = camH + .4 * Math.atan2(Math.sin(K.heading(Math.min(K.LEN - 1, r.s + 9)) - camH), Math.cos(K.heading(Math.min(K.LEN - 1, r.s + 9)) - camH)), back = D + r.v * .022; eye.set(r.x - Math.sin(camH) * back, camY + H, r.z + Math.cos(camH) * back)
    const l = K.locate(eye.x, eye.z, r.s), m = K.room(l.s) - .1; if (Math.abs(l.t) > m) { const q = K.at(l.s, Math.sign(l.t) * m); eye.x = q.x; eye.z = q.z } eye.y = Math.max(eye.y, Math.max(K.ground(eye.x, eye.z, K.CITY ? { ...l, t: 0, d: 0 } : undefined), K.CITY ? -9 : K.WATER) + .7)
    aim.set(r.x + Math.sin(ah) * 7, camY + (tall ? .55 : .82) + r.pitch * 2.5, r.z - Math.cos(ah) * 7); fov = K.mix(fov, (tall ? 70 : 54) + r.v * .42, 1 - Math.exp(-dt * 3)); if (snap) fov = tall ? 70 : 54
    camera.position.copy(eye); camera.position.y += Math.sin(time * 47) * shake * .05; camera.position.x += Math.sin(time * 39) * shake * .04; camera.lookAt(aim); camera.rotateZ(-r.lean * (rig ? .05 : .16)); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
  }
  function show(dt) { // behind the menu: the camera stands in the canal road or next to the bike
    const a = Math.sin(tour * .07) * .35 + (R.done ? -1.85 : 0); const tall = camera.aspect < 1, far = (tall ? R.done ? 7 : 8.4 : R.done ? 5 : 3.4) * (rig ? 1 + my.rule.hl * .26 : 1); eye.set(r.x + Math.sin(r.h + 2.35 + a) * far, r.y + (R.done ? 1.5 : 1.15), r.z - Math.cos(r.h + 2.35 + a) * far); camera.position.copy(eye); aim.set(r.x, r.y + (tall ? R.done ? -1.6 : -3 : .85), r.z); camera.lookAt(aim); if (camera.aspect > 1) { camera.rotateY(.3) } camera.fov = camera.aspect < 1 ? 62 : 46; camera.updateProjectionMatrix(); tour += dt }
  function step(dt) {
    gamepad(dt); time += dt; U.time.value = time; fwd.set(Math.sin(r.h), 0, -Math.cos(r.h)); if (mode === 'play') { input(); R.update(dt) } else if (mode === 'menu' && R.done) { R.keys.steer = 0; R.update(dt) }
    if (mode !== 'pause') { if (mode === 'play' || R.done) { if (r.s > K.FINISH - 170) crowd.set(mood(R.sweets)); if (mode === 'play' && !met && !R.done && r.s > K.FINISH - 75) { met = 1; say(!R.sweets ? 'They have seen the empty tray' : (K.CITY ? ['They are counting what is left', 'Your guests are waiting', 'They can smell the food'] : ['They are counting your jalebi', 'Your village is waiting', 'They can smell the jalebi'])[mood(R.sweets)]) } } crowd.update(mode === 'menu' && !R.done ? 0 : dt, r, fx); pose(dt); movers.eyeS = r.s; R.traffic.train = train.busy; if (K.CITY) { town.live(R, dt, time); for (const q of town.smoke) { const d = Math.hypot(q.x - r.x, q.z - r.z); if (d < 60 && Math.random() < dt * 5) fx.puff(q.x, q.y, q.z, { vy: .8, vx: .1, c: q.c ? [.6, .58, .55] : [.95, .93, .88], a: q.c ? .2 : .16, r0: .1, r1: .7, life: 2.2, drag: .5 }) } } movers.update(dt, time, trip === 2 ? 190 : 300); train.update(dt, r, trip === 2 ? 260 : 420); if (mode === 'play') look(dt); else show(dt); snap = false } pl.update(camera.position); town.update(camera.position); sk.follow(bike.position, mode === 'play' ? fwd : tmp.set(0, 0, 0)); fx.update(mode === 'pause' ? 0 : dt, time, camera.position)
    let near = 0, moo = null; for (const o of R.traffic.items) if (o.on && !o.gone) { const d = Math.hypot(o.s - r.s, o.t - r.t); if (!KINDQUIET.has(o.kind)) near = Math.max(near, 1 - d / 28); if (d < 16 && !o.told) { o.told = true; if (o.kind === 'goat' && o.id % 2) moo = 'goat'; if (o.kind === 'buffalo') moo = 'moo' } } if (moo && mode === 'play') sound.event(moo); sound.update(dt, r, R.keys, { quiet: mode !== 'play', near: mode === 'play' ? Math.max(0, near) : 0, off: Math.abs(r.t) > K.half(r.s), fry: Math.max(0, 1 - r.s / 45), birds: K.CITY ? K.place(r.s) === 'canal' : r.s > 190, city: K.CITY ? 1 : 0 })
    if (mode === 'play') hud(dt); picture.draw()
  }
  const road = map(false); $('#way').append(road.el)
  const KINDQUIET = new Set(['goat', 'hen', 'buffalo', 'camel', 'cycle', 'cart', 'caravan', 'man']); let hs = -1, hw = -1, hp = -1, hn = null
  function hud(dt) { const v = Math.round(r.v * 3.6); if (v !== hs) $('#speed b').textContent = hs = v; if (R.sweets !== lastSweets) { lastSweets = R.sweets; $('#sweets b').textContent = lastSweets; $('#sweets').classList.remove('hit'); void $('#sweets').offsetWidth; $('#sweets').classList.add('hit') } const w = Math.round(R.warm * 100); if (w !== hw) { hw = w; $('#heat i').style.width = w + '%'; $('#heat').classList.toggle('cold', w < 25) } const p = Math.round(K.clamp((r.s - K.START) / (K.FINISH - K.START), 0, 1) * 200) / 2; if (p !== hp) { hp = p; road.at(r.s) } let q = PINDS[0]; for (const o of PINDS) if (r.s >= o.s) q = o; if (q !== hn) { hn = q; const e = $('#pind'); e.innerHTML = `<b lang="ur" dir="rtl">${q.ur}</b>${q.en}`; e.classList.remove('new'); void e.offsetWidth; e.classList.add('new') } note -= dt; hints() }
  // ---- quality: fewer pixels first, then fewer leaves
  const SH = [1, .86, .74, .62, .52]; let lvl = TOUCH ? 1 : 0, slow = 0, fine = 0, avg = 16; const level = (n) => { lvl = K.clamp(n, 0, 4); picture.size(+(Q.get('share') || SH[lvl])); pl.near = [70, 56, 44, 34, 24][lvl]; pl.crop = [210, 175, 145, 115, 90][lvl]; sk.fine(lvl < 2 ? 2048 : 1024) }
  const tune = (ms) => { avg += (Math.min(ms, 80) - avg) * .04; if (avg > 21.5) { slow += ms; fine = 0 } else { slow = 0; if (avg < 14 || (avg < 17.4 && avg > 15.8)) fine += ms } if (slow > 1100 && lvl < 4) { level(lvl + 1); slow = 0; avg = 16 } if (fine > 14000 && lvl > 0 && avg < 14) { level(lvl - 1); fine = 0 } }
  addEventListener('resize', () => { picture.size(); snap = true }); level(lvl)
  set(0); R.reset(K.CITY ? K.zone('mosque').a + 26 : K.zone('canal').a + 60, 0); fwd.set(Math.sin(r.h), 0, -Math.cos(r.h)); fx.fill(tr, SWEETS, R.rule.dish); movers.prepare(R.traffic); step(1 / 60); tick()
  if (!MAN) { const a = performance.now(); let n = 0; const px = new Uint8Array(4); renderer.setRenderTarget(null); while (n++ < 5) { step(1 / 60); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (n === 2) window.t0 = performance.now(); await new Promise((ok) => setTimeout(ok)) } const ms = (performance.now() - window.t0) / 3; void a; if (ms > 60) level(4); else if (ms > 38) level(3); else if (ms > 24) level(2) }
  menu('start', START); window.G = { step, begin, ride_: (i) => mount(i), play: (n = +(Q.get('trip') || 0)) => begin(n), R, r, ride: R, get mode() { return mode }, get level() { return lvl }, scene, camera, renderer, picture, K, pl, sk, set, jump: (s) => { R.reset(s, 12); snap = true }, movers, town }; window.READY = true
  let last = performance.now(); if (!MAN) renderer.setAnimationLoop(() => { const n = performance.now(), dt = n - last; last = n; if (document.hidden) return; step(Math.min(dt / 1000, .1)); if (mode === 'play') tune(dt) })
}
