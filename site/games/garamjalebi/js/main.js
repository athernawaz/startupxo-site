// GARAM JALEBI. Picture, camera, controls and screens. The rules live in ride.js, the way in route.js
import * as THREE from 'three'
import * as K from './route.js'
import { Ride, SWEETS } from './ride.js'
import { pilot } from './pilot.js'
import { TRIPS } from './traffic.js'
import { Kit, S, U, photos, solid, air } from './kit.js'
import { sky, land, LOOK } from './land.js'
import { plants, amb } from './plants.js'
import { places, board } from './places.js'
import { bodies, rideman, Movers, shade } from './movers.js'
import { wheel, frame, front, tray, WR, BACK, FRONT } from './bike.js'
import { Fx } from './fx.js'
import { Sound } from './sound.js'
import { Picture } from './picture.js'

const $ = (q) => document.querySelector(q), Q = new URLSearchParams(location.search), BOT = Q.has('bot'), MAN = Q.has('man'), TOUCH = matchMedia('(pointer: coarse)').matches || Q.has('touch')
let steps = 0; const tick = () => { steps++; $('#load i').style.width = Math.min(100, steps / 17 * 100) + '%' }
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z"/></svg>'
const save = (() => { try { return JSON.parse(localStorage.getItem('garam-jalebi')) || {} } catch { return {} } })(); save.stars ||= [0, 0, 0]
const keep = () => { try { localStorage.setItem('garam-jalebi', JSON.stringify(save)) } catch { } }

const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .12, 2600), picture = new Picture(renderer, scene, camera, TOUCH ? 2 : 1.5), sound = new Sound()
$('#mute').classList.toggle('off', sound.off)
try { await main() } catch (e) { console.error(e); $('#say').textContent = 'The game could not start here. Reload the page, or try a newer browser.'; $('#load').hidden = true }

async function main() {
  const keepG = {}, keepF = {}, big = !TOUCH && renderer.capabilities.maxTextureSize >= 8192, font = document.fonts.load('40px Rakkas', 'گرم Aa').catch(() => {}); await Promise.all([photos(big, tick), font]); tick()
  const sk = await sky(scene, renderer, tick), ld = land(scene, renderer); tick(); await 0; const pl = await plants(scene, tick), B = await bodies(); tick(); Kit.q = .32; for (const c of ['#a5120f', '#1c1b1a', '#1d3f8f']) { keepG[c] = frame(c, { lite: true }); keepF[c] = front(c) } const pw = wheel(WR, { spokes: 12, lugs: 0 }); Kit.q = .62; const town = places(scene, board(), [(c) => keepG[c], (c) => keepF[c], pw]); Kit.q = 1; tick()
  const movers = new Movers(scene, B, town.pm), fx = new Fx(scene)
  // ---- the bike and the rider
  const bike = new THREE.Group(), man = new THREE.Group(), body = new THREE.Group(), fork = new THREE.Group(); bike.rotation.order = man.rotation.order = 'YXZ'; const part = (g, to) => { const m = new THREE.Mesh(g, solid); m.castShadow = m.receiveShadow = true; to.add(m); return m }
  part(frame(), body); part(front(), fork); const tr = new THREE.Group(); part(tray(), tr); body.add(tr); bike.add(body, fork); const w0 = part(wheel(), bike), w1 = part(wheel(), bike); w0.position.set(0, WR, FRONT); w1.position.set(0, WR, BACK); const mk = new Kit(); rideman(mk, B, { kurta: '#8c9ea6', pants: '#8c9ea6', vest: '#33241a', helmet: '#8c1a14' }); const inner = new THREE.Group(); part(mk.build(), inner); man.add(inner); scene.add(bike, man); const under = shade(.42, 1.15); scene.add(under)
  const lamp = new THREE.SpotLight(0xffe2b0, 0, 60, .5, .7, 1.2); scene.add(lamp, lamp.target)
  // the scarf in the wind
  const SC = 11, sg = new THREE.PlaneGeometry(1, 1, SC, 2), sm = air(new THREE.MeshStandardMaterial({ color: 0xc0541a, roughness: .95, side: THREE.DoubleSide })); sm.name = 'scarf'; const scarf = new THREE.Mesh(sg, sm); scarf.castShadow = true; scarf.frustumCulled = false; scene.add(scarf); const joint = Array.from({ length: SC + 1 }, () => new THREE.Vector3())

  let mode = 'menu', trip = 0, time = 0, shake = 0, note = 0, snap = true, camH = 0, camY = 0, fov = 60, lastSweets = SWEETS, seen = 0, tour = 0
  const R = new Ride(event), r = R.r, eye = new THREE.Vector3(), aim = new THREE.Vector3(), tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), tum = { p: new THREE.Vector3(), v: new THREE.Vector3(), a: 0, w: 0 }
  const say = (t) => { const n = $('#note'); n.textContent = t; n.classList.add('on'); note = 1.7 }
  const WHY = { hole: 'Pothole', bump: 'Slow down for the speed breaker', land: 'Hard landing', brush: 'Too close', wall: 'Scraped', traffic: 'Ouch', splash: 'Into the canal' }
  function event(k, a) {
    sound.event(k, a)
    if (k === 'lose') { fx.drop(a.n, bike, r.vx, r.vz); say(`${WHY[a.why] || 'Careful'}, ${a.n} jalebi lost`) }
    if (k === 'jolt') { shake = Math.max(shake, .35 * a); const d = [.55, .46, .34]; fx.burst(6, r.x, r.y + .1, r.z, 1.4, { c: d, a: .25, r0: .1, r1: .7, life: .8 }) }
    if (k === 'land') { shake = Math.min(1, a * .12); fx.burst(16, r.x, r.y + .1, r.z, 2.6, { c: [.62, .52, .38], a: .32, r0: .15, r1: 1.1, life: 1.1 }) }
    if (k === 'crash') { shake = 1; tumble(); fx.burst(26, r.x, r.y + .3, r.z, 3.4, { c: [.62, .52, .38], a: .4, r0: .2, r1: 1.4, life: 1.5 }) }
    if (k === 'splash') { shake = .7; tumble(); fx.burst(46, r.x, K.WATER + .1, r.z, 7, { c: [.62, .6, .5], a: .6, r0: .08, r1: .5, life: 1.1, g: 9, drag: .4 }) }
    if (k === 'cluck') fx.burst(14, r.x, r.y + .4, r.z, 2.2, { c: [.75, .6, .45], a: .8, r0: .03, r1: .05, life: 1.3, g: 1.5 })
    if (k === 'scrape') fx.burst(8, r.x, r.y + .6, r.z, 1.6, { c: [.6, .5, .4], a: .3, r0: .1, r1: .5, life: .7 })
    if (k === 'close' && ++seen % 2) say('Close one')
    if (k === 'up') snap = true
    if (k === 'finish') { say('Home'); setTimeout(end, MAN ? 0 : 2600) }
  }
  function tumble() { man.getWorldPosition(tum.p); tum.v.set(r.vx * .75, 2.4, r.vz * .75); tum.a = 0; tum.w = 5.5 }
  function begin(n) { trip = n; R.start(n); movers.prepare(R.traffic); fx.fill(tr, SWEETS); set(n); mode = 'play'; snap = true; lastSweets = SWEETS; document.body.className = 'play'; $('#hud').hidden = false; $('#touch').hidden = !TOUCH || BOT; $('#menu').hidden = true; $('#sweets').innerHTML = `<svg viewBox="-12 -12 24 24"><path d="M0 0c2-2 4 0 3 3s-6 3-7-1 3-8 7-7 7 5 6 9-6 7-10 5"/></svg><b>${SWEETS}</b>`; sound.start(); if (!save.told && !BOT) { say(TOUCH ? 'Slide your left thumb to steer' : 'Hold ↑ to ride, ← → to steer'); note = 5; save.told = 1; keep() } }
  function set(n) { sk.set(n); ld.set(n, sk); town.set(n); const l = LOOK[n]; amb.value.set([0x34301f, 0x382a20, 0x3a3630][n]).multiplyScalar([.55, .6, .8][n]); picture.mat.uniforms.uLight.value = l.expo; lamp.power = 1; lamp.intensity = [0, 30, 60][n]; fx.light.value.copy(sk.sun.color).multiplyScalar([1.7, 1.15, .95][n]) }
  // ---- screens
  function menu(text, resume) {
    document.body.className = 'menu'; $('#menu').hidden = false; $('#touch').hidden = true; $('#hud').hidden = true; $('#load').hidden = true; if (text) $('#say').textContent = text; const t = $('#trips'); t.hidden = false; t.innerHTML = ''
    if (resume) { const b = document.createElement('button'); b.className = 'go'; b.textContent = 'Ride on'; b.onclick = resume; t.append(b) }
    TRIPS.forEach((q, i) => { const open = i === 0 || save.stars[i] > 0 || save.stars[i - 1] > 0 || Q.has('all'), b = document.createElement('button'); b.disabled = !open; b.innerHTML = `<strong>${q.name}</strong><span>${open ? q.sub + '. ' + q.about : 'Bring one trip home first.'}</span><em aria-label="${save.stars[i]} of 3 stars">${[0, 1, 2].map((s) => STAR.replace('<svg', `<svg class="${s < save.stars[i] ? 'y' : ''}"`)).join('')}</em>`; b.onclick = () => begin(i); t.append(b) })
    $('#how').hidden = false; $('#more').hidden = !/(^|\.)startupxo(\.dk|-site\.pages\.dev)$|^(localhost|127\.0\.0\.1)$/.test(location.hostname); $('#how').textContent = TOUCH ? 'The bike rides by itself. Left thumb steers, right thumb brakes and sounds the horn. Keep left.' : 'Arrow keys or WASD to ride, space for the horn, P for a break. Keep left.'; (t.querySelector('.go') || [...t.querySelectorAll('button:not(:disabled)')].pop())?.focus({ preventScroll: true })
  }
  function end() { const s = R.stars, sec = Math.round(R.time), w = R.warm; save.stars[trip] = Math.max(save.stars[trip], s); keep(); mode = 'menu'; menu(R.sweets ? `Home in ${sec} seconds with ${R.sweets} of ${SWEETS} jalebi, ${w > .38 ? 'still hot' : w > .15 ? 'still warm' : 'but cold'}.` : `Home in ${sec} seconds, and not one jalebi left.`) }
  function pause() { if (mode !== 'play' || R.done) return; mode = 'pause'; sound.hold(true); menu('A short break. Your jalebi stay as warm as they are.', () => { mode = 'play'; sound.hold(false); document.body.className = 'play'; $('#menu').hidden = true; $('#hud').hidden = false; $('#touch').hidden = !TOUCH }) }
  $('#stop').onclick = pause; $('#mute').onclick = () => { sound.mute(!sound.off); $('#mute').classList.toggle('off', sound.off); $('#mute').blur() }
  addEventListener('visibilitychange', () => { if (document.hidden && !MAN) pause() })
  // ---- controls
  const down = new Set(), MAP = { ArrowUp: 'g', KeyW: 'g', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'h', KeyH: 'h' }; let thumb = 0, brake = 0, horn = 0, pad = null
  addEventListener('keydown', (e) => { if (e.code === 'KeyP' || e.code === 'Escape') { if (mode === 'pause') $('.go')?.click(); else pause(); return } if (e.code === 'KeyM') return $('#mute').click(); const k = MAP[e.code]; if (k && mode === 'play') { down.add(k); e.preventDefault() } }); addEventListener('keyup', (e) => down.delete(MAP[e.code])); addEventListener('blur', () => down.clear())
  const P = $('#pad'), knob = $('#pad i'), move = (e) => { if (pad?.id !== e.pointerId) return; thumb = K.clamp((e.clientX - pad.x) / 58, -1, 1); if (e.clientX - pad.x > 75) pad.x = e.clientX - 75; if (e.clientX - pad.x < -75) pad.x = e.clientX + 75; knob.style.transform = `translate(${thumb * 44}px,0)` }, up = (e) => { if (pad?.id === e.pointerId) { pad = null; thumb = 0; knob.style.transform = '' } }
  P.addEventListener('pointerdown', (e) => { pad = { id: e.pointerId, x: e.clientX }; P.setPointerCapture(e.pointerId); const b = P.getBoundingClientRect(); P.style.setProperty('--x', e.clientX - b.left + 'px'); P.style.setProperty('--y', e.clientY - b.top + 'px'); e.preventDefault() }); P.addEventListener('pointermove', move); P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up)
  for (const [id, f] of [['#brake', (v) => brake = v], ['#horn', (v) => horn = v]]) { const b = $(id); b.addEventListener('pointerdown', (e) => { f(1); b.classList.add('on'); b.setPointerCapture(e.pointerId); e.preventDefault() }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { f(0); b.classList.remove('on') }) } addEventListener('contextmenu', (e) => { if (TOUCH) e.preventDefault() }); document.addEventListener('gesturestart', (e) => e.preventDefault())
  const input = () => { const k = R.keys; if (BOT) return pilot(R, +(Q.get('bot') || 1) || 1); k.steer = pad ? Math.sign(thumb) * Math.abs(thumb) ** 1.3 : (down.has('r') ? 1 : 0) - (down.has('l') ? 1 : 0); k.brake = down.has('b') || brake ? 1 : 0; k.gas = down.has('g') || (TOUCH && !k.brake) ? 1 : 0; k.horn = down.has('h') || horn ? 1 : 0 }

  // ---- one picture
  function pose(dt) {
    const bob = r.air ? 0 : Math.sin(time * 41) * .0022 * Math.min(1, r.v / 5) + Math.sin(r.s * 1.9) * .006 * Math.min(1, r.v / 12), dn = r.down ? 1 : 0; tum.k = K.mix(tum.k || 0, dn, 1 - Math.exp(-dt * 9)); if (!dn) tum.k = 0
    bike.position.set(r.x, r.y + bob, r.z); bike.rotation.set(-r.pitch, Math.PI - r.h, r.lean + tum.k * 1.32 * r.side); body.rotation.x = r.dive * .035; body.position.y = -Math.abs(r.dive) * .018; fork.position.copy(body.position); w0.rotation.x = w1.rotation.x = r.wheel; fork.rotation.y = -R.keys.steer * .05 * (1 - Math.min(1, r.v / 25))
    if (dn) { tum.v.y -= 9.81 * dt; tum.p.addScaledVector(tum.v, dt); const fl = R.why === 'splash' ? K.WATER - .9 : K.ground(tum.p.x, tum.p.z) + .12; if (tum.p.y < fl) { tum.p.y = fl; tum.v.y *= -.2; tum.v.x *= .93; tum.v.z *= .93; tum.w *= .94 } tum.a += tum.w * dt; man.position.copy(tum.p); man.rotation.set(0, Math.PI - r.h, 0); inner.position.set(0, .3, .2); inner.rotation.set(tum.a, 0, .5); inner.children[0].position.set(0, -1, .2) }
    else { man.position.copy(bike.position); man.rotation.copy(bike.rotation); inner.position.set(-r.lean * .06, -Math.abs(r.dive) * .02 - .01 + (r.air ? .05 : 0), 0); inner.rotation.set(r.dive * .05 + (r.v / 29) * .05, 0, r.lean * .1); inner.children[0].position.set(0, 0, 0) }
    // scarf: a chain that is pulled along
    const wind = 6 + r.v; man.updateWorldMatrix(true, true); tmp.set(.04, dn ? .5 : 1.46, dn ? -.2 : -.15).applyMatrix4(dn ? inner.matrixWorld : man.matrixWorld); joint[0].copy(tmp); for (let i = 1; i <= SC; i++) { const j = joint[i], a = joint[i - 1]; if (snap) j.copy(a).addScaledVector(fwd, -.07 * i); j.x += (-fwd.x * r.v * .22 + Math.sin(time * 9 - i * .7) * .45 * Math.min(1, r.v / 8)) * dt * 3; j.z += (-fwd.z * r.v * .22 + Math.cos(time * 7.4 - i * .8) * .3 * Math.min(1, r.v / 8)) * dt * 3; j.y -= dt * (1.9 - wind * .055 + Math.sin(time * 11 - i * .9) * .9 * Math.min(1, r.v / 9)); tmp.copy(j).sub(a); const L = tmp.length() || 1; j.copy(a).addScaledVector(tmp, .05 / L) }
    const p = sg.attributes.position, rx = Math.cos(r.h), rz = Math.sin(r.h); for (let i = 0; i <= SC; i++) for (let j = 0; j < 3; j++) { const w = (j - 1) * (.03 + .02 * i / SC), q = joint[i], f = Math.sin(time * 8 - i * .6) * .6; p.setXYZ(j * (SC + 1) + i, q.x + rx * w * .5, q.y + w * (.8 + .2 * f) + (j === 1 ? .012 : 0), q.z + rz * w * .5) } p.needsUpdate = true; sg.computeVertexNormals()
    // dust from the back wheel, steam from the sweets
    if (!r.down && !r.air && r.v > 5) { const off = Math.abs(r.t) - K.half(r.s) + .5, rate = off > 0 ? Math.min(1, off) * 26 * dt : 3 * dt; if (Math.random() < rate * r.v / 14) fx.puff(r.x - fwd.x * .7, r.y + .08, r.z - fwd.z * .7, { vx: r.vx * .22 + (Math.random() - .5), vz: r.vz * .22 + (Math.random() - .5), vy: .5 + Math.random() * .5, c: [.62, .52, .38], a: off > 0 ? .3 : .1, r0: .12, r1: 1.1, life: 1.5 }); if (r.slip > .4 && Math.random() < 30 * dt) fx.puff(r.x - fwd.x * .7, r.y + .1, r.z - fwd.z * .7, { vx: r.vx * .3 + (Math.random() - .5) * 2, vz: r.vz * .3 + (Math.random() - .5) * 2, vy: 2 + Math.random() * 1.5, c: [.1, .075, .05], a: .9, r0: .02, r1: .05, life: .7, g: 9, drag: .2 }) }
    if (R.sweets && R.warm > .1 && !r.down && Math.random() < dt * 15 * R.warm) { tmp.set((Math.random() - .5) * .2, 1.0, -.8 + (Math.random() - .5) * .2).applyMatrix4(bike.matrixWorld); fx.puff(tmp.x, tmp.y, tmp.z, { vx: r.vx * .82, vz: r.vz * .82, vy: .55, c: [.95, .93, .9], a: .17 * R.warm + .03, r0: .04, r1: .24, life: .85, drag: 1.1 }) }
    if (r.s < 60 && Math.random() < dt * 8) { const q = K.at(9.4, -(K.half(9) + 1.7)); fx.puff(q.x + (Math.random() - .5) * .5, 1.05, q.z + (Math.random() - .5) * .5, { vy: .7, vx: .12, c: [.95, .92, .86], a: .16, r0: .15, r1: .75, life: 2.6, drag: .4 }) }
    under.position.set(r.x, r.air || r.down ? -50 : r.y + .02, r.z); under.rotation.set(-r.pitch, Math.PI - r.h, 0, 'YXZ')
    lamp.position.set(r.x + fwd.x * .7, r.y + .85, r.z + fwd.z * .7); lamp.target.position.set(r.x + fwd.x * 12, r.y, r.z + fwd.z * 12)
  }
  function look(dt) {
    const tall = camera.aspect < 1, D = tall ? 4.5 : 3.7, H = tall ? 1.95 : 1.62; if (snap) { camH = r.h; camY = r.y } camH += Math.atan2(Math.sin(r.h - camH), Math.cos(r.h - camH)) * (1 - Math.exp(-dt * 5.5)); camY += (r.y - camY) * (1 - Math.exp(-dt * (r.air ? 5 : 11))); shake *= Math.exp(-dt * 5)
    const ah = camH + .4 * Math.atan2(Math.sin(K.heading(Math.min(K.LEN - 1, r.s + 9)) - camH), Math.cos(K.heading(Math.min(K.LEN - 1, r.s + 9)) - camH)), back = D + r.v * .022; eye.set(r.x - Math.sin(camH) * back, camY + H, r.z + Math.cos(camH) * back)
    const l = K.locate(eye.x, eye.z, r.s), m = K.room(l.s) - .1; if (Math.abs(l.t) > m) { const q = K.at(l.s, Math.sign(l.t) * m); eye.x = q.x; eye.z = q.z } eye.y = Math.max(eye.y, Math.max(K.ground(eye.x, eye.z), K.WATER) + .7)
    aim.set(r.x + Math.sin(ah) * 7, camY + (tall ? .55 : .82) + r.pitch * 2.5, r.z - Math.cos(ah) * 7); fov = K.mix(fov, (tall ? 70 : 54) + r.v * .42, 1 - Math.exp(-dt * 3)); if (snap) fov = tall ? 70 : 54
    camera.position.copy(eye); camera.position.y += Math.sin(time * 47) * shake * .05; camera.position.x += Math.sin(time * 39) * shake * .04; camera.lookAt(aim); camera.rotateZ(-r.lean * .16); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
  }
  function show(dt) { // behind the menu: the camera stands in the canal road or next to the bike
    const a = Math.sin(tour * .07) * .35 + (R.done ? -1.85 : 0); const far = R.done ? 5 : 3.4; eye.set(r.x + Math.sin(r.h + 2.35 + a) * far, r.y + (R.done ? 1.5 : 1.15), r.z - Math.cos(r.h + 2.35 + a) * far); camera.position.copy(eye); aim.set(r.x, r.y + (camera.aspect < 1 ? .1 : .85), r.z); camera.lookAt(aim); if (camera.aspect > 1) { camera.rotateY(.3) } camera.fov = camera.aspect < 1 ? 62 : 46; camera.updateProjectionMatrix(); tour += dt }
  function step(dt) {
    time += dt; U.time.value = time; fwd.set(Math.sin(r.h), 0, -Math.cos(r.h)); if (mode === 'play') { input(); R.update(dt) } else if (mode === 'menu' && R.done) { R.keys.steer = 0; R.update(dt) }
    if (mode !== 'pause') { pose(dt); movers.eyeS = r.s; movers.update(dt, time, trip === 2 ? 190 : 300); if (mode === 'play') look(dt); else show(dt); snap = false } pl.update(camera.position); sk.follow(bike.position, mode === 'play' ? fwd : tmp.set(0, 0, 0)); fx.update(mode === 'pause' ? 0 : dt, time, camera.position)
    let near = 0, moo = null; for (const o of R.traffic.items) if (o.on && !o.gone) { const d = Math.hypot(o.s - r.s, o.t - r.t); if (!KINDQUIET.has(o.kind)) near = Math.max(near, 1 - d / 28); if (d < 16 && !o.told) { o.told = true; if (o.kind === 'goat' && o.id % 2) moo = 'goat'; if (o.kind === 'buffalo') moo = 'moo' } } if (moo && mode === 'play') sound.event(moo); sound.update(dt, r, R.keys, { quiet: mode !== 'play', near: mode === 'play' ? Math.max(0, near) : 0, off: Math.abs(r.t) > K.half(r.s), fry: Math.max(0, 1 - r.s / 45), birds: r.s > 190 })
    if (mode === 'play') hud(dt); picture.draw()
  }
  const KINDQUIET = new Set(['goat', 'hen', 'buffalo', 'camel', 'cycle', 'cart', 'man']); let hs = -1, hw = -1, hp = -1
  function hud(dt) { const v = Math.round(r.v * 3.6); if (v !== hs) $('#speed b').textContent = hs = v; if (R.sweets !== lastSweets) { lastSweets = R.sweets; $('#sweets b').textContent = lastSweets; $('#sweets').classList.remove('hit'); void $('#sweets').offsetWidth; $('#sweets').classList.add('hit') } const w = Math.round(R.warm * 100); if (w !== hw) { hw = w; $('#heat i').style.width = w + '%'; $('#heat').classList.toggle('cold', w < 25) } const p = Math.round(K.clamp((r.s - K.START) / (K.FINISH - K.START), 0, 1) * 200) / 2; if (p !== hp) { hp = p; $('#way i').style.width = p + '%' } note -= dt; if (note < 0) $('#note').classList.remove('on') }
  // ---- quality: fewer pixels first, then fewer leaves
  const SH = [1, .86, .74, .62, .52]; let lvl = TOUCH ? 1 : 0, slow = 0, fine = 0, avg = 16; const level = (n) => { lvl = K.clamp(n, 0, 4); picture.size(+(Q.get('share') || SH[lvl])); pl.near = [70, 56, 44, 34, 24][lvl]; pl.crop = [210, 175, 145, 115, 90][lvl]; sk.fine(lvl < 2 ? 2048 : 1024) }
  const tune = (ms) => { avg += (Math.min(ms, 80) - avg) * .04; if (avg > 21.5) { slow += ms; fine = 0 } else { slow = 0; if (avg < 14 || (avg < 17.4 && avg > 15.8)) fine += ms } if (slow > 1100 && lvl < 4) { level(lvl + 1); slow = 0; avg = 16 } if (fine > 14000 && lvl > 0 && avg < 14) { level(lvl - 1); fine = 0 } }
  addEventListener('resize', () => { picture.size(); snap = true }); level(lvl)
  set(0); R.reset(K.zone('canal').a + 60, 0); fwd.set(Math.sin(r.h), 0, -Math.cos(r.h)); fx.fill(tr, SWEETS); movers.prepare(R.traffic); step(1 / 60); tick()
  if (!MAN) { const a = performance.now(); let n = 0; const px = new Uint8Array(4); renderer.setRenderTarget(null); while (n++ < 5) { step(1 / 60); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (n === 2) window.t0 = performance.now(); await new Promise((ok) => setTimeout(ok)) } const ms = (performance.now() - window.t0) / 3; void a; if (ms > 60) level(4); else if (ms > 38) level(3); else if (ms > 24) level(2) }
  menu(); window.G = { step, begin, play: (n = +(Q.get('trip') || 0)) => begin(n), R, r, ride: R, get mode() { return mode }, get level() { return lvl }, scene, camera, renderer, picture, K, pl, sk, set, jump: (s) => { R.reset(s, 12); snap = true }, movers, town }; window.READY = true
  let last = performance.now(); if (!MAN) renderer.setAnimationLoop(() => { const n = performance.now(), dt = n - last; last = n; if (document.hidden) return; step(Math.min(dt / 1000, .1)); if (mode === 'play') tune(dt) })
}
