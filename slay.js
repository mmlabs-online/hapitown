// A slay, one show for each of the tailor's sets, built on the paving all around the resident: a crown of ice that
// bursts, a new year's gate with fireworks, a ring of water, the full moon among clouds.
// Drawn by the browser only. back() goes behind the resident, front() over the yard.
// v is { x, ground, size }, age runs in milliseconds from 0 to LIFE. One unit is one dot of a resident, as in blows.js.
const townSlay = (() => {
  const LIFE = 4500
  const B = () => (typeof townBlows === 'undefined' ? require('./blows') : townBlows)
  const clamp = (n) => Math.max(0, Math.min(1, n))
  const part = (age, from, to) => clamp((age - from) / (to - from))
  const ease = (p) => 1 - (1 - p) ** 3
  // The same scattered number for the same thing on every screen.
  const odd = (i, n = 1) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v) }
  const TAU = Math.PI * 2, EDGE = '#3b2430'
  const fade = (g, power, draw) => { const old = g.globalAlpha; g.globalAlpha = old * clamp(power); draw(); g.globalAlpha = old }
  // A sheet at (x, y) in units from the feet, its own point (ax, ay) lying there.
  const put = (g, v, sheet, x, y, ax, ay) => B().paste(g, sheet, v.x + x * B().unit(v), v.ground + y * B().unit(v), B().unit(v), ax, ay)
  const dab = (...a) => B().dab(...a)
  // A sheet that comes up out of the paving, p from 0 to 1. Its foot is at (ax, ay).
  function rise(g, v, sheet, x, y, ax, ay, p) {
    const k = B().unit(v), rows = Math.round(sheet.height * p)
    if (rows < 1) return
    g.drawImage(sheet, 0, 0, sheet.width, rows, Math.round(v.x + (x - ax) * k), Math.round(v.ground + (y - ay + sheet.height - rows) * k), Math.round(sheet.width * k), Math.round(rows * k))
  }
  // Flat on the paving, growing from the middle.
  function spread(g, v, sheet, p) {
    const k = B().unit(v) * p
    if (p > 0.02) g.drawImage(sheet, Math.round(v.x - (sheet.width / 2) * k), Math.round(v.ground - (sheet.height / 2) * k), Math.round(sheet.width * k), Math.round(sheet.height * k))
  }
  const ring = (n, r, draw, turn = 0) => { for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU; draw(Math.cos(a) * r, Math.sin(a) * r * 0.5, i) } }

  // --- winter: a flower of frost on the paving, ice grows out of it all round and bursts ---
  const BURST = 2700
  const frost = () => B().cached('frost-flower', 152, 78, (p) => {
    const dot = (x, y, c, w = 2) => p(Math.round(76 + x) - (w >> 1), Math.round(39 + y * 0.5), w, 1, c)
    for (let n = 0; n < 560; n++) { const a = (n / 560) * TAU; for (const [r, c] of [[72, '#8fc8ec'], [70, '#ffffff'], [40, '#bfe4f8']]) dot(Math.cos(a) * r, Math.sin(a) * r, c) }
    for (const [off, c] of [[1.5, '#7fbbe4'], [0, '#ffffff']]) for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + 0.26
      for (let d = 4; d < 68; d += 0.7) dot(Math.cos(a) * d + off, Math.sin(a) * d + off, c, 3)
      for (const [at, len] of [[20, 13], [34, 18], [50, 12]]) for (const side of [-1, 1])
        for (let d = 0; d < len; d += 0.7) dot(Math.cos(a) * at + Math.cos(a + side * 1.05) * d + off, Math.sin(a) * at + Math.sin(a + side * 1.05) * d + off, c)
    }
  })
  // A six-sided spire: three sides to be seen, the point to the left of the middle.
  const spire = (w, h) => B().cached('spire' + w + '-' + h, w * 2 + 3, h + 6, (p) => {
    const mid = w + 1, tip = Math.round(w * 1.7)
    for (let y = 0; y < h + 4; y++) {
      const half = Math.min(w, Math.round((y / tip) * w)), low = Math.max(0, y - h)
      if (half - low * 2 < 0) continue
      for (let i = -half + low * 2; i <= half - low * 2; i++) {
        const edge = i === -half + low * 2 || i === half - low * 2 || y === 0
        const c = edge ? '#2b5f96' : i < -w * 0.35 ? '#a9e0fa' : i < w * 0.3 ? (i === Math.round(-w * 0.35) + 1 ? '#ffffff' : '#e2f6ff') : '#6fb4e4'
        p(mid + i, y + 1, 1, 1, c)
      }
    }
    for (let y = tip + 3; y < h - 4; y += 9) { p(mid - Math.round(w * 0.1), y, 1, 4, '#ffffff'); p(mid + Math.round(w * 0.55), y + 3, 1, 3, '#8fd0f5') }
  })
  const spires = [[0, -25, 8, 74, 0], [-19, -23, 7, 58, 130], [20, -22, 7, 62, 90], [-36, -16, 6, 42, 260], [37, -15, 6, 46, 220], [-50, -7, 5, 28, 400], [51, -6, 5, 31, 360], [-57, 5, 4, 17, 560], [57, 6, 4, 19, 520], [-43, 17, 3, 11, 700], [43, 18, 3, 12, 660], [-22, 26, 3, 9, 820], [22, 27, 3, 9, 800]]
  function ice(g, v, age, front) {
    if (age >= BURST) return
    const shake = age > BURST - 420 ? Math.sin(age / 17) * 0.8 : 0
    for (const [x, y, w, h, wait] of spires) if (y > 0 === front) {
      // Each one shoots up a little too far and settles.
      const p = part(age, 250 + wait, 750 + wait), over = p * (1 + 0.1 * Math.sin(p * Math.PI))
      if (p) rise(g, v, spire(w, h), x + shake, y, w + 1, h + 2, Math.min(1, over))
    }
  }
  const winter = {
    back(g, v, age) {
      spread(g, v, frost(), ease(part(age, 0, 800)))
      ice(g, v, age, false)
      // Light runs out over the paving when it bursts.
      const p = part(age, BURST, BURST + 600)
      if (p && p < 1) fade(g, 1 - p, () => ring(90, 20 + ease(p) * 62, (x, y) => dab(g, v, x - 2, y - 1, 5, 2, '#ffffff')))
    },
    front(g, v, age) {
      ice(g, v, age, true)
      const p = part(age, BURST, LIFE - 300)
      if (!p) {
        for (let i = 0; i < 12; i++) {
          const q = (age / 1300 + odd(i)) % 1, a = odd(i, 2) * TAU + q * 2, far = 74 - 40 * q
          fade(g, Math.sin(Math.PI * q), () => { dab(g, v, Math.cos(a) * far - 1, Math.sin(a) * far * 0.5 - 10 - 50 * q, 3, 1, '#ffffff'); dab(g, v, Math.cos(a) * far, Math.sin(a) * far * 0.5 - 11 - 50 * q, 1, 3, '#ffffff') })
        }
        return
      }
      fade(g, (1 - p) * 3, () => {
        for (let i = 0; i < 46; i++) {
          // Every piece falls from its own spire and comes to rest on the paving.
          const [sx, sy, , h] = spires[i % 9], a = odd(i) * TAU, far = (10 + odd(i, 2) * 42) * Math.min(1, p * 1.5), q = Math.min(1, p * (1.4 + odd(i, 4)))
          const up = Math.max(0, h * (0.35 + odd(i, 3) * 0.6) + 40 * q - (h + 44) * q * q)
          const x = sx + Math.cos(a) * far, y = sy + Math.sin(a) * far * 0.5 - up
          if (i % 3) put(g, v, B().shard(i % 3), x, y, 2, 3)
          else B().blob(g, v, x, y, 2 + (i % 2), 'snow')
        }
      })
    },
  }

  // --- spring: a red carpet, two blossoming trees, two banners for the gate, crackers and fireworks ---
  const words = [['Cung', 'chúc', 'tân', 'xuân'], ['Vạn', 'sự', 'như', 'ý']]
  const rockets = [[-30, 92, 500, '#ff6b6b'], [34, 104, 900, '#ffd95a'], [0, 116, 1350, '#7fe39a'], [46, 88, 1800, '#ff9ede'], [-48, 106, 2200, '#7fd4ff'], [14, 98, 2650, '#ffd95a'], [-16, 114, 3000, '#ff8a5a']]
  const carpet = () => B().cached('slay-carpet', 148, 78, (p) => {
    const row = (y, half, c) => half > 0 && p(74 - half, y, half * 2, 1, c)
    for (const [inset, color, down] of [[0, '#5b0f1a', 3], [0, '#6d1420', 0], [1, '#c9202f', 0], [6, '#ffd35a', 0], [7, '#b51a2a', 0], [24, '#ffd35a', 0], [25, '#d8323f', 0]])
      for (let j = 0; j < 73; j++) row(j + 1 + down, 2 * Math.min(j, 72 - j) + 2 - inset * 2, color)
    // Gold flowers in the four corners.
    for (const [x, y] of [[74, 13], [74, 61], [26, 37], [122, 37]]) for (const [dx, dy, w, c] of [[-1, -2, 3, '#ffd35a'], [-5, 0, 3, '#ffd35a'], [3, 0, 3, '#ffd35a'], [-1, 2, 3, '#ffd35a'], [-1, 0, 3, '#fff3b0']]) p(x + dx, y + dy, w, 1, c)
  })
  const tree = (name, light, mid, dark) => B().cached('blossom-' + name, 46, 62, (p) => {
    const dots = new Map(), dot = (x, y, c) => dots.set(x + ',' + y, c)
    // A blue and white pot, a crooked trunk, then the crown.
    for (let j = 0; j < 12; j++) { const half = [7, 9, 9, 8, 8, 8, 8, 7, 7, 6, 5, 3][j]; for (let i = -half; i <= half; i++) dot(23 + i, 48 + j, j < 2 ? (i < 3 ? '#ffffff' : '#cfdcf0') : (i + j * 2 + 40) % 7 < 2 ? '#3d6fc4' : i < 2 ? '#f4f8ff' : '#b9c9e6') }
    for (let j = 0; j < 24; j++) for (let i = -1; i < 2; i++) dot(23 + i + [0, 1, 2, 2, 1, 0, -1, -1][(j >> 1) % 8], 47 - j, i < 0 ? '#9a643c' : '#6b4227')
    const balls = [[13, 24, 9], [33, 23, 9], [23, 14, 11], [23, 27, 9], [10, 32, 6], [37, 32, 6]]
    for (let y = 0; y < 44; y++) for (let x = 0; x < 46; x++) for (const [a, b, r] of balls) {
      if (Math.hypot(x - a, y - b) > r) continue
      const lit = Math.hypot(x - a + r * 0.35, y - b + r * 0.45) / r
      dot(x, y, lit < 0.6 ? light : lit < 1.15 ? mid : dark)
    }
    for (let i = 0; i < 26; i++) { const [a, b, r] = balls[i % 6], t = odd(i) * TAU, d = odd(i, 2) * r * 0.8, x = Math.round(a + Math.cos(t) * d), y = Math.round(b + Math.sin(t) * d); for (const [i2, j2, c] of [[0, 0, '#fff6c8'], [1, 0, light], [-1, 0, light], [0, 1, light], [0, -1, light]]) dot(x + i2, y + j2, c) }
    for (const key of [...dots.keys()]) { const [x, y] = key.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!dots.has(x + a + ',' + (y + b))) dot(x + a, y + b, EDGE) }
    for (const [key, c] of dots) p(...key.split(',').map(Number), 1, 1, c)
  })
  // A banner between two posts, running up along the joints to the back corner. side -1 is the one on the left.
  function banner(g, v, side, list, age) {
    const k = B().unit(v), down = ease(part(age, 500, 1150)), up = ease(part(age, 200, 600)), wide = 23, tall = 58
    const x0 = side * 73, y0 = -1
    const post = (x, y) => { dab(g, v, x - 2, y - (tall + 10) * up, 5, (tall + 11) * up, EDGE); dab(g, v, x - 1, y + 1 - (tall + 10) * up, 3, (tall + 9) * up, '#c8323c'); dab(g, v, x - 1, y + 1 - (tall + 10) * up, 1, (tall + 9) * up, '#ff7a6a'); dab(g, v, x - 2, y - 2 - (tall + 10) * up, 5, 3, '#ffd35a') }
    post(x0 - side * (wide + 4), y0 - (wide + 4) / 2)
    g.save()
    // Slanted like a wall that stands on the paving.
    g.transform(1, side / 2, 0, 1, v.x + x0 * k, v.ground + y0 * k)
    const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * k), Math.round(y * k), Math.ceil(w * k), Math.ceil(h * k)) }
    const left = side < 0 ? 2 : -wide - 2, top = -tall - 6, h = tall * down
    if (h > 2) { rect(left - 1, top, wide + 2, h + 1, '#7a1f1f'); rect(left, top, wide, h, '#d8302a'); rect(left + 1, top, 1, h, '#ffd95a'); rect(left + wide - 2, top, 1, h, '#ffd95a') }
    rect(left - 2, top - 2, wide + 4, 3, '#a9633a'); rect(left - 2, top - 2, wide + 4, 1, '#efb878')
    rect(left - 2, top + h, wide + 4, 3, '#a9633a'); rect(left - 2, top + h, wide + 4, 1, '#efb878')
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#ffe98a'
    g.font = '900 ' + Math.round(8 * k) + 'px system-ui, sans-serif'
    list.forEach((word, i) => { if ((i + 1) * 14 < h) g.fillText(word, Math.round((left + wide / 2) * k), Math.round((top + 8 + i * 14) * k)) })
    g.restore()
    post(x0 + side, y0 + 0.5)
  }
  const spring = {
    back(g, v, age) {
      spread(g, v, carpet(), ease(part(age, 0, 500)))
      banner(g, v, -1, words[0], age)
      banner(g, v, 1, words[1], age)
      rise(g, v, tree('peach', '#ffd0e0', '#ff9cc0', '#e06a98'), -20, -23, 23, 59, ease(part(age, 300, 900)))
      rise(g, v, tree('apricot', '#fff0a0', '#ffd23f', '#e0a024'), 20, -23, 23, 59, ease(part(age, 420, 1020)))
    },
    front(g, v, age) {
      rockets.forEach(([x, high, at, color], n) => {
        const up = part(age, at, at + 420), p = part(age, at + 420, at + 1400)
        if (up > 0 && up < 1) for (let i = 0; i < 6; i++) fade(g, 1 - i / 6, () => dab(g, v, x * (0.7 + up * 0.3) - 1, -high * ease(up) + i * 4, 2, 3, i ? '#ffb04a' : '#ffffff'))
        if (!p || p >= 1) return
        // A ball of sparks: the far side is darker and smaller, and all of it sinks.
        for (let i = 0; i < 44; i++) {
          const z = 1 - ((i + 0.5) / 44) * 2, a = i * 2.4, flat = Math.sqrt(1 - z * z), far = 27 * ease(p), depth = Math.sin(a) * flat
          for (let tail = 0; tail < 2; tail++) fade(g, (1 - p) * 1.8 * (1 - tail / 2) * (0.7 + depth * 0.3), () => {
            const d = far * (1 - tail * 0.16), w = depth > 0.1 && !tail ? 2 : 1
            dab(g, v, x + Math.cos(a) * flat * d, -high - z * d + 14 * p * p, w, w, i % 4 ? color : '#fff6c8')
          })
        }
      })
      // Crackers go off on the corners of the carpet.
      for (const [x, y, wait] of [[-52, 12, 0], [52, 12, 260], [-26, 25, 520], [26, 25, 780]]) {
        const t = age - 1000 - wait
        if (t < 0 || age > LIFE - 400) continue
        const n = Math.floor(t / 170), q = (t % 170) / 170, dx = (odd(n + x) - 0.5) * 14, dy = (odd(n + x, 2) - 0.5) * 7
        fade(g, 0.8 - q * 0.6, () => B().blob(g, v, x + dx * 0.6, y - 6 - q * 9, 3 + q * 3, 'dust'))
        if (q < 0.6) put(g, v, B().bang(), x + dx, y + dy - 4, 5, 5)
        for (let i = 0; i < 4; i++) dab(g, v, x + Math.cos(i * 1.7 + n) * q * 15, y + Math.sin(i * 1.7 + n) * q * 7 - Math.sin(q * Math.PI) * 9, 2, 1, i % 2 ? '#e8453c' : '#ffd95a')
      }
      // Petals come down and stay on the carpet.
      for (let i = 0; i < 34; i++) {
        const q = part(age, 900 + i * 60, 2300 + i * 60)
        if (!q) continue
        const a = odd(i) * TAU, r = Math.sqrt(odd(i, 2)) * 58, sway = (1 - q) * Math.sin(age / 200 + i) * 6
        dab(g, v, Math.cos(a) * r + sway, Math.sin(a) * r * 0.5 - (1 - q) * 74, 2, 1, i % 2 ? '#ffe36b' : '#ffb3cf')
      }
    },
  }

  // --- summer: water wells up, runs round the resident as a wave and falls in a ring of spray ---
  const FALL = 3100
  const sea = (turn) => B().cached('slay-sea' + turn, 150, 78, (p) => {
    for (let y = 0; y < 78; y++) for (let x = 0; x < 150; x++) {
      const dx = x - 75, dy = (y - 39) * 2, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), edge = 71 + Math.sin(a * 7 + turn) * 2.5
      if (d > edge) continue
      const band = Math.sin(d / 5 - turn * 1.6 + Math.sin(a * 3) * 1.4)
      p(x, y, 1, 1, d > edge - 3 ? '#ffffff' : d > edge - 6 ? '#8ff0ea' : band > 0.86 ? '#d8fbff' : band > 0.3 ? '#5fd0e4' : '#38b4d8')
    }
  })
  const dolphin = () => B().art('dolphin', ['........kk........', '.......kbbk.......', '....kkkkbbkkk.....', '..kkbbbbbbbbbkk...', '.kbbbbbbbbbbbbbkk.', 'kbbwkbbbbbbbbbbbbk', 'kwwwwwwwbbkkkbbbk.', '.kkkkwwkkk...kbbk.', '.....kkk.....kbbbk', '..............kkk.'], { k: '#8c3a62', b: '#ff9fc0', w: '#fff4f8' })
  function wall(g, v, age, front) {
    const grow = ease(part(age, 500, 1300)), drop = part(age, FALL, FALL + 450), power = grow * (1 - drop * drop)
    if (power <= 0.02) return
    const k = B().unit(v), crest = -Math.PI / 2 + ((age - 1300) / 1500) * TAU * 0.5, n = 132, list = []
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; if (Math.sin(a) >= 0 === front) list.push(a) }
    list.sort((a, b) => Math.sin(a) - Math.sin(b))
    for (const a of list) {
      // Two crests chase each other. In front the water stays low, so the resident is always seen.
      const swell = Math.abs(Math.cos(a - crest)) ** 1.6, back = -Math.sin(a)
      const h = (front ? 5 + 7 * swell * (1 - Math.sin(a) * 0.5) : 9 + Math.sqrt(back) * 28 + swell * 17 * (0.4 + back * 0.6) + Math.sin(a * 9 + age / 130) * 2.5) * power
      const x = Math.cos(a) * 60, y = Math.sin(a) * 30, lean = Math.min(8, h * 0.13)
      const w = Math.ceil(3.4 * k), rows = Math.max(1, Math.round(h / 2))
      for (let j = 0; j < rows; j++) {
        const t = (j + 1) / rows, px = x - Math.cos(a) * lean * t * t, py = y - j * 2 + Math.abs(Math.sin(a)) * lean * 0.5 * t * t
        const streak = Math.floor(a * 9 + j * 0.8 - age / 120) % 5 === 0
        g.fillStyle = t > 1 - 2.2 / rows ? '#ffffff' : t > 0.82 ? '#c9f7f7' : streak ? '#8ff0ea' : t > 0.5 ? '#5fd0e4' : t > 0.22 ? '#2fa3d2' : '#1c7fb8'
        g.fillRect(Math.round(v.x + (px - 1.7) * k), Math.round(v.ground + (py - 2) * k), w, Math.ceil(2 * k))
      }
      // Drops leave the crest.
      if (swell > 0.85 && !front && Math.round(a * 21) % 3 === 0) dab(g, v, x - Math.cos(a) * 11, y - h - 3 - ((age / 30 + a * 9) % 7), 2, 2, '#ffffff')
    }
  }
  const summer = {
    back(g, v, age) {
      spread(g, v, sea(Math.floor(age / 140) % 4), ease(part(age, 0, 700)))
      wall(g, v, age, false)
    },
    front(g, v, age) {
      wall(g, v, age, true)
      // Dolphins jump across in front, out of the ring and back into it.
      for (const [at, way, y] of [[1300, 1, 24], [1950, -1, 27], [2550, 1, 24]]) {
        const p = part(age, at, at + 850), k = B().unit(v)
        if (!p || p >= 1) continue
        const x = way * (-46 + 92 * p), up = Math.sin(Math.PI * p) * 30, tilt = Math.cos(Math.PI * p) * 0.8
        g.save()
        g.translate(Math.round(v.x + x * k), Math.round(v.ground + (y - up) * k))
        g.scale(-way, 1)
        g.rotate(tilt)
        g.drawImage(dolphin(), Math.round(-9 * k), Math.round(-5 * k), Math.round(18 * k), Math.round(10 * k))
        g.restore()
        for (const [edge, t] of [[-46, p * 4], [46, (p - 0.78) * 4.5]]) if (t > 0 && t < 1) for (let i = 0; i < 9; i++)
          dab(g, v, way * edge + (i - 4) * 2.4 * (0.4 + t), y - Math.sin(Math.PI * t) * (12 - Math.abs(i - 4) * 2), 2, 2, i % 2 ? '#ffffff' : '#8ff0ea')
      }
      const p = part(age, FALL + 200, LIFE - 100)
      if (!p) return
      fade(g, (1 - p) * 2, () => {
        for (let n = 0; n < 3; n++) { const r = 58 + ease(clamp(p * 1.4 - n * 0.2)) * 22 - n * 14; ring(100, r, (x, y, i) => dab(g, v, x - 1, y, 3, 1, i % 3 ? '#8ff0ea' : '#ffffff')) }
        for (let i = 0; i < 54; i++) {
          const a = odd(i) * TAU, r = 58 + odd(i, 2) * 22 * p, up = Math.max(0, 52 * p * (1 + odd(i, 3)) - 92 * p * p * (1 + odd(i, 3) * 0.6)), w = i % 4 ? 2 : 3
          dab(g, v, Math.cos(a) * r - 1, Math.sin(a) * r * 0.5 - up - 1, w + 1, w + 1, '#2fa3d2'); dab(g, v, Math.cos(a) * r, Math.sin(a) * r * 0.5 - up, w - 1, w - 1, '#ffffff')
        }
      })
    },
  }

  // --- autumn: the moon, a round ball, comes up out of a bed of clouds; rabbits hop around, lanterns are let go ---
  const moon = () => B().cached('slay-moon', 92, 92, (p) => {
    const pits = [[-17, -14, 8], [-24, 8, 5], [19, 15, 7], [7, -28, 5], [-6, 26, 6], [24, -12, 4], [2, 2, 4]]
    for (let y = -45; y <= 45; y++) for (let x = -45; x <= 45; x++) {
      const d = Math.hypot(x, y)
      if (d > 45) continue
      const lit = Math.hypot(x + 15, y + 18) / 44
      let c = d > 43.6 ? '#c98a2c' : lit < 0.62 ? '#fffbe6' : lit < 1.02 ? '#ffefb4' : lit < 1.3 ? '#f8d988' : '#e9b95c'
      // Hollows are squeezed towards the rim, which makes it round.
      for (const [a, b, r] of pits) {
        const m = Math.hypot(a, b), ux = m ? a / m : 1, uy = m ? b / m : 0, along = (x - a) * ux + (y - b) * uy, off = -(x - a) * uy + (y - b) * ux, s = Math.sqrt(1 - (m / 46) ** 2)
        const q = Math.hypot(along / s, off)
        if (q <= r && d <= 43.6) c = along < 0 && q > r - 2 ? '#dca94e' : lit < 1.02 ? '#f3d68c' : '#dfb060'
      }
      p(46 + x, 46 + y, 1, 1, c)
    }
  })
  const lantern = () => B().art('slay-lantern', ['....kkk....', '...kyyyk...', '..kkkkkkk..', '.kroyyorrk.', 'kroyywyorrk', 'kroywwyorrk', 'kroywwyorrk', 'kroyywyorrk', '.kroyyorrk.', '..kkkkkkk..', '...kyyyk...', '....kyk....', '.....y.....', '.....r.....', '.....y.....'], { k: '#6d2a1c', y: '#ffd95a', r: '#d8452a', o: '#ff8a3c', w: '#fff8d0' })
  const rabbit = () => B().art('slay-rabbit', ['..kk.kk.......', '..kwkkwk......', '..kwpkpk......', '..kwwkwwk.....', '.kwwwwwwkkkk..', 'kwwkwwwwwwwwk.', 'kpwwwwwwwwwwwk', '.kwwwwwwwwwwwk', '..kwwwwsswwsk.', '..kwwksskwwsk.', '...kk..k.kkk..'], { k: '#6a5a78', w: '#ffffff', s: '#d8d4ea', p: '#ffb0c4' })
  function hoppers(g, v, age, front) {
    const k = B().unit(v)
    for (let i = 0; i < 3; i++) {
      const t = age / 300 + i * 2.6, a = (i / 3) * TAU + Math.floor(t) * 0.26 + ease(t % 1) * 0.26, y = Math.sin(a)
      if (y >= 0 !== front) continue
      const up = Math.sin(Math.PI * (t % 1)) * 9, x = Math.cos(a) * 52
      fade(g, part(age, 700, 1100), () => {
        dab(g, v, x - 5, y * 26, 11, 2, '#2b214044')
        g.save()
        g.translate(Math.round(v.x + x * k), Math.round(v.ground + (y * 26 - up) * k))
        // It looks where it goes: along the front to the left, along the back to the right.
        g.scale(y >= 0 ? 1 : -1, 1)
        g.drawImage(rabbit(), Math.round(-7 * k), Math.round(-10 * k), Math.round(14 * k), Math.round(11 * k))
        g.restore()
      })
    }
  }
  const autumn = {
    back(g, v, age) {
      const up = ease(part(age, 200, 1500)), k = B().unit(v), my = -8 - 52 * up
      // Moonlight on the paving.
      for (const [r, c] of [[70, '#fff0a826'], [54, '#fff0a833'], [36, '#fff6cc44']]) for (let y = -r / 2; y < r / 2; y++) { const half = Math.sqrt(1 - ((y + 0.5) / (r / 2)) ** 2) * r * up; dab(g, v, -half, y, half * 2, 1, c) }
      fade(g, up, () => {
        const x = v.x, y = v.ground + my * k, r = 78 * k, light = g.createRadialGradient(x, y, 30 * k, x, y, r)
        light.addColorStop(0, '#ffe9a6a0'); light.addColorStop(1, '#ffe9a600')
        g.fillStyle = light
        g.fillRect(x - r, y - r, r * 2, r * 2)
      })
      g.save()
      g.beginPath(); g.rect(v.x - 100 * k, v.ground - 200 * k, 200 * k, 188 * k); g.clip()
      put(g, v, moon(), 0, my, 46, 46)
      g.restore()
      // The clouds it comes out of stand round the back.
      fade(g, part(age, 0, 400), () => {
        const drift = Math.sin(age / 500) * 1.5
        B().cloud(g, v, [[-58, -6, 7], [-46, -14, 10], [-33, -18, 11], [-18, -20, 10], [0, -21, 11], [18, -20, 10], [33, -18, 11], [46, -14, 10], [58, -6, 7], [-52, -5, 8], [52, -5, 8]].map(([x, y, r], i) => ({ x: x + drift * (i % 2 ? 1 : -1), y, r })), 'moonlit')
      })
      hoppers(g, v, age, false)
    },
    front(g, v, age) {
      hoppers(g, v, age, true)
      for (let i = 0; i < 9; i++) {
        // Let go from a ring around the resident, each keeps its shadow for a while.
        const q = part(age, 900 + i * 210, 3300 + i * 210)
        if (!q || q >= 1) continue
        const a = i * 2.4, x = Math.cos(a) * (44 + q * 14) + Math.sin(age / 420 + i * 2) * 3, y = Math.sin(a) * 24, up = 8 + 108 * q
        fade(g, 1 - q * 2, () => dab(g, v, x - 4, y, 9, 2, '#2b214044'))
        fade(g, Math.min(1, q * 6, (1 - q) * 4), () => put(g, v, lantern(), x, y - up, 5, 7))
      }
      for (let i = 0; i < 22; i++) {
        const q = part(age, 300 + i * 120, 1900 + i * 120)
        if (!q) continue
        const a = odd(i) * TAU, r = Math.sqrt(odd(i, 2)) * 62
        dab(g, v, Math.cos(a) * r + (1 - q) * Math.sin(age / 260 + i) * 8, Math.sin(a) * r * 0.5 - (1 - q) * 84, 3, 2, ['#ff9a3c', '#ffd95a', '#d8643c'][i % 3])
      }
    },
  }
  const shows = { spring, summer, autumn, winter }
  // Whoever asked for less motion sees one still picture of the show.
  const stills = { spring: 2300, summer: 1900, autumn: 2600, winter: 2100 }
  const draw = (side) => (g, v, suit, age, still) => {
    if (age < 0 || age >= LIFE || !shows[suit]) return
    g.save()
    g.imageSmoothingEnabled = false
    g.globalAlpha = Math.min(1, age / 150, (LIFE - age) / 350)
    shows[suit][side](g, { x: v.x, ground: v.ground, size: v.size || 1 }, still ? stills[suit] : age)
    g.restore()
  }
  // The resident turns once round at the start and once more at the height of the show, then faces us.
  const spin = [0, 5, 2, 7, 3, 6, 1, 4]
  const facing = (age, still) => {
    for (const from of still ? [] : [150, 2600]) if (age >= from && age < from + 880) return spin[(1 + Math.floor((age - from) / 110)) % 8]
    return 5
  }
  return { LIFE, shows, facing, back: draw('back'), front: draw('front') }
})()
if (typeof module !== 'undefined') module.exports = townSlay
