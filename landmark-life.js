// What moves on each landmark: the helicopter of Bitexco, the fire of the Dragon Bridge, the bells of the church...
// Every place is counted from the foot of the picture, as in the map sheet. A landmark is painted in three passes:
// 'back' behind the building, 'front' over it, 'light' for what shines (once more after dark, k is how dark it is).
const landmarkLife = (() => {
  const { sin, cos, PI, floor, round, min, max, abs, hypot } = Math
  let g, base = 1
  const fade = (a) => { g.globalAlpha = base * max(0, min(1, a)) }
  const dot = (color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(round(x), round(y), w, h) }
  const mix = (a, b, k) => a + (b - a) * k
  // The part of a round of `long` seconds, from 0 to 1; and how far a stretch of it has come.
  const turn = (t, long, from = 0) => ((t / long + from) % 1 + 1) % 1
  const part = (k, a, b) => max(0, min(1, (k - a) / (b - a)))
  const ease = (k) => k * k * (3 - 2 * k)
  const luck = (n) => { const v = sin(n * 91.7) * 4375.85; return v - floor(v) }

  function stamp(rows, colors, x, y, flip) {
    x = round(x); y = round(y)
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = colors[row[flip ? row.length - 1 - i : i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1) } } })
  }
  const ball = (color, x, y, r) => { for (let j = -r; j <= r; j++) { const w = round(Math.sqrt(max(0, r * r + r * .6 - j * j))); dot(color, round(x) - w, round(y) + j, w * 2 + 1) } }
  function puff(x, y, r, a = 1) { fade(a); ball('#d5d9e4', x + 1, y + 1, r); ball('#ffffff', x, y, r) }
  function smoke(x, y, t, { n = 5, tall = 34, size = 4, speed = .3, wind = 10, a = .8 } = {}) {
    for (let i = 0; i < n; i++) { const k = turn(t, 1 / speed, i / n); puff(x + k * wind + sin(k * 6 + i) * 2, y - k * tall, round(1 + k * size), a * (1 - k) * min(1, k * 8)) }
  }
  // A thin thread of incense.
  function incense(x, y, t) { for (let i = 0; i < 26; i++) { fade(.75 * (1 - i / 26)); dot('#f4efe8', x + sin(i * .35 - t * 2.2) * i * .13, y - i, i > 13 ? 2 : 1) } }
  function spark(color, x, y, k, big = 2) { const r = round(sin(k * PI) * big); if (r > 0) { dot(color, x - r, y, r * 2 + 1); dot(color, x, y - r, 1, r * 2 + 1) } dot('#ffffff', x, y) }
  function shine(color, x, y, r, a) {
    fade(a)
    const p = g.createRadialGradient(x, y, 0, x, y, r)
    p.addColorStop(0, color + 'cc'); p.addColorStop(.4, color + '55'); p.addColorStop(1, color + '00')
    g.fillStyle = p; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  function ripple(x, y, k, r = 11) {
    fade((1 - k) * .85); g.fillStyle = '#eafcff'
    const w = 2 + k * r
    for (let i = 0; i < 30; i++) if (i % 5) g.fillRect(round(x + w * cos(i * PI / 15)), round(y + w * .5 * sin(i * PI / 15)), 1, 1)
  }
  function petals(t, colors, [x0, x1, y0, y1], n = 9, speed = .11) {
    for (let i = 0; i < n; i++) {
      const k = turn(t, 1 / speed, i / n), x = mix(x0, x1, luck(i + 3)) + sin(k * 9 + i * 2) * 5 + k * 10
      fade(sin(k * PI) * 1.6); dot(colors[i % colors.length], x, mix(y0, y1, k), sin(t * 4 + i) > 0 ? 2 : 1, 2)
    }
  }
  function flame(x, y, size, t) {
    for (const [color, s] of [['#c8322b', 1], ['#ff8a2a', .74], ['#ffe05a', .45]]) for (let i = 0; i < size * s; i++) {
      const f = i / (size * s), w = max(1, round(size * .5 * s * (1 - f) * (.75 + .5 * sin(min(1, f * 2 + .3) * PI)))), sway = sin(t * 9 + i * .6 + x) * f * 2
      dot(color, x - w / 2 + sway, y - i, w)
    }
  }
  function embers(x, y, t, n = 7, tall = 34) { for (let i = 0; i < n; i++) { const k = turn(t, 2.4, i / n); fade(1 - k); dot(i % 2 ? '#ffd75e' : '#ff8a2a', x + sin(k * 7 + i * 2) * (3 + k * 6), y - k * tall) } }

  // ---- birds. Those that circle go behind the building on the far half of their round.
  const UP = [['b.....b', 'bb...bb', '.bb.bb.', '..bbb..'], ['.......', 'bb...bb', '.bbbbb.', '...b...'], ['..bbb..', '.bbbbb.', 'bb...bb', 'b.....b']]
  const bird = (x, y, t, white = '#ffffff', edge) => { const f = UP[[0, 1, 2, 1][floor(t * 9) % 4]]; if (edge) stamp(f, { b: edge }, x, y + 1); stamp(f, { b: white }, x, y) }
  function flock(pass, t, x, y, rx, ry, n, speed = .5, white, edge = '#7d8799') {
    for (let i = 0; i < n; i++) { const a = t * speed + i * 2 * PI / n + luck(i) * .6; if ((sin(a) < 0) === (pass === 'back')) { fade(1); bird(x + cos(a) * rx - 3, y + sin(a) * ry - (i % 3) * 7 + 2 * sin(t * 2 + i), t + i * .37, white, edge) } }
  }
  // Birds that cross the picture one behind another.
  function line(t, long, y, n, white, edge) {
    const k = turn(t, long); if (k > .62) return
    for (let i = 0; i < n; i++) { const x = mix(-112, 150, k / .62) - i * 9; fade(part(x, -112, -90) * (1 - part(x, 92, 112))); bird(x, y - k * 24 + abs(i - (n - 1) / 2) * 4 + 2 * sin(t * 2 + i), t + i * .2, white, edge) }
  }
  // Out of the water and back in, with rings where it broke.
  function leap(t, long, x0, y0, x1, y1, high, rows, colors, from = 0) {
    const k = turn(t, long, from), f = part(k, .1, .24)
    if (k > .08 && k < .3) ripple(x0, y0, part(k, .08, .3)); if (k > .23 && k < .45) ripple(x1, y1, part(k, .23, .45))
    if (f <= 0 || f >= 1) return
    const x = mix(x0, x1, f), y = mix(y0, y1, f) - sin(f * PI) * high
    fade(1); stamp(rows[f < .36 ? 0 : f < .66 ? 1 : 2], colors, x - 5, y - 4, x1 < x0)
    for (let i = 0; i < 4; i++) dot('#eafcff', mix(x0, x, .5) + i * 2 - 4, y0 - sin(min(1, f * 1.6) * PI) * (5 + i * 2 % 5))
  }
  const FISH = [['.......oo.', '......oowo', '....ooooo.', 'r..oowoo..', 'rroooo....', '.rroo.....', '.rr.......'], ['..........', '...rr.....', 'r.oooooo..', 'rrowoowdo.', 'r.oooooo..', '....r.....'], ['.rr.......', '.rroo.....', 'rroooo....', 'r..oowoo..', '....ooooo.', '......oodo', '.......oo.']]
  const KOI = { o: '#ff7a2e', w: '#fff3df', r: '#e0452a', d: '#3a2130' }, SILVER = { o: '#8fb3cf', w: '#e9f5ff', r: '#5e7f9f', d: '#24324a' }
  const DOLPHIN = [['........kk..', '......kbbbk.', '.....kbbbwk.', '...kkbbbwk..', 'k.kbbbbwk...', 'kkbbbwwk....', '.kbbkk......', 'kkkk........'], ['............', '.....kk.....', '..kkkbbkkk..', '.kbbbbbbbbk.', 'kbbwwwwwbdbk', 'kkk....kkwwk', 'k........kk.'], ['kkkk........', '.kbbkk......', 'kkbbbbbk....', 'k.kbbbbbbk..', '...kwwbbbbk.', '.....kwwbdbk', '......kkwbk.', '........kk..']]
  const SEA = { k: '#28405f', b: '#5b86b5', w: '#e6f3ff', d: '#101a2c' }

  // A small flag on its pole, waving to the right.
  function pennant(x, y, pole, w, h, t, color, edge = '#2a1a33', mark) {
    fade(1); dot('#3a2130', x - 1, y - pole, 1, pole); dot('#f3e7c8', x, y - pole, 1, pole)
    for (let a = 0; a < w; a++) { const b = y - pole + 1 + round(sin(a * .55 - t * 7 + x) * min(1.4, a / 4)); dot(edge, x + 1 + a, b - 1, 1, h + 2); dot(cos(a * .55 - t * 7 + x) > .3 ? mark || color : color, x + 1 + a, b, 1, h) }
  }
  function cloud(x, y, size, a) {
    fade(a)
    for (const [dx, dy, r] of [[-1.5, .3, .6], [-.6, -.2, .9], [.5, -.35, 1], [1.5, .25, .65]]) ball('#d8e6f2', x + dx * size, y + dy * size + 2, round(r * size))
    for (const [dx, dy, r] of [[-1.5, .3, .6], [-.6, -.2, .9], [.5, -.35, 1], [1.5, .25, .65]]) ball('#ffffff', x + dx * size, y + dy * size, round(r * size))
  }
  function drift(t, long, y, size, from = 0, a = .85) { const k = turn(t, long, from); cloud(mix(-96, 96, k), y + sin(k * 9) * 3, size, a * min(1, sin(k * PI) * 2.2)) }
  // Rays that turn slowly round a holy head.
  function rays(x, y, r0, r1, t, a) {
    for (let i = 0; i < 16; i++) { const v = i * PI / 8 + t * .16, far = r1 * (i % 2 ? .72 : 1) * (.92 + .08 * sin(t * 2 + i)); for (let r = r0; r < far; r += 1) { fade(a * (1 - (r - r0) / (far - r0))); dot(i % 2 ? '#fff6c8' : '#ffd75e', x + r * cos(v), y + r * sin(v), r < far * .6 ? 2 : 1, r < far * .6 ? 2 : 1) } }
  }
  function burst(x, y, k, color, r = 24) {
    if (k <= 0 || k >= 1) return
    const f = 1 - (1 - k) ** 3
    for (let i = 0; i < 20; i++) { const a = i * PI / 10, d = f * r * (i % 2 ? .6 : 1); for (let j = 0; j < 3; j++) { fade((1 - k) * 1.5 - j * .3); dot(j ? color : '#ffffff', x + cos(a) * (d - j * 2), y + sin(a) * (d - j * 2) + k * k * 9, j ? 1 : 2, j ? 1 : 2) } }
  }
  // Rings of sound, from a bell or a gong.
  function bong(t, x, y, long = 6, r = 26) { const k = turn(t, long); for (let i = 0; i < 3; i++) { const f = part(k, i * .09, i * .09 + .22); if (f > 0 && f < 1) { fade((1 - f) * .9); for (let v = 0; v < 40; v++) if (v % 4) dot('#ffd75e', x + cos(v * PI / 20) * (3 + f * r), y + sin(v * PI / 20) * (3 + f * r) * .7) } } }
  // A paper flower with a candle, carried by the water.
  function lamps(pass, t, k, x0, y0, x1, y1, n, long) {
    for (let i = 0; i < n; i++) {
      const f = turn(t, long, i / n), x = mix(x0, x1, f), y = mix(y0, y1, f) + sin(t * 2 + i) * .8, a = min(1, sin(f * PI) * 5), color = ['#ff6fa0', '#ffb03a', '#ff7a5c', '#c58cff'][i % 4]
      if (pass === 'front') { fade(a); dot('#7a2f3f', x - 3, y + 1, 7); dot(color, x - 3, y - 1, 7, 2); dot(color, x - 2, y - 2, 5); dot('#fff3b0', x, y - 4 - (floor(t * 8 + i) % 2), 1, 3) }
      else { if (k) shine('#ffc45a', x, y - 3, 13, a); fade(a); dot(color, x - 2, y - 2, 5, 3); dot('#fff8d0', x, y - 4, 1, 3) }
    }
  }

  // ---- the helicopter
  const HELI = [
    '.........dd...........',
    '......ddddddd.........',
    '....ddrrrrrrrdd......d',
    '...dcccrrrrrrrrddddddr',
    '..dcccccrrrrrrrrrrrrrd',
    '..dcccccrwwwwwwwwrdddd',
    '..drrrrrrrrrrrrrdd....',
    '...ddrrrrrrrrrdd......',
    '.....ddddddddd........',
    '......d.....d.........',
    '...ddddddddddddd......',
  ], PAINT = { d: '#2b2038', r: '#e8432e', c: '#a8e6ff', w: '#fff6e0' }
  function flight(t) {
    const k = turn(t, 18), a = ease(part(k, .02, .24)), b = ease(part(k, .26, .36)), c = ease(part(k, .62, .71)), d = part(k, .72, .94) ** 2
    if (k < .02 || k > .94) return
    const x = 8 + 108 * (1 - a) - 124 * d, y = -162 - 62 * (1 - a) - 18 * (1 - b) - 20 * c - 46 * d + (b < 1 || c > 0 ? sin(t * 3) : 0)
    return { x, y, spin: 1 - part(k, .38, .46) * .8 + part(k, .55, .62) * .8, low: 1 - min(1, abs(y + 162) / 22), a: part(k, .02, .06) * (1 - part(k, .88, .94)) }
  }
  function machine(h, t) {
    fade(h.a); stamp(HELI, PAINT, h.x - 9, h.y - 8)
    const w = h.spin > .6 ? [15, 9, 13, 5][floor(t * 22) % 4] : 4 + round(9 * abs(cos(t * 5 * h.spin)))
    dot('#2b2038', h.x, h.y - 10, 2, 3)
    if (h.spin > .6) { fade(h.a * .35); dot('#dfe8f4', h.x - 15, h.y - 11, 32, 1) }
    fade(h.a); dot('#2b2038', h.x - w, h.y - 11, w * 2 + 2, 1)
    const b = floor(t * 18) % 2; dot('#2b2038', h.x + 12, h.y - 7 + b, 1, 5 - b * 2)
  }

  const kinds = {
    // The star Khuê leaves the round window and lights up over the roof; pages of verse fly round it.
    khue(pass, t, k) {
      const f = turn(t, 9), up = ease(part(f, .05, .4)), y = mix(-124, -212, up), x = mix(-19, 0, up)
      if (pass !== 'light') {
        for (let i = 0; i < 6; i++) { const a = t * .55 + i * PI / 3; if ((sin(a) < 0) !== (pass === 'back')) continue; fade(1); const w = 2 + round(abs(cos(t * 2 + i)) * 3); dot('#8a6b52', cos(a) * 74 - 1, -118 + sin(a) * 20 + (i % 2) * 14 - 1, w + 2, 8); dot('#fff8e0', cos(a) * 74, -118 + sin(a) * 20 + (i % 2) * 14, w, 6); dot('#7a5a48', cos(a) * 74 + 1, -116 + sin(a) * 20 + (i % 2) * 14, max(1, w - 3), 3) }
        return
      }
      shine('#ffd75e', -19, -124, 16, .35 + .3 * sin(t * 2)); shine('#ffd75e', 19, -125, 14, .3 + .3 * sin(t * 2 + 1))
      if (f > .05 && f < .9) { const a = part(f, .05, .12) * (1 - part(f, .8, .9)), r = 3 + round(up * 5 + (up === 1 ? sin(t * 6) * 2 : 0)); shine('#ffe27a', x, y, 10 + r * 2, a); fade(a); for (let i = -r; i <= r; i++) { const w = max(1, round((1 - abs(i) / r) * 3)); dot('#ffe27a', x + i, y - (w >> 1), 1, w); dot('#ffe27a', x - (w >> 1), y + i, w, 1) } dot('#ffffff', x - 1, y - 1, 3, 3) }
    },
    // A golden carp leaps in the lotus pond.
    pagoda(pass, t, k) {
      if (pass === 'front') { leap(t, 5, 12, -64, 34, -70, 24, FISH, KOI); leap(t, 7, 30, -58, 14, -60, 15, FISH, KOI, .5); incense(-14, -108, t); petals(t, ['#ff9cc0', '#ffd0e0', '#ffffff'], [-60, 50, -170, -50], 12) }
      if (pass === 'light') { shine('#ffd98a', 0, -108, 30, .25 + .15 * sin(t * 1.4)); if (k) for (let i = 0; i < 5; i++) { fade(.5 + .5 * sin(t * 2 + i * 2)); spark('#ffb3d0', [-38, 45, 17, -6, 36][i], [-75, -72, -57, -54, -62][i], .5, 1) } }
    },
    // Paper lanterns float out from under the bridge, as on a full-moon night in Hội An.
    bridge(pass, t, k) {
      if (pass === 'back') return
      lamps(pass, t, k, -52, -61, -8, -40, 4, 15); lamps(pass, t + 3, k, -26, -65, -2, -51, 2, 11)
      if (pass === 'light') for (const [x, y, c] of [[-34, -92, '#ff7a5c'], [7, -71, '#ff7aa8']]) shine(c, x + sin(t * 2 + x), y, 14, .45 + .15 * sin(t * 3 + x))
    },
    // Pigeons burst from the roof when the clock strikes; balloons rise over the crowd.
    market(pass, t, k) {
      if (pass === 'back') return
      if (pass === 'light') { shine('#fff0b0', -24, -106, 13, .4 + .25 * k); return }
      pennant(-14, -138, 12, 12, 6, t, '#dc2a1e', undefined, '#f04a3a')
      const f = turn(t, 9)
      if (f < .5) for (let i = 0; i < 9; i++) { const u = part(f, i * .012, .4 + i * .012); if (!u) continue; const a = -.35 - luck(i) * 2.4; fade(1 - part(u, .75, 1)); bird(mix(20, 40, luck(i + 5)) + cos(a) * u * 105, -118 + sin(a) * u * 72, t + i * .3, i % 3 ? '#e8ecf4' : '#a9b3c6', '#6b7488') }
      if (f > .92 || f < .1) bong(t + .72, -24, -106, 9, 16)
      for (let i = 0; i < 4; i++) { const u = turn(t, 13, i / 4), x = -52 + i * 5 + sin(u * 8 + i) * 6 + u * 12, y = -52 - u * 105; fade(min(1, u * 8) * (1 - part(u, .85, 1))); for (let j = 0; j < 8; j++) dot('#6b5a5a', x + sin(j * .8 + t * 3), y + 5 + j); ball(['#ff5d6c', '#ffc93c', '#4fb8ff', '#7ed957'][i], x, y, 4); dot('#ffffff', x - 2, y - 2, 1, 2) }
    },
    // The bells ring over the two spires and doves fly round them.
    church(pass, t, k) {
      if (pass !== 'light') flock(pass, t, -18, -138, 66, 17, 7, .6)
      if (pass === 'front') { bong(t, -44, -118, 6, 24); bong(t + .8, 5, -101, 6, 20) }
      if (pass === 'light') shine(['#ff8fb0', '#8fd0ff', '#ffe08a'][floor(t / 2) % 3], -25, -91, 17, sin((t / 2 % 1) * PI) * (.45 + k * .3))
    },
    // A helicopter comes down on the pad, rests, and leaves.
    bitexco(pass, t, k) {
      const h = flight(t)
      // The lit windows are painted over the town, so by night the machine comes once more.
      if (pass === 'light' && k && h) machine(h, t)
      if (pass === 'light') { fade(.5 + .5 * sin(t * 4)); shine('#ff4a3a', 0, -250, 9, .5 + .5 * sin(t * 4)); if (h) { if (turn(t, .8) < .3) { fade(h.a); shine('#ff4a3a', h.x + 11, h.y - 5, 8, h.a) } shine('#dff4ff', h.x - 9, h.y + 1, 10, h.a * .7) } if (turn(t, 1) < .5) for (let i = 0; i < 8; i++) { fade(1); dot('#ffe27a', 7 + 21 * cos(i * PI / 4), -160 + 8 * sin(i * PI / 4)) } return }
      if (pass === 'back' || !h) return
      if (h.low > 0) { fade(.3 * h.low); for (let j = -3; j <= 3; j++) { const w = round(13 * Math.sqrt(1 - j * j / 12)); dot('#132b2b', 7 - w, -159 + j, w * 2) } }
      if (h.low > .1 && h.spin > .6) for (let i = 0; i < 6; i++) { const u = turn(t, .7, i / 6), a = i * PI / 3 + .4; fade((1 - u) * .6 * h.low); dot('#ffffff', 7 + cos(a) * (10 + u * 14), -159 + sin(a) * (5 + u * 6), 3) }
      machine(h, t)
    },
    // Lights run up the edges of the tower, fireworks open over its top.
    landmark81(pass, t, k) {
      if (pass !== 'light') return
      for (const [x, y0, y1, o] of [[-48, -90, -160, 0], [48, -88, -180, .3], [16, -66, -195, .5], [-32, -78, -186, .2], [0, -60, -126, .7], [33, -74, -192, .1], [-17, -196, -250, .6], [17, -208, -250, .9]]) for (let n = 0; n < 2; n++) { const f = turn(t, 2.6, o + n / 2); for (let i = 0; i < 9; i++) { const y = mix(y0, y1, f) + i * 2; if (y > y0) continue; fade((1 - i / 9) * sin(f * PI) * 1.6); dot(i < 2 ? '#ffffff' : ['#ffd75e', '#7ff0ff'][n], x, y, 1, 2) } }
      for (let i = 0; i < 3; i++) { const f = turn(t, 5.4, i / 3), n = floor(t / 5.4 + i / 3) + i * 7, x = (luck(n) - .5) * 96, y = -262 - luck(n + 9) * 34, c = ['#ff6f91', '#ffd75e', '#7fe8ff', '#b6ff7a', '#d69bff'][floor(luck(n + 4) * 5)]; if (f < .16) { fade(1); dot('#fff6c8', mix(0, x, f / .16), mix(-240, y, f / .16), 1, 4) } else { burst(x, y, part(f, .16, .55), c, 27); if (k && f < .4) shine(c, x, y, 36, (1 - part(f, .16, .4)) * .6) } }
      if (turn(t, 1.4) < .5) shine('#ff4a3a', 0, -287, 8, 1)
    },
    // Bees at the wild sunflower, butterflies over the lavender, and the mist of Đà Lạt.
    lamvien(pass, t, k) {
      if (pass === 'back') return drift(t, 34, -118, 9, .3, .7)
      if (pass === 'light') { for (let i = 0; i < 6; i++) { const f = turn(t, 3, i / 6); fade(1); if (f < .5) spark('#eaffc8', [18, 40, 28, 52, 12, 36][i], [-128, -118, -92, -84, -72, -146][i], f * 2) } if (k) for (let i = 0; i < 9; i++) { shine('#d8ff6a', sin(t * .5 + i * 2) * 70, -62 + cos(t * .7 + i * 3) * 22, 5, .5 + .5 * sin(t * 3 + i * 2)) } return }
      for (let i = 0; i < 4; i++) { const a = t * (1.6 + i * .2) + i * 1.7, x = -44 + cos(a) * (22 + i * 5), y = -96 + sin(a * 1.3) * 13; fade(1); dot('#e8f6ff', x, y - 2 + floor(t * 14 + i) % 2, 2); dot('#3a2130', x - 1, y, 4, 2); dot('#ffc93c', x, y, 1, 2); dot('#ffc93c', x + 2, y, 1, 2) }
      for (let i = 0; i < 4; i++) { const x = -20 + i * 15 + sin(t * .9 + i * 2) * 12, y = -52 + sin(t * 1.7 + i) * 7, open = floor(t * 7 + i) % 2, c = ['#ff8fc0', '#8fd0ff', '#ffffff', '#ffb03a'][i]; fade(1); if (open) { dot(c, x - 2, y - 1, 2, 3); dot(c, x + 1, y - 1, 2, 3) } else { dot(c, x - 1, y - 2, 1, 3); dot(c, x + 1, y - 2, 1, 3) } dot('#3a2130', x, y - 1, 1, 3) }
      petals(t, ['#ffd23a', '#ffe88a'], [-70, -20, -100, -50], 7, .14); drift(t, 26, -60, 7, 0, .5); drift(t, 26, -74, 5, .55, .45)
    },
    // The old locomotive puffs and lets off steam.
    station(pass, t, k) {
      if (pass === 'front') {
        const beat = t * 1.1
        for (let i = 0; i < 7; i++) { const f = turn(beat, 5, i / 7); puff(3 - f * 34 + sin(f * 5 + i) * 3, -74 - f * 78, 2 + round(f * 7), (1 - f) * min(1, f * 14)) }
        const s = turn(t, 6); if (s < .3) for (let i = 0; i < 8; i++) { const f = part(s, i * .012, .2 + i * .012); if (f > 0 && f < 1) puff(6 - f * (14 + i * 3), -40 + f * 5 - luck(i) * 5, 1 + round(f * 4), (1 - f) * .9) }
        if (s > .02 && s < .4) for (let i = 0; i < 3; i++) { const f = part(s, .02 + i * .06, .24 + i * .06); if (f > 0 && f < 1) { const x = 22 + i * 7 + sin(f * 6) * 2, y = -62 - f * 28; fade(1 - f); dot('#fff6dc', x, y, 1, 6); dot('#fff6dc', x - 2, y + 4, 3, 2); dot('#fff6dc', x + 1, y, 2, 1) } }
      }
      if (pass === 'light') shine('#ffe9a0', 11, -47, 12 + k * 8, .55 + .2 * k)
    },
    // The sword of heaven rises from the lake beside the turtle.
    turtle(pass, t, k) {
      const f = turn(t, 11), up = ease(part(f, .1, .28)) * (1 - ease(part(f, .68, .84))), x = 58, y = -73
      if (pass === 'front') {
        for (let i = 0; i < 3; i++) ripple(x, y, turn(t, 3.4, i / 3), up ? 15 : 8)
        for (let i = 0; i < 3; i++) { const u = turn(t, 2.2, i / 3); fade(1 - u); ball('#dffaff', 46 + i * 3, -60 - u * 9, 1) }
        petals(t, ['#ff6f5c', '#ffb59a'], [-90, 0, -96, -48], 6)
      }
      if (pass === 'light' && up > 0) {
        const tall = 42 * up
        shine('#ffe27a', x, y - tall * .6, 30, up * (.6 + .15 * sin(t * 5)))
        // Point first, the hilt last.
        for (let i = 0; i < tall; i++) { const n = 42 * up - i, from = n > 0 ? 42 - (tall - i) : 0, yy = y - tall + i; fade(1); if (i < 3) dot('#ffffff', x, yy, 1); else if (i < 30) { dot('#3d3a5a', x - 2, yy, 5); dot('#f4fbff', x - 1, yy, 1); dot('#ffffff', x, yy, 1); dot('#a9c8e8', x + 1, yy, 1) } else if (i < 33) { dot('#6b3f10', x - 6, yy, 13); dot('#ffc93c', x - 5, yy, 11) } else dot(i % 2 ? '#c8322b' : '#ffc93c', x - 1, yy, 3) }
        for (let i = 0; i < 5; i++) { const u = turn(t, 1.6, i / 5); fade(up); spark('#ffe27a', x + sin(i * 2.4) * 13, y - 6 - luck(i) * 34, u) }
      }
    },
    // Royal banners on the wall, and sky lanterns set free from the court.
    ngomon(pass, t, k) {
      if (pass === 'back') return
      if (pass === 'front') { pennant(-55, -126, 20, 15, 8, t, '#ffc93c', undefined, '#ffe27a'); pennant(20, -91, 20, 15, 8, t + .4, '#dc2a1e', undefined, '#f05a3a'); pennant(4, -154, 18, 17, 9, t + .8, '#ffc93c', undefined, '#ffe27a') }
      for (let i = 0; i < 6; i++) {
        const u = turn(t, 15, i / 6), x = -44 + luck(i + 2) * 30 + sin(u * 7 + i * 2) * 7 + u * 16, y = -58 - u * 142, a = min(1, u * 9) * (1 - part(u, .8, 1))
        if (pass === 'front') { fade(a); dot('#7a2f1f', x - 3, y - 5, 7, 9); dot('#ffb347', x - 2, y - 4, 5, 7); dot('#ffe9a0', x - 1, y, 3, 3) }
        else { shine('#ffb347', x, y, 14, a * (.45 + .4 * k)); if (k) { fade(a); dot('#ffc76a', x - 2, y - 4, 5, 7); dot('#fff3c0', x - 1, y, 3, 3) } }
      }
    },
    // First fire, then water, as on a weekend night.
    dragon(pass, t, k) {
      const f = turn(t, 13), jet = (from, to, n, draw) => { for (let i = 0; i < n; i++) { const age = turn(t, .95, i / n), born = f * 13 - age * .95; if (born < from || born > to) continue; draw(age, luck(i) - .5, i) } }
      if (pass !== 'light') { if (pass === 'front') { if (f > .5 && f < .82) jet(6.6, 10.2, 70, (u, v, i) => { fade((1 - u) * 1.3); ball(['#ffffff', '#bdf0ff', '#6cc8f5'][i % 3], 28 - u * 66, -92 + u * 18 + u * u * 32 + v * u * 22, u > .5 ? 2 : 1) }); for (let i = 0; i < 2; i++) if (f > .54 && f < .84) ripple(-36 + i * 8, -44 + i * 3, turn(t, .9, i / 2), 12) } return }
      if (f > .04 && f < .38) { shine('#ff9a3a', -4, -72, 48, .55 + .15 * sin(t * 20)); jet(.6, 4.6, 80, (u, v, i) => { fade((1 - u) * 1.5); ball(u < .25 ? '#fff6b8' : u < .5 ? '#ffd23a' : u < .75 ? '#ff8a2a' : '#c8322b', 28 - u * 64, -92 + u * 28 + v * u * 30, u < .2 ? 1 : u < .7 ? 3 : 2) }) }
      for (const [x, y] of [[29, -104], [43, -105]]) shine('#fff0a0', x, y, 7, .3 + .3 * k)
    },
    // Clouds go by behind the hands and under the bridge; light runs along the golden rail.
    golden(pass, t) {
      if (pass === 'back') { drift(t, 30, -142, 10, 0, .9); drift(t, 30, -118, 8, .5, .9); return }
      if (pass === 'front') { drift(t, 24, -44, 8, .2, .85); drift(t, 24, -58, 6, .7, .8); return flock(pass, t, 10, -140, 60, 14, 4, .5, '#ffffff') }
      const path = [[-41, -142], [-28, -122], [-10, -110], [14, -104], [40, -100], [64, -98]]
      for (let i = 0; i < 4; i++) { const f = turn(t, 5, i / 4) * 5, n = min(4, floor(f)), u = f - n; fade(1); spark('#ffe27a', mix(path[n][0], path[n + 1][0], u), mix(path[n][1], path[n + 1][1], u), turn(t, .7, i / 4), 3) }
    },
    // Fire on the pillars, incense before the goddess.
    ponagar(pass, t, k) {
      if (pass === 'back') return
      const fires = [[-34, -96], [-23, -90], [-12, -83], [-2, -79], [8, -76]]
      if (pass === 'front') { incense(-9, -96, t); incense(-41, -96, t + 1.3); petals(t, ['#ff9cc0', '#ffd0e0'], [-40, 60, -150, -55], 9); return }
      for (const [x, y] of fires) { shine('#ff9a3a', x, y - 4, 12 + k * 5, .5 + .15 * sin(t * 13 + x)); fade(1); flame(x, y, 10, t) }
      embers(-12, -90, t, 8, 44)
    },
    // Dolphins play before the red sails, gulls circle the rocks.
    halong(pass, t) {
      if (pass !== 'light') flock(pass, t, 8, -142, 78, 18, 6, .42)
      if (pass === 'front') { leap(t, 6, 14, -44, 38, -57, 18, DOLPHIN, SEA); leap(t, 6, 22, -39, 45, -51, 15, DOLPHIN, SEA, -.05); for (let i = 0; i < 3; i++) ripple(-7 + i * 3, -49, turn(t, 2.6, i / 3), 9) }
      if (pass === 'light') for (let i = 0; i < 8; i++) { const f = turn(t, 2.4, luck(i)); fade(sin(f * PI) * .9); dot('#ffffff', [-66, -52, -44, 20, 30, 40, 62, -20][i], [-76, -62, -84, -72, -66, -78, -70, -48][i], 4) }
    },
    // The flag itself is drawn by the map. Eagles turn over the peak, buckwheat blooms fly off.
    lungcu(pass, t) {
      if (pass !== 'light') flock(pass, t, 0, -128, 72, 16, 3, .38, '#8a5a34', '#4a2b1a')
      if (pass === 'front') petals(t, ['#ff9cc8', '#ffd0e4', '#ffffff'], [-88, 20, -84, -38], 12)
    },
    // A quiet light behind the head, lotus petals, incense.
    buddha(pass, t, k) {
      if (pass === 'back') { shine('#ffe27a', -38, -118, 44, .75 + .15 * sin(t * 1.3)); rays(-38, -118, 14, 42, t, .9) }
      if (pass === 'front') { incense(-34, -68, t); incense(-30, -66, t + 1); petals(t, ['#ff9cc0', '#ffd0e0', '#ffffff'], [-66, 60, -150, -40], 14, .08) }
      if (pass === 'light' && k) { shine('#ffe9a8', -34, -114, 34, .5); for (let i = 0; i < 6; i++) shine('#ffb84a', -56 + i * 18, -76 + i * 9, 7, .5 + .2 * sin(t * 6 + i)) }
    },
    // Swallows round the seven storeys, the great bell, lanterns on the Perfume River.
    thienmu(pass, t, k) {
      if (pass !== 'light') flock(pass, t, 9, -150, 48, 13, 6, .7, '#4a5578', '#262d48')
      if (pass === 'front') { bong(t, -40, -88, 8, 28); petals(t, ['#ffb3d0', '#ffffff'], [-60, 60, -130, -40], 8) }
      if (pass !== 'back') lamps(pass, t, k, -80, -70, -36, -47, 3, 13)
      if (pass === 'light') { shine('#ffe27a', 9, -219, 12, .5 + .3 * sin(t * 2)); if (k) for (let i = 0; i < 7; i++) shine('#ffc45a', 9, -188 + i * 17, 13 + i, sin(turn(t, 7, -i / 7) * PI) * .7) }
    },
    // The halo shines and white doves fly round the open arms.
    christ(pass, t, k) {
      if (pass === 'back') { shine('#fff0a8', 6, -187, 46, .75 + .15 * sin(t * 1.3)); rays(6, -187, 19, 44, t, .9) }
      if (pass !== 'light') flock(pass, t, 6, -140, 70, 18, 7, .5)
      if (pass === 'front') for (let i = 0; i < 3; i++) ripple(-62, -64, turn(t, 4, i / 3), 9)
      if (pass === 'light') { for (let i = 0; i < 4; i++) { const f = turn(t, 2.8, i / 4), a = i * 2.4 + floor(t / 2.8 + i / 4); fade(1); spark('#fff6c8', 6 + 17 * cos(a), -187 + 17 * sin(a), f, 3) } if (k) shine('#fff6d8', 6, -160, 44, .4) }
    },
    // The feast fire burns before the house while the gong is struck.
    rong(pass, t, k) {
      if (pass === 'front') { smoke(-25, -62, t, { tall: 50, size: 4, a: .4, wind: -14 }); bong(t, -61, -80, 3.2, 20) }
      if (pass === 'light') { shine('#ff9a3a', -25, -52, 34 + k * 14, .5 + .12 * sin(t * 11) + k * .2); fade(1); flame(-25, -44, 21, t); flame(-30, -43, 12, t + 2); flame(-20, -43, 13, t + 4); embers(-25, -58, t, 11, 60) }
    },
    // Steam from the noodle boat, fish jumping between the hulls.
    floating(pass, t, k) {
      if (pass === 'back') return
      if (pass === 'light') { if (k) for (const [x, y] of [[2, -78], [46, -90], [3, -118]]) shine('#ffc45a', x, y, 17, .6 + .1 * sin(t * 3 + x)); return }
      smoke(-2, -90, t, { n: 6, tall: 40, size: 3, wind: 9 }); smoke(44, -98, t + 1, { n: 5, tall: 34, size: 3, wind: 9 })
      leap(t, 5, 38, -50, 54, -58, 17, FISH, SILVER); leap(t, 6.4, -28, -39, -44, -46, 13, FISH, SILVER, .4)
    },
    // The ship cuts the waves at the last cape, its flag flying.
    camau(pass, t) {
      if (pass !== 'light') flock(pass, t, 8, -132, 74, 18, 5, .45)
      if (pass === 'front') {
        pennant(3, -166, 15, 13, 8, t, '#dc2a1e', undefined, '#f04a3a')
        for (let i = 0; i < 14; i++) { const u = turn(t, 1.1, i / 14), s = i % 2 ? 1 : -.35; fade((1 - u) * 1.2); dot('#ffffff', 39 + s * u * 15, -63 + s * u * 4 - sin(u * PI) * (6 + luck(i) * 9), u < .5 ? 2 : 1, u < .5 ? 2 : 1) }
        for (let n = 0; n < 3; n++) { const u = turn(t, 3.6, n / 3); fade(sin(u * PI) * .9); for (let x = 0; x < 58; x += 2) dot('#f2feff', -48 - u * 8 + x, -73 + u * 13 + x * .5 + sin(x * .4 + t * 3), 2, 1) }
        leap(t, 5, -56, -50, -38, -42, 14, FISH, SILVER)
      }
      if (pass === 'light') { const f = turn(t, 5); if (f < .4) { fade(1); spark('#ffffff', 11, -118, f * 2.5, 4) } }
    },
    // The wind runs down the ripe rice, storks pass, the kitchen smokes.
    terraces(pass, t) {
      if (pass === 'back') return
      if (pass === 'front') { smoke(4, -156, t, { n: 6, tall: 34, size: 3, wind: 14 }); line(t, 14, -112, 5, '#ffffff', '#8b93a6'); return }
      for (let i = 0; i < 64; i++) { const v = luck(i + 1), y = -132 + v * 88, half = 12 + v * 52, x = (luck(i + 70) - .5) * 2 * half, w = sin(x * .045 + y * .06 - t * 2.1); if (w > .55 && !(abs(x) < 16 && y > -92 && y < -58)) { fade((w - .55) * 2.2); dot(i % 3 ? '#fff6a8' : '#ffffff', x, y, 3, 1) } }
    },
  }
  // x and y are where the foot stands. `lit` runs from 0 by day to 1 by night.
  function draw(pen, key, pass, x, y, t, k = 0, a = 1) {
    if (!kinds[key]) return
    g = pen; base = a
    g.save(); g.translate(x, y)
    kinds[key](pass, t + 40, k)
    g.restore()
  }
  return { kinds, draw }
})()
if (typeof module !== 'undefined') module.exports = landmarkLife
