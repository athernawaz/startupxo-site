// THE MUSIC of PlayGalli: our own songs (music/*.mp3, see music/credits.txt), one player for all games.
// <script src="/music.js?v=1" data-songs="mela,boliyan" data-buttons=".sound"></script> before the game's own scripts. The choice "no music" counts for every game.
(() => {
  const me = document.currentScript, V = '?v=1', KEY = 'playgalli-music', NAMES = { mela: 'Mela', baraat: 'Baraat', route: 'Route 11½', bhaag: 'Bhaag', pahaar: 'Pahaar', raat: 'Purani Raat', frame: 'Last Frame', boliyan: 'Boliyan', gali: 'Gali Pop' }
  let songs = me.dataset.songs.split(','), i = 0, want = false, held = false, mute = false, none = false, level = 1, vol = 1, rate = 1, a = null, c = null, g = null, bad = 0, stop = 0, wait = 0
  try { none = localStorage.getItem(KEY) === '0' } catch { }
  const on = () => want && !held && !mute && !none && !document.hidden, loud = () => [0, .5, .3][level] * vol
  function make() {
    if (a) return; a = new Audio(); a.preload = 'none'; a.preservesPitch = true; a.addEventListener('ended', () => { i++; load(); go() }); a.addEventListener('playing', () => { bad = 0 })
    a.addEventListener('error', () => { if (++bad < songs.length) { i++; load(); go() } }) // a song that does not load is passed over, and the game goes on without music
    const A = window.AudioContext || window.webkitAudioContext; if (A) { c = new A(); g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(a).connect(g).connect(c.destination) } load()
  }
  function load() { const k = songs[i % songs.length]; a.src = `/music/${k}.mp3${V}`; a.playbackRate = a.defaultPlaybackRate = rate; try { navigator.mediaSession.metadata = new MediaMetadata({ title: NAMES[k] || k, artist: 'PlayGalli' }) } catch { } }
  function go() { // brings the sound in line with what is wanted
    clearTimeout(stop); if (!a) { if (!on()) return; make() }
    if (on()) { if (c && c.state !== 'running') c.resume().catch(() => { }); if (a.paused && bad < songs.length) a.play().catch(() => { }); fade(loud(), .35) } else { fade(0, .06); stop = setTimeout(() => a.pause(), 260) }
  }
  function fade(v, t) { if (g) g.gain.setTargetAtTime(v, c.currentTime, t); else a.volume = Math.min(1, v) }
  const say = (t) => { let e = document.getElementById('tunes-say'); if (!e) { e = document.createElement('div'); e.id = 'tunes-say'; e.setAttribute('role', 'status'); document.body.append(e) } e.textContent = t; e.className = 'on'; clearTimeout(wait); wait = setTimeout(() => { e.className = '' }, 1500) }
  const css = document.createElement('style'), B = me.dataset.buttons; css.textContent = `:is(${B}){position:relative}:is(${B})[data-tune=on]::after{content:'';position:absolute;right:3px;top:3px;width:17px;height:17px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M8 15V4l8-2v10.5' fill='none' stroke='%2324110a' stroke-width='5' stroke-linejoin='round'/%3E%3Ccircle cx='5.8' cy='15' r='4' fill='%2324110a'/%3E%3Ccircle cx='13.8' cy='12.8' r='4' fill='%2324110a'/%3E%3Cpath d='M8 15V4l8-2v10.5' fill='none' stroke='%23ffc42e' stroke-width='2'/%3E%3Ccircle cx='5.8' cy='15' r='2.7' fill='%23ffc42e'/%3E%3Ccircle cx='13.8' cy='12.8' r='2.7' fill='%23ffc42e'/%3E%3C/svg%3E") 50%/contain no-repeat;pointer-events:none}
#tunes-say{position:fixed;left:50%;top:calc(66px + env(safe-area-inset-top));transform:translateX(-50%);z-index:99;padding:7px 16px;border-radius:12px;background:#24110a;color:#fff3da;font-size:17px;font-weight:700;line-height:1.3;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .15s}#tunes-say.on{opacity:1}`; document.head.append(css)
  window.Tunes = {
    start() { want = true; go() }, // only from a tap, a key or a button: browsers keep the sound off before that
    songs(l) { songs = l; i = 0; if (a) { load(); go() } },
    level(k) { if (k === level) return; level = k; if (a) go() }, // 1 on the pages, 2 softer below the game
    hold(v) { v = !!v; if (v === held) return; held = v; if (a || want) go() },
    volume(v) { vol = v; if (a) go() },
    rate(r) { r = Math.round(r * 50) / 50; if (r === rate) return; rate = r; if (a) a.playbackRate = a.defaultPlaybackRate = r },
    playing: () => on(),
    // the sound button goes round: everything, no music, silence. Takes and gives back whether all sound is off
    turn(off) { if (off) { off = false; none = false } else if (none) off = true; else none = true; try { localStorage.setItem(KEY, none ? '0' : '1') } catch { } say(off ? 'All sound off' : none ? 'Music off, sounds on' : 'Music and sounds on'); this.paint(off); go(); return off },
    paint(off) { mute = !!off; for (const b of document.querySelectorAll(B)) { b.dataset.tune = mute ? 'off' : none ? 'none' : 'on'; b.setAttribute('aria-label', mute ? 'All sound is off' : none ? 'Music is off, sounds are on' : 'Music and sounds are on') } if (a) go() },
  }
  for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => { if (on() && (!a || a.paused || c && c.state !== 'running')) go() }, true)
  document.addEventListener('visibilitychange', () => { if (a) go() }); addEventListener('pagehide', () => a && a.pause())
})()
