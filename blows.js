// What pranks and attacks look like on the square: everything stands on the paving or goes round the one who is hit.
// under() is drawn before the resident, over() after. One unit here is one dot of a resident, 1.25 px at size 1.
// who: { x, ground, size, facing, ride }, e: the effect, age: milliseconds since it landed.
const townBlows = (() => {
  const EDGE = '#3b2430'
  const inks = {
    ice: ['#f4fdff', '#a9e0fa', '#5fa9df', '#2b5f96'],
    snow: ['#ffffff', '#e4f0fa', '#b3cde4', '#6f8fb0'],
    dust: ['#fff4d8', '#ecd3a4', '#c9a472', '#7d5a3c'],
    storm: ['#a79fc4', '#75699a', '#4f4473', '#2b2140'],
    flash: ['#fffbe0', '#ffe07a', '#f2a93b', '#8a4a1c'],
    smoke: ['#8d8797', '#67616f', '#4a4451', '#2c2631'],
    moonlit: ['#ffffff', '#e9ecff', '#c3c9ea', '#7f86b4'],
    gloom: ['#d9b8ff', '#a070d8', '#6a3fa6', '#35195e'],
  }
  const unit = (who) => 1.25 * (who.size || 1)
  const cached = (key, w, h, draw) => propArt.cached('blow:' + key, w, h, draw)
  // (ax, ay) of the sheet comes to lie on (x, y).
  function paste(g, sheet, x, y, k, ax, ay) {
    g.drawImage(sheet, Math.round(x - ax * k), Math.round(y - ay * k), Math.round(sheet.width * k), Math.round(sheet.height * k))
  }
  const dab = (g, who, x, y, w, h, color) => {
    const k = unit(who)
    g.fillStyle = color
    g.fillRect(Math.round(who.x + x * k), Math.round(who.ground + y * k), Math.ceil(w * k), Math.ceil(h * k))
  }
  // A lit ball: snow, dust, smoke, clouds.
  const puff = (r, name) => cached('puff' + r + name, r * 2 + 3, r * 2 + 3, (p) => {
    const [light, mid, dark, edge] = inks[name], c = r + 1
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = Math.hypot(i, j), lit = Math.hypot(i + r * 0.35, j + r * 0.4) / r
      if (d <= r + 0.9) p(c + i, c + j, 1, 1, d > r ? edge : lit < 0.55 ? light : lit < 1.05 ? mid : dark)
    }
  })
  // Many balls as one cloud: the dark edge runs round all of them together.
  const back = (r, name) => cached('back' + r + name, r * 2 + 3, r * 2 + 3, (p) => {
    for (let j = -r - 1; j <= r + 1; j++) { const half = Math.floor(Math.sqrt(Math.max(0, (r + 0.9) ** 2 - j * j))); p(r + 1 - half, r + 1 + j, half * 2 + 1, 1, inks[name][3]) }
  })
  const body = (r, name) => cached('body' + r + name, r * 2 + 1, r * 2 + 1, (p) => {
    const [light, mid, dark] = inks[name]
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const lit = Math.hypot(i + r * 0.3, j + r * 0.45) / r
      if (Math.hypot(i, j) <= r) p(r + i, r + j, 1, 1, lit < 0.7 ? light : lit < 1.2 ? mid : dark)
    }
  })
  function cloud(g, who, balls, name) {
    const k = unit(who)
    for (const sheet of [back, body]) for (const b of balls) {
      const r = Math.max(2, Math.round(b.r)), c = sheet === back ? r + 1 : r
      paste(g, sheet(r, name), who.x + Math.round(b.x) * k, who.ground + Math.round(b.y) * k, k, c, c)
    }
  }
  const blob = (g, who, x, y, r, name) => paste(g, puff(Math.max(1, Math.round(r)), name), who.x + x * unit(who), who.ground + y * unit(who), unit(who), Math.max(1, Math.round(r)) + 1, Math.max(1, Math.round(r)) + 1)
  const art = (key, rows, colors) => cached(key, rows[0].length, rows.length, (p) => rows.forEach((row, y) => [...row].forEach((c, x) => colors[c] && p(x, y, 1, 1, colors[c]))))
  const star = () => art('star', ['...k...', '..kyk..', 'kkywykk', 'kywwyyk', '.kyyyk.', 'kyykyyk', 'kkk.kkk'], { k: '#8a4a1c', y: '#ffd23f', w: '#fff8c8' })
  const bang = () => art('bang', ['.....k.....', '.k..krk..k.', '..krkrkrk..', '..krryrrk..', '.krryyyrrk.', 'krryywyyrrk', '.krryyyrrk.', '..krryrrk..', '..krkrkrk..', '.k..krk..k.', '.....k.....'], { k: '#8c2431', r: '#ff6b45', y: '#ffd95a', w: '#ffffff' })
  const fist = () => art('fist', ['.kkkkk.', 'kssssdk', 'ksdsdsk', 'kssssdk', '.ksssk.', '.krrrk.', '.krrdk.'], { k: EDGE, s: '#ffd3a8', d: '#dd9a6c', r: '#f4f0e6' })
  const note = (n) => art('note' + n, ['..kkkkkk', '..kccccck', '..kckkkck', '..kck.kck', '..kck.kck', '.kkck.kck', 'kccckkcck', 'kcccckcck', 'kccck.kk.', '.kkk.....'].map((r) => r.padEnd(9, '.')), { k: EDGE, c: ['#ff7bac', '#ffd257', '#6fd0ff', '#9be36b'][n] })
  // A flat pool on the paving, twice as wide as deep.
  const pool = (name, [light, mid, edge, shine]) => cached('pool' + name, 64, 36, (p) => {
    const rounds = [[32, 18, 19], [17, 20, 11], [46, 15, 12], [39, 25, 11], [24, 11, 10], [54, 21, 7]]
    const depth = (x, y) => Math.max(...rounds.map(([a, b, r]) => r - Math.hypot(x - a, (y - b) * 2)))
    for (let y = 0; y < 36; y++) for (let x = 0; x < 64; x++) {
      const d = depth(x, y)
      if (d > 0) p(x, y, 1, 1, d < 1.6 ? edge : d < 4 || y > 24 ? mid : light)
    }
    for (const [x, y, w] of [[16, 15, 7], [14, 17, 3], [40, 9, 9], [48, 11, 3], [28, 23, 5]]) p(x, y, w, 1, shine)
  })
  // --- ice ---
  const iceShape = (ride) => (ride ? { w: 26, h: 50 } : { w: 17, h: 41 })
  const iceBlock = (ride, crack) => {
    const { w, h } = iceShape(ride), W = w * 2 + 8, H = h + w + 8, x = w + 4, y = H - 5
    return cached('ice' + w + crack, W, H, (p) => {
      const dots = new Map(), dot = (a, b, c) => dots.set(a + ',' + b, c)
      for (let i = 0; i < w; i++) for (let j = 0; j <= w; j++) for (const e of [0, 1])
        dot(x + i - j, y - h - (i >> 1) - (j >> 1) - e, i < 2 || j < 2 ? 'rgba(255,255,255,.95)' : (i * 3 + j * 5) % 23 < 9 ? 'rgba(236,250,255,.85)' : 'rgba(198,236,253,.8)')
      const face = (i, j, side) => {
        if (i < 1) return 'rgba(244,253,255,.5)'
        if (i > w - 3) return side ? 'rgba(74,140,208,.6)' : 'rgba(96,170,228,.6)'
        if (j < 3) return 'rgba(74,140,208,.6)'
        const glint = (i + (h - j)) % 30
        if (!side && (glint < 3 || glint === 5) && j > 8) return 'rgba(255,255,255,.55)'
        return side ? 'rgba(96,172,230,.46)' : 'rgba(150,216,250,.34)'
      }
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
        dot(x + i, y - (i >> 1) - j, face(i, j, false))
        if (i) dot(x - i, y - (i >> 1) - j, face(i, j, true))
      }
      // Snow along the upper rim hangs down here and there.
      for (let i = 0; i < w; i++) for (const s of [-1, 1]) {
        const drip = [2, 3, 5, 4, 2, 2, 3, 6, 4, 2, 1, 2, 4][(i + (s > 0 ? 0 : 5)) % 13]
        for (let j = 0; j < drip; j++) dot(x + s * i, y - (i >> 1) - h + j, j === drip - 1 ? '#b9dcf2' : '#ffffff')
      }
      // Cracks run down from the rim.
      for (let n = 0; n < crack * 3; n++) {
        let i = [3, 11, 7, 14, 5, 9][n] * (n % 2 ? 1 : -1), j = h - 5
        for (let t = 0; t < 12 + n * 3; t++) {
          dot(x + i, y - (Math.abs(i) >> 1) - j, t % 4 ? '#ffffff' : '#3f86c4')
          j -= 1; i += [1, 0, -1, -1, 0, 1, 1][(t + n * 2) % 7]
          if (Math.abs(i) > w - 2 || j < 3) break
        }
      }
      // Crystals growing at the foot.
      for (const [a, size] of [[-w + 2, 8], [-Math.round(w * 0.55), 6], [-3, 7], [4, 10], [Math.round(w * 0.6), 7], [w - 2, 9]])
        for (let j = 0; j < size; j++) {
          const half = Math.round(((size - j) / size) * 2.4), b = y + 2 - (Math.abs(a) >> 1)
          for (let i = -half; i <= half; i++) dot(x + a + i, b - j, i < 0 ? '#f4fdff' : i ? '#7fc0ea' : '#c6ecfd')
        }
      for (const key of [...dots.keys()]) {
        const [a, b] = key.split(',').map(Number)
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!dots.has(a + i + ',' + (b + j))) dot(a + i, b + j, '#2b5f96')
      }
      for (const [key, color] of dots) p(...key.split(',').map(Number), 1, 1, color)
    })
  }
  const shard = (n) => art('shard' + n, [['..k..', '.kwk.', 'kwbbk', '.kbk.', '..k..'], ['.kk.', 'kwbk', 'kbbk', '.kk.'], ['.k.', 'kwk', 'kbk', 'kbk', '.k.']][n], { k: '#2b5f96', w: '#f4fdff', b: '#8fd0f5' })
  // Pieces thrown up from (0, high), falling to the paving around. p runs from 0 to 1.
  function scatter(g, who, p, count, high, wide, draw) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4, far = wide * (0.55 + ((i * 7) % 10) / 20) * p, ground = Math.sin(a) * far * 0.5
      const up = Math.max(0, high * (0.5 + ((i * 3) % 7) / 12) + 34 * p - (high + 42) * p * p)
      draw(i, Math.cos(a) * far, ground - up)
    }
  }
  const lights = ['#ff7bac', '#ffd257', '#6fd0ff', '#9be36b']
  const tile = (n) => cached('tile' + n, 24, 13, (p) => {
    for (let j = 0; j < 12; j++) { const half = 2 * Math.min(j, 11 - j) + 2; p(12 - half, j, half * 2, 1, EDGE); if (half > 2) { p(14 - half, j, half * 2 - 4, 1, lights[n]); if (j < 5) p(14 - half, j, 2, 1, '#ffffff') } }
  })
  const circle = (turn) => cached('rune' + turn, 68, 36, (p) => {
    for (let n = 0; n < 240; n++) for (const [r, c] of [[32, '#8d4fd0'], [31, '#d9b8ff'], [23, '#8d4fd0']]) {
      const a = (n / 240) * Math.PI * 2
      p(Math.round(34 + Math.cos(a) * r), Math.round(18 + Math.sin(a) * r * 0.5), 1, 1, c)
    }
    for (let n = 0; n < 8; n++) {
      const a = ((n + turn / 4) / 8) * Math.PI * 2, x = Math.round(34 + Math.cos(a) * 27), y = Math.round(18 + Math.sin(a) * 13.5)
      p(x - 1, y - 1, 3, 1, '#f0dcff'); p(x + (n % 2 ? 1 : -1), y, 1, 2, '#f0dcff')
    }
    // Two triangles make the star in the middle.
    for (const s of [0, Math.PI / 3]) for (let e = 0; e < 3; e++) for (let t = 0; t <= 40; t++) {
      const a = s + turn * 0.2 + (e / 3) * Math.PI * 2, b = a + (Math.PI * 2) / 3, q = t / 40
      p(Math.round(34 + (Math.cos(a) * (1 - q) + Math.cos(b) * q) * 22), Math.round(18 + (Math.sin(a) * (1 - q) + Math.sin(b) * q) * 11), 1, 1, '#a96be8')
    }
  })
  const charm = (flap) => art('charm' + flap, ['kkkkkkkk', 'kyyyyywk', 'kyrrrryk', 'kyyryyyk', 'kyrrrryk', 'kyyryyyk', 'kyrryryk', 'kyyrryyk', 'kyrryryk', 'kyyyyyyk', flap ? 'kyyyyyk.' : 'kyyyyyyk', flap ? '.kkkkk..' : '.kkkkkk.'], { k: '#7d5416', y: '#ffd95a', w: '#fff3b0', r: '#c8283c' })
  const cap = () => art('cap', ['.........kkkkkk.........', '......kkkwwwwwwkkk......', '....kkwwwwwwwwwwwwkk....', '...kwwwwwwwwwwwwwwwwk...', '..kwwwwwwwwwwwwwwwwwsk..', '.kwwwwwwwwwwwwwwwwwwssk.', '.kwwwwwswwwwwwwswwwwssk.', '.kswwskkswwwwskkswwsskk.', '..ksk...kswssk...kssk...', '...k.....ksk......kk....', '..........k.............'], { k: '#6f8fb0', w: '#ffffff', s: '#c9dff0' })
  const scorch = () => cached('scorch', 60, 32, (p) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 60; x++) {
      const d = Math.hypot(x - 30, (y - 16) * 2), rough = 20 + Math.sin(Math.atan2(y - 16, x - 30) * 9) * 5
      if (d < rough) p(x, y, 1, 1, d < rough * 0.6 ? 'rgba(38,24,32,.8)' : 'rgba(66,44,46,.5)')
    }
    // Cracks along the joints of the paving.
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 4; i < 26; i++) p(30 + sx * i, 16 + sy * (i >> 1) + (i % 7 === 3 ? 1 : 0), 1, 1, i < 14 ? '#ff9a3c' : '#5a3434')
  })
  // --- before the resident ---
  function under(g, e, who, age, now, still) {
    const k = unit(who), kind = e.kind, at = (sheet, ax, ay) => paste(g, sheet, who.x, who.ground, k, ax, ay)
    if (kind === 'iceBall') blotch(0.8)
    else if (kind === 'snow') blotch(0.9)
    else if (kind === 'glue') at(pool('glue', ['#ffc93f', '#eda52a', '#8f5414', '#fff3b0']), 32, 17)
    else if (kind === 'splash') at(pool('water', ['rgba(120,200,240,.75)', 'rgba(74,156,214,.75)', 'rgba(40,100,164,.8)', '#eafaff']), 32, 17)
    else if (kind === 'danceCandy') {
      const beat = still ? 0 : Math.floor(now / 420)
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) paste(g, tile((((i * 2 + j + beat) % 4) + 4) % 4), who.x + (i - j) * 12 * k, who.ground + (i + j) * 6 * k, k, 12, 6)
    } else if (kind === 'hexCharm') {
      at(circle(still ? 0 : Math.floor(now / 300) % 4), 34, 18)
      wisps(g, who, now, still, false)
    } else if (kind === 'bolt') {
      if (age < 0) {
        const p = 1 + age / 1500
        g.fillStyle = '#2b214055'
        for (let y = -8; y <= 8; y++) { const half = Math.round(Math.sqrt(1 - (y / 8.5) ** 2) * 26 * p); g.fillRect(Math.round(who.x - half * k), Math.round(who.ground + y * p * k), Math.round(half * 2 * k), Math.ceil(k)) }
      } else at(scorch(), 30, 16)
    } else if (kind === 'brawl') orbit(g, who, now, still, false)
    function blotch(alpha) {
      const old = g.globalAlpha
      g.globalAlpha = old * alpha
      at(pool('frost', ['#ffffff', '#e4f0fa', '#b9d4ea', '#ffffff']), 32, 17)
      g.globalAlpha = old
    }
  }
  function wisps(g, who, now, still, front) {
    for (let i = 0; i < 3; i++) {
      const a = (still ? 0.6 : now / 700) + i * 2.1, y = Math.sin(a)
      if (y > 0 !== front) continue
      for (let n = 3; n >= 0; n--) blob(g, who, Math.cos(a - n * 0.22) * 21, -20 + Math.sin(a - n * 0.22) * 9 - i * 4, 4 - n, 'gloom')
    }
  }
  // Stars go round the head of whoever lost.
  function orbit(g, who, now, still, front) {
    for (let i = 0; i < 4; i++) {
      const a = (still ? 0.5 : now / 330) + (i * Math.PI) / 2
      if (Math.sin(a) > 0 === front) paste(g, star(), who.x + Math.cos(a) * 16 * unit(who), who.ground + (-35 + Math.sin(a) * 6) * unit(who), unit(who), 3, 3)
    }
  }
  // --- after the resident ---
  const over = {
    iceBall(g, e, who, age, left, now, still) {
      const k = unit(who), { w } = iceShape(who.ride)
      if (!still && left < 420) {
        const p = 1 - left / 420
        g.globalAlpha = Math.min(1, (1 - p) * 2.5)
        scatter(g, who, p, 18, 34, 44, (i, x, y) => paste(g, shard(i % 3), who.x + x * k, who.ground + y * k, k, 2, 2))
        return
      }
      const sheet = iceBlock(!!who.ride, left < 1000 ? 2 : left < 2600 ? 1 : 0), shake = !still && left < 1500 ? Math.round(Math.sin(now / 28) * 1.5) : 0
      const grow = still ? 1 : Math.min(1, age / 240), rows = Math.max(1, Math.round(sheet.height * grow))
      const x = Math.round(who.x - (w + 4) * k) + shake, top = Math.round(who.ground + (w / 2 + 5 - sheet.height) * k)
      g.drawImage(sheet, 0, 0, sheet.width, rows, x, top + Math.round((sheet.height - rows) * k), Math.round(sheet.width * k), Math.round(rows * k))
      if (still) return
      if (age < 500) scatter(g, who, age / 500, 10, 20, 34, (i, a, b) => paste(g, shard(i % 3), who.x + a * k, who.ground + b * k, k, 2, 2))
      // A glint now here, now there.
      const t = now % 1700, spot = [[-9, -24], [8, -34], [11, -12]][Math.floor(now / 1700) % 3]
      if (t < 360) { const r = t < 180 ? 1 : 3; dab(g, who, spot[0] - r, spot[1], r * 2 + 1, 1, '#ffffff'); dab(g, who, spot[0], spot[1] - r, 1, r * 2 + 1, '#ffffff') }
    },
    glue(g, e, who, age, left, now, still) {
      // It climbs over the shoes, pulls threads and blows bubbles.
      const pull = still ? 1 : Math.round(Math.abs(Math.sin(now / 420)) * 3)
      for (const [x, high] of [[-9, 5], [-6, 9], [-1, 6], [3, 10], [7, 5]]) {
        dab(g, who, x - 1, -high - pull + 2, 4, high + pull, '#8f5414')
        dab(g, who, x, -high - pull + 3, 2, high + pull, '#ffc93f')
        dab(g, who, x, -high - pull + 3, 1, high + pull - 2, '#fff3b0')
      }
      for (let y = 0; y < 5; y++) { const half = [10, 13, 14, 12, 8][y]; dab(g, who, -half, y, half * 2, 1, y === 4 ? '#eda52a' : '#ffc93f') }
      dab(g, who, -7, 1, 5, 1, '#fff3b0')
      for (let i = 0; i < 3; i++) {
        const p = still ? 0.5 : ((now / 1500 + i * 0.37) % 1), r = Math.round(1 + p * 3), [x, y] = [[-17, 0], [16, -2], [6, 9]][i]
        if (p < 0.92) { dab(g, who, x - r, y - r, r * 2 + 1, r * 2, '#8f5414'); dab(g, who, x - r + 1, y - r + 1, r * 2 - 1, Math.max(1, r * 2 - 2), '#ffd95a'); dab(g, who, x - r + 1, y - r + 1, 1, 1, '#ffffff') }
        else for (const s of [-1, 1]) dab(g, who, x + s * 5, y - 4, 1, 1, '#ffc93f')
      }
    },
    danceCandy(g, e, who, age, left, now, still) {
      const base = g.globalAlpha
      for (let i = 0; i < 4; i++) {
        const rise = still ? i * 10 : (age / 38 + i * 12) % 48
        g.globalAlpha = base * Math.min(1, (48 - rise) / 14, rise / 6 + 0.2)
        paste(g, note(i), who.x + ([-22, 20, -17, 24][i] + (still ? 0 : Math.sin(age / 260 + i) * 3)) * unit(who), who.ground + (-4 - rise) * unit(who), unit(who), 4, 9)
      }
    },
    hexCharm(g, e, who, age, left, now, still) {
      wisps(g, who, now, still, true)
      // Stuck to the forehead, so it is out of sight on somebody who turns away.
      const x = { 0: 0, 1: -5, 2: 5, 4: 0, 5: 0 }[who.facing ?? 5]
      if (x !== undefined && !who.ride) paste(g, charm(still ? 0 : Math.floor(now / 380) % 2), who.x + x * unit(who), who.ground - 34 * unit(who), unit(who), 4, 0)
    },
    snow(g, e, who, age, left, now, still) {
      const k = unit(who)
      if (!who.ride) paste(g, cap(), who.x, who.ground - 38 * k, k, 12, 0)
      for (const [x, y, r] of [[-10, 1, 3], [9, 2, 4], [3, 4, 2]]) blob(g, who, x, y, r, 'snow')
      if (!still && age < 620) scatter(g, who, age / 620, 14, 26, 34, (i, x, y) => blob(g, who, x, y, 1 + (i % 3), 'snow'))
    },
    splash(g, e, who, age, left, now, still) {
      if (!still && age < 620) {
        const p = age / 620
        // A crown of water round the feet, the rest comes down around.
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2, far = 10 + p * 16, up = Math.sin(Math.PI * p) * 16
          dab(g, who, Math.cos(a) * far - 1, Math.sin(a) * far * 0.5 - up, 3, 2 + up / 3, '#3f86c4')
          dab(g, who, Math.cos(a) * far, Math.sin(a) * far * 0.5 - up, 1, 1 + up / 3, '#eafaff')
        }
        scatter(g, who, p, 14, 32, 30, (i, x, y) => { dab(g, who, x - 1, y - 1, 3, 4, '#3f86c4'); dab(g, who, x, y, 1, 2, '#c9f2ff') })
      }
      for (let i = 0; i < 6; i++) {
        const fall = still ? i * 5 : (i * 13 + age * 0.04) % 32, x = [-11, -7, -2, 4, 8, 11][i]
        dab(g, who, x, -32 + fall, 2, 4, '#3f86c4'); dab(g, who, x, -31 + fall, 1, 2, '#dff8ff')
      }
      const ring = still ? 5 : (age / 90) % 9
      for (const [x, y] of [[-15, 3], [13, 6]]) for (let n = 0; n < 16; n++) dab(g, who, x + Math.cos((n / 8) * Math.PI) * ring, y + Math.sin((n / 8) * Math.PI) * ring * 0.5, 1, 1, '#dff8ff')
    },
  }
  // On the way: a real ball in the air and its shadow on the paving.
  function flight(g, kind, from, to, p) {
    const k = unit(to), x = from.x + (to.x - from.x) * p, ground = from.ground + (to.ground - from.ground) * p, high = 24 + Math.sin(Math.PI * p) * 30
    const spot = { x, ground, size: to.size }
    dab(g, spot, -5, -1, 10, 3, '#2b214044'); dab(g, spot, -3, -2, 6, 5, '#2b214044')
    if (kind === 'snow' || kind === 'iceBall') {
      for (let i = 3; i > 0; i--) blob(g, { ...spot, x: x - (to.x - from.x) * 0.05 * i, ground: ground - (to.ground - from.ground) * 0.05 * i }, 0, -high + i, 4 - i, kind === 'snow' ? 'snow' : 'ice')
      blob(g, spot, 0, -high, 5, kind === 'snow' ? 'snow' : 'ice')
    } else if (kind === 'splash')
      for (let i = 0; i < 9; i++) {
        const q = Math.max(0, p - i * 0.04), s = { x: from.x + (to.x - from.x) * q, ground: from.ground + (to.ground - from.ground) * q, size: to.size }, up = 24 + Math.sin(Math.PI * q) * 18 + (i % 3) * 2
        dab(g, s, -2, -up - 2, 5, 4, '#3f86c4'); dab(g, s, -1, -up - 2, 2, 2, '#c9f2ff')
      }
    else paintItem(g, kind, Math.round(x - 10 * k), Math.round(ground - (high + 8) * k), Math.round(20 * k))
  }
  // --- thunder ---
  const jolt = (n) => { let x = 0; return Array.from({ length: 9 }, (_, i) => { const was = x; x = i === 8 ? 0 : [9, -7, 11, -9, 6, -11, 8, -6, 10, -8][(i * 3 + n * 7) % 10]; return [was, x] }) }
  function ray(g, who, x, top, high, path, wide) {
    const k = unit(who), rows = Math.ceil(high / k)
    for (const [grow, color] of [[2, '#8a4a1c'], [1, '#ffb52e'], [0, '#fff6c0']]) {
      g.fillStyle = color
      for (let j = 0; j < rows; j++) {
        const s = (j / rows) * path.length, [a, b] = path[Math.floor(s)], at = a + (b - a) * (s % 1), half = Math.max(0, wide * (1 - (j / rows) * 0.35)) / 2 + grow
        g.fillRect(Math.round(x + (at - half) * k), Math.round(top + j * k), Math.ceil(half * 2 * k), Math.ceil(k))
      }
    }
  }
  const god = { skin: [2, 9, 4, 5, 0, 0, 0, 0, 0, 0, 0], hair: 0, color: '#6a3fa6', gear: ['crown', 'heroCape', 'jacket', 'pants'] }
  // age counts from the strike here as well, so it is negative while the cloud gathers.
  function thunder(g, who, age, left, now, still, flash) {
    const k = unit(who), base = Math.max(104, who.ground - 84 * k), bolt = age >= 0 && age < 420
    if (bolt) {
      if (flash && !still && age < 90) { const old = g.globalAlpha; g.globalAlpha = 0.22; g.fillStyle = '#fff6cf'; g.fillRect(Math.round(who.x - 900), 0, 1800, 1000); g.globalAlpha = old }
      const n = still ? 0 : Math.floor(age / 70), high = who.ground - base
      if (still || n % 4 !== 2) {
        ray(g, who, who.x, base, high, jolt(n), 5)
        ray(g, who, who.x + 8 * k, base + high * 0.3, high * 0.32, [[0, 9], [9, 5], [5, 15]], 1)
        ray(g, who, who.x - 6 * k, base + high * 0.5, high * 0.3, [[0, -10], [-10, -5], [-5, -14]], 1)
      }
      // It runs off along the joints of the paving.
      for (const [sx, sy] of [[1, 0.5], [1, -0.5], [-1, 0.5], [-1, -0.5]]) for (let i = 0; i < 5; i++) {
        const far = 6 + age / 12 - i * 3
        if (far > 4 && far < 40) { dab(g, who, sx * far - 1, sy * far - 1 - (i % 2) * 2, 4, 3, '#ffb52e'); dab(g, who, sx * far, sy * far - (i % 2) * 2, 2, 1, '#fff6c0') }
      }
    }
    if (age < 1000) {
      const near = Math.min(1, (age + 1500) / 420), old = g.globalAlpha, name = bolt ? 'flash' : 'storm'
      g.globalAlpha = old * Math.min(near, (1000 - age) / 400)
      const sky = { x: who.x, ground: Math.round(base - (1 - near) * 24 - Math.max(0, age - 500) / 12 + (still ? 0 : Math.sin(now / 300) * 2)), size: who.size }
      const heap = (list) => cloud(g, sky, list.map(([x, y, r]) => ({ x, y, r })), name)
      heap([[-20, -11, 8], [-8, -16, 9], [9, -16, 9], [20, -11, 8]])
      if (typeof figure === 'function') {
        const up = age < -260, act = { arms: ['hip', !up && age < 0 ? 'up' : 'upOut'], eyes: 'angry', mouth: 'open', cheeks: 'red' }
        figure(g, { ...god, facing: 5, stride: 0, act }, sky.x, sky.ground - Math.round(4 * k), Math.round(32 * k))
        // The hammer: raised, then struck down.
        const [x, y] = !up && age < 0 ? [14, -38] : [14, -22]
        dab(g, sky, x, y, 3, 12, EDGE); dab(g, sky, x + 1, y, 1, 11, '#c98a4f')
        dab(g, sky, x - 5, y - 6, 13, 8, EDGE); dab(g, sky, x - 4, y - 5, 11, 6, '#ffc93f'); dab(g, sky, x - 4, y - 5, 11, 2, '#fff3b0'); dab(g, sky, x + 4, y - 5, 3, 6, '#eda52a')
      }
      heap([[-25, -3, 6], [25, -3, 6], [-14, -3, 9], [14, -3, 9], [0, 0, 10]])
      g.globalAlpha = old
    }
    // Smoke from the hair until the soot wears off.
    if (age > 250) {
      const old = g.globalAlpha
      for (let i = 0; i < 4; i++) {
        const p = still ? i / 4 : (age / 1700 + i / 4) % 1
        g.globalAlpha = old * Math.min(1, (age - 250) / 300, left / 1500) * (1 - p) * 0.9
        blob(g, who, Math.sin(p * 5 + i * 2) * 5 + [-5, 4, 0, 7][i], -36 - p * 26, 2 + p * 4, 'smoke')
      }
      g.globalAlpha = old
    }
  }
  // --- a fight ---
  function fight(g, spot, age, left, still) {
    const k = unit(spot), beat = still ? 0 : Math.floor(age / 110), t = still ? 0 : age / 260, out = left < 260 ? 1 - left / 260 : 0, old = g.globalAlpha
    const grow = still ? 1 : Math.min(1, 0.4 + age / 260)
    g.globalAlpha = old * 0.35
    for (let y = -11; y <= 11; y++) { const half = Math.round(Math.sqrt(1 - (y / 11.5) ** 2) * 36 * grow); dab(g, spot, -half, y + 3, half * 2, 1, '#2b2140') }
    g.globalAlpha = old * (1 - out)
    const balls = Array.from({ length: 13 }, (_, i) => {
      const inner = i > 8, a = (i / (inner ? 4 : 9)) * Math.PI * 2 + t * (inner ? -1 : 1), far = (inner ? 11 : 26) * grow * (1 + out * 0.6)
      return { x: Math.cos(a) * far, y: Math.sin(a) * far * 0.45, up: (inner ? 15 : 5) + Math.abs(Math.sin(t * 2 + i)) * 5 + out * 8, r: ((inner ? 9 : 7) + ((i + beat) % 3)) * grow }
    }).sort((a, b) => a.y - b.y)
    // A fist comes out of the dust now here, now there.
    if (!out) { const [x, y] = [[-29, -25], [29, -27], [-17, -36], [32, -15]][beat % 4]; paste(g, fist(), spot.x + x * k, spot.ground + y * k, k, 3, 3) }
    cloud(g, spot, balls.map((b) => ({ x: b.x, y: b.y - b.up, r: b.r })), 'dust')
    if (!out) {
      const [x, y] = [[16, -32], [-20, -14], [4, -20], [-14, -34], [22, -18]][beat % 5]
      paste(g, bang(), spot.x + x * k, spot.ground + y * k, k, 5, 5)
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + beat, p = still ? 0.5 : (age / 500 + i / 3) % 1; paste(g, star(), spot.x + Math.cos(a) * (20 + p * 20) * k, spot.ground + (-18 - p * 22 + Math.sin(a) * 8) * k, k, 3, 3) }
    }
    g.globalAlpha = old
  }
  // A miss: dust where the target stood and the wind of the blow.
  function miss(g, who, way, age, still) {
    const p = Math.min(1, age / 600), old = g.globalAlpha
    g.globalAlpha = old * (1 - p)
    for (let i = 0; i < 5; i++) blob(g, who, -way * (4 + i * 5 * p), i % 2 ? 3 : -1, 2 + ((i + 1) % 3) + p * 2, 'dust')
    if (!still) for (const y of [-26, -18, -10]) { dab(g, who, way > 0 ? -30 + p * 26 : 8 - p * 26, y + way * p * 10, 18, 1, '#ffffff'); dab(g, who, way > 0 ? -22 + p * 26 : 8 - p * 26, y + 1 + way * p * 10, 10, 1, '#8fb4d2') }
    g.globalAlpha = old
  }
  return { unit, paste, dab, blob, cloud, art, cached, shard, bang, under, over, flight, thunder, fight, orbit, miss, iceShape }
})()
if (typeof module !== 'undefined') module.exports = townBlows
