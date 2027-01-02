// Drawing for holiday guests: the guest on the square and the vehicles of the trips.
const eventArt = (() => {
  const sheet = scenery('assets/retro/xmas.png')
  const ready = () => !!sheet?.naturalWidth
  const still = () => !!motionPreference?.matches
  function crop(g, x, y, w, h, dx, dy, dw, dh) {
    if (!ready()) return
    const before = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    g.drawImage(sheet, x, y, w, h, Math.round(dx), Math.round(dy), dw, dh)
    g.imageSmoothingEnabled = before
  }
  // Summer pieces, 16 x 16 with a dark edge added around each. Same order as the pieces of 'cream'.
  const summer = [
    (p) => { p(5, 1, 6, 1, '#ff9fb8'); p(4, 2, 8, 8, '#ff7d9d'); p(4, 6, 8, 4, '#fff0c9'); p(5, 3, 1, 5, '#ffd3df'); p(7, 3, 1, 5, '#e85f83'); p(9, 3, 1, 5, '#e85f83'); p(7, 10, 2, 4, '#d9a05b') },
    (p) => { p(5, 2, 6, 1, '#fff6dc'); p(4, 3, 8, 3, '#fff0c9'); p(3, 5, 10, 2, '#ff9fb8'); p(5, 3, 2, 1, '#ffffff'); p(9, 1, 2, 2, '#e23b3b'); for (let i = 0; i < 7; i++) p(4 + Math.ceil(i / 2), 7 + i, 8 - 2 * Math.ceil(i / 2), 1, i % 2 ? '#c98440' : '#e8ad62') },
    (p) => { for (let i = 0; i < 8; i++) p(7 - i * 0.75 | 0, 2 + i, 2 + Math.floor(i * 1.5), 1, '#f04a50'); p(1, 10, 14, 1, '#f04a50'); p(1, 11, 14, 1, '#f3ffd9'); p(1, 12, 14, 1, '#4fb857'); p(2, 13, 12, 1, '#2d8a45'); for (const [x, y] of [[7, 5], [5, 8], [9, 8], [7, 9], [11, 10], [3, 10]]) p(x, y, 1, 1, '#3a1c24') },
    (p) => { p(9, 1, 4, 1, '#f04a50'); p(9, 1, 1, 5, '#f04a50'); p(3, 4, 10, 1, '#f4fff0'); p(4, 5, 8, 9, '#d6e86a'); p(4, 5, 8, 2, '#f0f8b8'); p(5, 7, 2, 2, '#f7ffe0'); p(9, 8, 2, 2, '#f7ffe0'); p(4, 5, 1, 8, '#f4fff0'); p(5, 13, 6, 1, '#b3c944') },
    (p) => { for (let i = 0; i < 5; i++) { p(8 - i, 1 + i, i + 1, 1, '#ff5d4f'); p(9, 1 + i, i, 1, '#ffd447'); p(4 + i, 6 + i, 5 - i, 1, '#4ac0ee'); p(9, 6 + i, 4 - i, 1, '#6fd06a') } p(8, 1, 1, 10, '#fff6dc'); p(7, 11, 1, 1, '#ff5d4f'); p(6, 12, 1, 1, '#ffd447'); p(5, 13, 1, 1, '#ff5d4f'); p(4, 14, 1, 1, '#ffd447') },
    (p) => { for (let i = 0; i < 4; i++) { p(4 - i, 5 + i * 2, 3, 2, '#d8f0e8'); p(9 + i, 5 + i * 2, 3, 2, '#d8f0e8') } p(3, 8, 1, 3, '#9cc7ba'); p(12, 8, 1, 3, '#9cc7ba'); p(5, 2, 6, 3, '#7a5230'); p(4, 2, 2, 2, '#e8413c'); p(10, 2, 2, 2, '#e8413c'); p(6, 5, 4, 8, '#96683a'); p(6, 7, 4, 1, '#6b4526'); p(6, 9, 4, 1, '#6b4526'); p(7, 13, 2, 1, '#6b4526') },
    (p) => { p(6, 1, 4, 5, '#f0392f'); p(1, 5, 5, 4, '#f0392f'); p(10, 5, 5, 4, '#ff6a4d'); p(3, 10, 4, 4, '#f0392f'); p(9, 10, 4, 4, '#e02c2a'); p(5, 5, 6, 6, '#ff5140'); p(7, 7, 2, 2, '#ffd447'); p(7, 3, 1, 3, '#ffd447'); p(10, 7, 2, 1, '#ffd447'); p(4, 7, 2, 1, '#ffd447') },
    (p) => { p(1, 6, 14, 1, '#ff9d2e'); p(1, 5, 1, 4, '#ff9d2e'); p(14, 5, 1, 4, '#ff9d2e'); for (const x of [2, 9]) { p(x, 5, 5, 6, '#ffb84d'); p(x + 1, 6, 3, 4, '#39a9e0'); p(x + 1, 6, 1, 2, '#d8f6ff') } p(7, 7, 2, 1, '#ff9d2e') },
  ]
  function edged(key, w, h, paint) {
    const flat = propArt.cached(key + ':flat', w, h, paint)
    return propArt.cached(key, w, h, (p, g) => {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(flat, dx, dy, w, h)
      g.globalCompositeOperation = 'source-in'
      p(0, 0, w, h, '#3a2434')
      g.globalCompositeOperation = 'source-over'
      g.drawImage(flat, 0, 0, w, h)
    })
  }
  function stamp(g, sprite, x, y, w, h) {
    const before = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    g.drawImage(sprite, Math.round(x), Math.round(y), w, h)
    g.imageSmoothingEnabled = before
  }
  // One collectible, centred on x, y.
  function piece(g, host, i, x, y, size) {
    if (host.art) return crop(g, (i % 4) * 32, Math.floor(i / 4) * 32, 32, 32, x - size / 2, y - size / 2, size, size)
    if (host.drawn) return stamp(g, edged('summer:' + (i % summer.length), 16, 16, summer[i % summer.length]), x - size / 2, y - size / 2, size, size)
    const row = festivalRows[host.key]
    if (row != null && drawFestivalTile(g, row * 8 + i % 8, x - size / 2, y - size / 2, size)) return
    g.save()
    g.font = Math.round(size * 0.78) + 'px system-ui'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#3a2434'
    g.fillText(host.pieces[i % host.pieces.length][1], x, y + size * 0.05)
    g.restore()
  }
  function icon(host, i, size = 32) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    canvas.className = 'eventIcon'
    canvas.style.width = canvas.style.height = size + 'px'
    canvas.setAttribute('aria-hidden', 'true')
    const paint = () => {
      const g = canvas.getContext('2d')
      g.clearRect(0, 0, 32, 32)
      piece(g, host, i, 16, 16, 32)
    }
    paint()
    if (festivalRows[host.key] != null && !festivalSheet?.naturalWidth)
      festivalSheet?.addEventListener('load', paint, { once: true })
    if (host.art && !ready()) sheet?.addEventListener('load', paint, { once: true })
    return canvas
  }
  function portrait(host, happy) {
    const canvas = document.createElement('canvas')
    canvas.width = 104
    canvas.height = 128
    canvas.className = 'eventHost'
    canvas.setAttribute('aria-label', host.name)
    const paint = () => {
      const g = canvas.getContext('2d')
      g.clearRect(0, 0, 104, 128)
      if (host.art) crop(g, 192 + (happy ? 104 : 0), 0, 104, 128, 0, 0, 104, 128)
      else {
        // Costumes drawn over a resident fit the shorter legs.
        figure(g, { skin: host.skin, sitting: !!host.drawn }, 52, 124, 96)
        if (host.drawn) dress(g, 52, 124, 96 / 54)
      }
    }
    paint()
    if (host.art && !ready()) sheet?.addEventListener('load', paint, { once: true })
    return canvas
  }
  // A palm-leaf hat and a towel over the shoulder, on a figure k times the size used on the square.
  function dress(g, x, feet, k) {
    const hat = edged('creamHat', 36, 18, (p) => {
      for (let i = 0; i < 13; i++) p(17 - Math.round(i * 1.25), 2 + i, 2 + Math.round(i * 2.5), 1, i % 4 === 3 ? '#d6ad62' : i > 10 ? '#c4964c' : '#f3d896')
      p(16, 3, 2, 8, '#fff0bd')
    })
    stamp(g, hat, x - 18 * k, feet - 57 * k, 36 * k, 18 * k)
    const towel = edged('creamTowel', 10, 18, (p) => { p(2, 1, 5, 15, '#f7fbff'); p(2, 5, 5, 2, '#e2544c'); p(2, 11, 5, 2, '#e2544c') })
    stamp(g, towel, x + 3 * k, feet - 27 * k, 10 * k, 18 * k)
  }
  // Uncle's bicycle with the foam box, facing right. 47 x 52 like the other stalls.
  const bicycle = () => edged('creamBike', 47, 52, (p) => {
    // Umbrella.
    p(15, 9, 2, 22, '#b98a55')
    for (let y = 0; y < 8; y++) for (let x = 0; x < 28; x++) {
      if (Math.abs(x - 13.5) > 4 + y * 1.45) continue
      p(2 + x, 1 + y, 1, 1, Math.floor(x / 4) % 2 ? '#fff6dc' : '#39b3c9')
    }
    // Box, with a popsicle painted on it.
    p(3, 20, 24, 16, '#f4fbff'); p(3, 20, 24, 3, '#58c4dc'); p(3, 33, 24, 3, '#c9dfe8'); p(1, 18, 28, 2, '#ffffff')
    p(9, 24, 5, 6, '#ff7d9d'); p(11, 30, 1, 3, '#d9a05b'); p(17, 24, 5, 3, '#fff0c9'); p(18, 27, 3, 4, '#e8ad62')
    // Wheels and frame.
    for (const cx of [10, 37]) {
      for (let a = 0; a < 40; a++) p(cx + Math.round(Math.cos(a * 0.157) * 7), 43 + Math.round(Math.sin(a * 0.157) * 7), 1, 1, '#4b4452')
      p(cx - 6, 43, 13, 1, '#b8c0c8'); p(cx, 37, 1, 13, '#b8c0c8'); p(cx - 1, 42, 3, 3, '#e2544c')
    }
    p(10, 37, 14, 2, '#d1343c'); p(24, 36, 11, 2, '#d1343c')
    for (let i = 0; i < 8; i++) { p(23 - i, 38 + Math.round(i * 0.7), 2, 2, '#d1343c'); p(33 + Math.round(i / 2), 28 + i * 2, 2, 2, '#d1343c') }
    p(31, 27, 8, 2, '#4b4452'); p(37, 26, 3, 3, '#4b4452')
  })
  function bell(g, x, y, k, ring) {
    const dx = ring ? Math.round(Math.sin(Date.now() / 45) * 1.5) * k : 0
    g.fillStyle = '#7a4a0c'; g.fillRect(x + dx - 4 * k, y - k, 8 * k, 7 * k)
    g.fillStyle = '#ffd257'; g.fillRect(x + dx - 3 * k, y, 6 * k, 5 * k)
    g.fillStyle = '#fff3b0'; g.fillRect(x + dx - 2 * k, y, k, 3 * k)
  }
  // Each seasonal stall shares the same baseline and keeps the goods on the counter.
  function stall(g, host, x, feet) {
    if (!host.drawn && propArt.iso(g, 'stall-' + host.key, x, feet - 30)) {
      for (let i = 0; i < 3; i++) piece(g, host, i, x - 6 + i * 17, feet - 50 - i * 8, 16)
      return
    }
    if (host.art) return crop(g, 128, 12, 47, 52, x - 47, feet - 104, 94, 104)
    if (host.drawn) {
      stamp(g, bicycle(), x - 47, feet - 104, 94, 104)
      // He rings now and then.
      return bell(g, x + 20, feet - 62, 1, !still() && Date.now() % 7000 > 5900)
    }
    const index = festivalRows[host.key]
    if (index != null && festivalSheet?.naturalHeight >= 184) {
      const smooth = g.imageSmoothingEnabled
      g.imageSmoothingEnabled = false
      g.drawImage(festivalSheet, index * 64, 128, 64, 56, x - 64, feet - 112, 128, 112)
      g.imageSmoothingEnabled = smooth
      for (let i = 0; i < 4; i++) piece(g, host, i, x - 24 + i * 16, feet - 50, 16)
      return
    }
    const [dark, bright] = host.awning
    const sheet = propArt.cached('stall:' + host.key, 47, 52, (p) => {
      p(4, 14, 3, 37, '#6b3a2a'); p(40, 14, 3, 37, '#6b3a2a')
      p(7, 16, 33, 16, '#3f2430')
      p(3, 31, 41, 19, '#4b2a24'); p(4, 32, 39, 17, '#a9633a'); p(3, 30, 41, 3, '#e3a55c')
      for (let i = 0; i < 6; i++) p(4 + i * 7, 37, 1, 11, '#87492c')
      p(0, 2, 47, 14, '#3b2430')
      for (let i = 0; i < 9; i++) { p(1 + i * 5, 3, 5, 11, i % 2 ? bright : dark); p(2 + i * 5, 14, 3, 2, i % 2 ? bright : dark) }
      p(1, 3, 45, 1, '#fff3c4')
    })
    const before = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    g.drawImage(sheet, x - 47, feet - 104, 94, 104)
    g.imageSmoothingEnabled = before
    for (let i = 0; i < 4; i++) piece(g, host, i, x - 27 + i * 18, feet - 53, 17)
    if (host.key === 'tet') {
      drawFestivalTile(g, 7, x - 48, feet - 76, 22)
      drawFestivalTile(g, 30, x + 20, feet - 66, 20)
    }
  }
  // The guest waves once in a while.
  function guest(g, x, feet) {
    const t = still() ? 0 : Date.now()
    const wave = t % 6000 > 4300
    const frame = (wave ? 2 : 0) + (Math.floor(t / (wave ? 180 : 640)) % 2)
    g.save()
    g.globalAlpha = 0.25
    g.fillStyle = '#241a28'
    g.fillRect(x - 12, feet - 1, 24, 3)
    g.restore()
    // As tall as a resident.
    crop(g, frame * 40, 128, 40, 48, x - 21, feet - 48, 40, 48)
  }
  // Santa's sleigh with two reindeer, or the ice cream bicycle. What it drops falls from x. Trips: trip-ui.js.
  function vehicle(g, host, x, top, ms) {
    const p = propArt.pen(g), bob = still() ? 0 : Math.round(Math.sin(ms / 160) * 2)
    if (host.drawn) {
      stamp(g, bicycle(), x - 15, top, 47, 52)
      figure(g, { skin: host.skin, facing: 2 }, x + 17, top + 42 + bob / 2, 32)
      return dress(g, x + 17, top + 42 + bob / 2, 32 / 54)
    }
    const block = (a, b, w, h, color) => p(x + a, top + b, w, h, color)
    for (const dx of [26, 44]) {
      block(dx - 1, 29 - bob, 15, 9, '#3b2430'); block(dx + 9, 23 - bob, 9, 10, '#3b2430')
      block(dx, 30 - bob, 13, 7, '#b87444'); block(dx, 30 - bob, 13, 2, '#dba06c')
      block(dx + 10, 24 - bob, 7, 8, '#b87444'); block(dx + 13, 26 - bob, 1, 2, '#3b2430')
      for (const a of [10, 15]) { block(dx + a, 18 - bob, 2, 6, '#f0d6a8'); block(dx + a - 1, 18 - bob, 4, 1, '#f0d6a8') }
      block(dx + 17, 27 - bob, 2, 2, dx > 30 ? '#ff4b3e' : '#3b2430')
      block(dx + 1, 37 - bob, 2, 6 + bob, '#7c4a2c'); block(dx + 10, 37 - bob, 2, 6 - bob, '#7c4a2c')
      block(dx + 4, 30 - bob, 3, 8, '#e0342f'); block(dx + 5, 34 - bob, 1, 2, '#ffd447')
    }
    block(12, 32 + bob, 32, 1, '#ffd257')
    crop(g, 192, 0, 104, 70, x - 14, top + 2 + bob, 40, 27)
    block(-18, 26 + bob, 6, 15, '#3b2430'); block(-17, 27 + bob, 4, 13, '#e0483f')
    block(-16, 28 + bob, 32, 13, '#3b2430'); block(-14, 29 + bob, 28, 10, '#d1343c'); block(-14, 29 + bob, 28, 3, '#ffd257'); block(-12, 35 + bob, 24, 2, '#a8222c')
    block(-20, 43 + bob, 42, 3, '#3b2430'); block(-19, 43 + bob, 40, 2, '#ffd257')
  }
  return { icon, portrait, dress, stall, guest, piece, vehicle }
})()
