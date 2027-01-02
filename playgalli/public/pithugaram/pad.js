// A GAME CONTROLLER, read through the browser. Made for the PlayStation 5 one; others with the usual layout work too.
// Copied from the shared controller code and fitted to this game: cross or R2 is the first action (a), square or L2 the second (b), left stick or arrows move (x, z).
// Circle shouts, Options is a break, triangle turns sound on or off. Menus: arrows or stick to move, cross to choose, circle to go back
{
const G = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, key = (html, name) => `<kbd${name ? ` aria-label="${name}"` : ''}>${html}</kbd>`
const SONY = { ok: key(G('M6 6l12 12M18 6L6 18'), 'Cross'), back: key(G('M12 5a7 7 0 1 0 .01 0'), 'Circle'), mute: key(G('M12 5l8 14H4z'), 'Triangle'), act: key(G('M6 6h12v12H6z'), 'Square'), move: key('L', 'Left stick'), stop: key('Options') }
const OTHER = { ok: key('A'), back: key('B'), mute: key('Y'), act: key('X'), move: key('L', 'Left stick'), stop: key('Menu') }

class Pad {
  constructor() { this.i = -1; this.on = false; this.was = []; this.hold = new Set(); this.x = this.z = this.b = 0; this.hits = []; this.go = ''; this.wait = 0; this.dir = '' }
  get names() { return this.sony ? SONY : OTHER }
  // reads the controller once per picture. used: the player did something with it now. lost: it was in use and has gone
  read(dt) {
    let all = []; try { all = [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected && p.buttons.length >= 10) } catch { }
    this.used = this.lost = false; this.hits = []; this.go = ''
    const busy = (p) => p.buttons.some((b) => b.pressed || b.value > .4) || Math.hypot(p.axes[0] || 0, p.axes[1] || 0) > .55
    let p = all.find((q) => q.index === this.i); const other = all.find((q) => q !== p && busy(q)); if (other && !(p && busy(p))) { p = other; this.was = [] }
    if (!p) { this.lost = this.on; this.i = -1; this.was = []; this.x = this.z = this.b = 0; return }
    if (p.index !== this.i) { this.i = p.index; this.sony = !/xbox|x-?input|045e|nintendo|057e/i.test(p.id) }
    this.pad = p; this.used = busy(p); const val = (n) => { const b = p.buttons[n]; return b ? b.value || (b.pressed ? 1 : 0) : 0 }, now = p.buttons.map((b, n) => val(n) > .4)
    now.forEach((v, n) => { if (v && !this.was[n]) this.hits.push(n); if (!v) this.hold.delete(n) }); this.was = now
    this.b = [2, 6].some((n) => now[n] && !this.hold.has(n)) ? 1 : 0
    const x = p.axes[0] || 0, y = p.axes[1] || 0, ax = (now[15] ? 1 : 0) - (now[14] ? 1 : 0), az = (now[13] ? 1 : 0) - (now[12] ? 1 : 0), l = Math.hypot(x, y), m = l < .16 ? 0 : Math.min(1, (l - .16) / .76) ** 1.2
    if (ax || az) { const q = Math.hypot(ax, az); this.x = ax / q; this.z = az / q } else { this.x = l ? x / l * m : 0; this.z = l ? y / l * m : 0 }
    // one step in a menu, and more while it is held
    const d = now[12] ? 'up' : now[13] ? 'down' : now[14] ? 'left' : now[15] ? 'right' : Math.max(Math.abs(x), Math.abs(y)) < .55 ? '' : Math.abs(y) >= Math.abs(x) ? y < 0 ? 'up' : 'down' : x < 0 ? 'left' : 'right'
    if (d !== this.dir) { this.dir = d; this.go = d; this.wait = .42 } else if (d && (this.wait -= dt) <= 0) { this.go = d; this.wait = .16 }
  }
  // a button that is down when the screen changes counts only after it has been let go
  fresh() { this.was.forEach((v, n) => v && this.hold.add(n)) }
  shake(strong, weak, ms) { try { this.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak, startDelay: 0 })?.catch?.(() => {}) } catch { } }
}

// the button that lies next in that direction
function next(from, dir, list) {
  if (!from) return list[0]; const a = from.getBoundingClientRect(), side = dir === 'left' || dir === 'right', sgn = dir === 'right' || dir === 'down' ? 1 : -1; let best = null, low = 1e9
  for (const b of list) { if (b === from) continue; const q = b.getBoundingClientRect(), dx = (q.left + q.right - a.left - a.right) / 2, dy = (q.top + q.bottom - a.top - a.bottom) / 2, along = (side ? dx : dy) * sgn; if (along < 6) continue; const gap = side ? Math.max(0, Math.max(a.top, q.top) - Math.min(a.bottom, q.bottom)) : Math.max(0, Math.max(a.left, q.left) - Math.min(a.right, q.right)); if (side && gap > 0) continue; const cost = along + gap * 3 + (side ? 0 : Math.abs(dx) * .05); if (cost < low) { low = cost; best = b } }
  return best || from
}
window.Pad = Pad; window.padNext = next
}
