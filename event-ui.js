// Drawing for holiday guests: the guest on the square, winter decorations and the three games.
const eventArt = (() => {
  const E = townEvents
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
        figure(g, { skin: host.skin }, 52, 124, 96)
        if (host.drawn) dress(g, 52, 124, 96 / 54)
      }
    }
    paint()
    if (host.art && !ready()) sheet?.addEventListener('load', paint, { once: true })
    return canvas
  }
  const snowman = (g, x, feet) => crop(g, 176, 38, 16, 26, x - 16, feet - 52, 32, 52)
  const jasmine = (g, x, feet) => crop(g, 175, 0, 17, 16, x - 17, feet - 32, 34, 32)
  const globe = (g, x, feet) => crop(g, 176, 16, 16, 17, x - 16, feet - 34, 32, 34)
  // Winter things around the pine. They stay the whole season.
  function winter(g) {
    jasmine(g, 652, 486)
    snowman(g, 684, 500)
    snowman(g, 916, 500)
    globe(g, 948, 494)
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

  // A round of one game. Resolves with the list of moves the town will score.
  function play(canvas, host, round, hud) {
    const kind = host.stages[round.stage]
    const seed = E.seedOf(round)
    const g = canvas.getContext('2d')
    const { w, h } = E.view
    canvas.width = w
    canvas.height = h
    canvas.tabIndex = 0
    const start = performance.now()
    const now = () => Math.round(performance.now() - start)
    const log = []
    const block = (x, y, bw, bh, color) => {
      g.fillStyle = color
      g.fillRect(Math.round(x), Math.round(y), bw, bh)
    }
    const write = (text, x, y, size = 10, color = '#fff6d8') => {
      g.font = 'bold ' + size + 'px system-ui'
      g.textAlign = 'center'
      g.lineWidth = 3
      g.strokeStyle = '#241a3a'
      g.strokeText(text, x, y)
      g.fillStyle = color
      g.fillText(text, x, y)
    }
    const flakes = Array.from({ length: 34 }, (_, i) => [(i * 97) % w, (i * 53) % h, 9 + (i % 5) * 4])
    const say = E.game(host, kind)
    const day = host.drawn
    function sky(ms) {
      if (day) {
        for (let y = 0; y < h; y += 6) block(0, y, w, 6, ['#58bdea', '#74cbef', '#94d9f3', '#b9e8f5'][Math.min(3, Math.floor(y / 45))])
        block(270, 12, 20, 26, '#ffe27a'); block(267, 15, 26, 20, '#ffe27a'); block(272, 16, 14, 16, '#fff6c4')
        for (const [x, y, size] of [[20, 22, 34], [130, 12, 26], [220, 50, 30]]) {
          const at = ((x + ms / 180) % (w + 60)) - 50
          block(at, y, size, 8, '#f4fcff'); block(at + 6, y - 5, size - 14, 6, '#ffffff')
        }
        return
      }
      for (let y = 0; y < h; y += 6) block(0, y, w, 6, ['#1b2350', '#232d62', '#2c3873', '#37457f'][Math.min(3, Math.floor(y / 45))])
      block(262, 16, 18, 18, '#fff3c4')
      block(259, 19, 24, 12, '#fff3c4')
      for (const [x, y, speed] of flakes) block((x + Math.sin(ms / 900 + x) * 5 + w) % w, (y + (ms * speed) / 1000) % h, 2, 2, '#dbe9ff')
    }
    const scenes = {
      catch() {
        const drops = E.deal(seed)
        const held = new Set()
        let x = 160,
          last = 0
        const go = (to, ms = now()) => {
          to = Math.round(Math.max(18, Math.min(w - 18, to)))
          if (to === x) return
          x = to
          const end = log.at(-1)
          if (end && ms - end[0] < 30) end[1] = x
          else log.push([ms, x])
        }
        return {
          end: E.catchEnd + 250,
          move: (to) => go(to),
          key(code, down) {
            const dir = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code]
            if (!dir) return false
            down ? held.add(dir) : held.delete(dir)
            return true
          },
          blur: () => held.clear(),
          paint(ms) {
            const step = Math.min(50, ms - last)
            last = ms
            const dir = [...held].reduce((a, b) => a + b, 0)
            if (dir) go(x + dir * step * 0.26, ms)
            sky(ms)
            block(0, 158, w, 22, day ? '#e8b878' : '#e9f3ff')
            block(0, 158, w, 3, day ? '#6fbf5a' : '#ffffff')
            const { points, taken } = E.caught(seed, log, ms)
            drops.forEach((d, i) => {
              const k = (ms - d.at) / E.fall
              if (k < 0 || k > 1.12 || (k > 1 && taken.includes(i))) return
              const y = -14 + 160 * k
              if (!d.coal) {
                // A soft light behind it, so dark trees stand out from the night.
                block(d.x - 12, y - 14, 24, 28, '#ffffff2b')
                block(d.x - 14, y - 12, 28, 24, '#ffffff2b')
              }
              if (!d.coal) return piece(g, host, d.piece % host.pieces.length, d.x, y, 26)
              if (day) {
                // A hot chilli.
                block(d.x - 4, y - 10, 10, 18, '#5a1420'); block(d.x - 9, y + 2, 11, 9, '#5a1420')
                block(d.x - 2, y - 8, 6, 14, '#ee2d2d'); block(d.x - 7, y + 4, 8, 5, '#ee2d2d')
                block(d.x - 1, y - 6, 2, 9, '#ff8a70'); block(d.x - 1, y - 14, 4, 6, '#3c9a45')
                return
              }
              block(d.x - 9, y - 6, 18, 13, '#17131f')
              block(d.x - 6, y - 9, 12, 19, '#17131f')
              block(d.x - 5, y - 6, 6, 4, '#4d4660')
            })
            // The sack, or the foam box in summer.
            block(x - 17, 144, 34, 24, day ? '#2b5268' : '#4b1c22')
            block(x - 15, 146, 30, 21, day ? '#f4fbff' : '#c42a30')
            block(x - 15, 146, 8, 21, day ? '#ffffff' : '#e2494a')
            if (day) block(x - 15, 153, 30, 5, '#58c4dc')
            block(x - 19, 140, 38, 7, day ? '#2b5268' : '#4b1c22')
            block(x - 17, 141, 34, 5, day ? '#d6f1fa' : '#fff6e8')
            const hit = taken.findLast((i) => ms - drops[i].at - E.fall < 500)
            if (hit !== undefined) write(drops[hit].coal ? '−2' : '+1', x, 130 - (ms - drops[hit].at - E.fall) / 30, 11, drops[hit].coal ? '#ff9a86' : '#b9ff9c')
            hud(points + ' điểm', 'Cần ' + E.games.catch.goals.join(' / ') + ' điểm', Math.max(0, Math.ceil((E.catchEnd - ms) / 1000)) + ' giây')
          },
        }
      },
      pairs() {
        const count = host.pieces.length
        const table = E.cards(seed, count)
        const place = (i) => ({ x: 34 + (i % 6) * 43, y: 18 + Math.floor(i / 6) * 78 })
        let wrong = null,
          cursor = -1
        const flip = (i) => {
          const ms = now()
          if (wrong && ms < wrong.until) return
          wrong = null
          const before = E.flipped(seed, count, log)
          if (before.open.has(i) || before.first === i) return
          log.push([ms, i])
          if (before.first >= 0 && table[before.first] !== table[i]) wrong = { cards: [before.first, i], until: ms + 750 }
        }
        const at = (x, y) => table.findIndex((_, i) => {
          const c = place(i)
          return x >= c.x && x < c.x + 38 && y >= c.y && y < c.y + 66
        })
        return {
          end: E.pairsTime,
          over: () => E.flipped(seed, count, log).done,
          move: (x, y) => (cursor = at(x, y)),
          press(x, y) {
            const i = at(x, y)
            if (i >= 0) flip(i)
          },
          key(code, down) {
            const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 }[code]
            if (step) {
              if (down) cursor = (Math.max(0, cursor) + step + 12) % 12
              return true
            }
            if (code !== 'Space' && code !== 'Enter') return false
            if (down && cursor >= 0) flip(cursor)
            return true
          },
          paint(ms) {
            sky(ms)
            if (wrong && ms >= wrong.until) wrong = null
            const state = E.flipped(seed, count, log)
            table.forEach((k, i) => {
              const { x, y } = place(i)
              const shown = state.open.has(i) || state.first === i || wrong?.cards.includes(i)
              block(x - 2, y - 2, 42, 70, cursor === i ? '#ffe08a' : '#241a3a')
              block(x, y, 38, 66, shown ? '#fff6dc' : day ? '#1f8fae' : '#b52a36')
              if (shown) piece(g, host, k, x + 19, y + 33, 32)
              else {
                block(x + 3, y + 3, 32, 60, day ? '#39b3c9' : '#d1414a')
                block(x + 17, y + 3, 4, 60, '#ffd257')
                block(x + 3, y + 31, 32, 4, '#ffd257')
              }
              if (state.open.has(i)) block(x, y + 62, 38, 4, '#63b957')
            })
            hud(state.open.size / 2 + '/6 cặp', 'Lật sai ' + state.misses + ' · 3 sao khi sai tối đa 4', Math.max(0, Math.ceil((E.pairsTime - ms) / 1000)) + ' giây')
          },
        }
      },
      drop() {
        const throwIt = () => {
          const ms = now()
          const before = E.delivered(log).throws
          if (before.length >= E.presents || ms < (before.at(-1)?.at ?? -Infinity) + 350) return
          log.push([ms, 0])
        }
        const finished = (ms) => {
          const { filled, throws } = E.delivered(log)
          return (filled.size === 5 || throws.length >= E.presents) && ms > throws.at(-1).at + E.thrown + 700
        }
        return {
          end: E.dropTime + E.thrown,
          over: finished,
          press: throwIt,
          key(code, down, repeat) {
            if (code !== 'Space' && code !== 'Enter') return false
            if (down && !repeat) throwIt()
            return true
          },
          paint(ms) {
            sky(ms)
            const { throws } = E.delivered(log)
            const done = new Set(throws.filter((t) => t.house >= 0 && ms > t.at + E.thrown).map((t) => t.house))
            if (day) {
              // The road on the dyke, and children waiting below.
              block(0, 50, w, 5, '#c99a62'); block(0, 55, w, 125, '#7cc462')
              for (let i = 0; i < 40; i++) block((i * 67) % w, 61 + ((i * 41) % 116), 3, 2, i % 3 ? '#63ab4e' : '#a4dd7c')
              E.chimneys.forEach((x, i) => {
                const fed = done.has(i), hop = fed && !still() ? Math.abs(Math.round(Math.sin(ms / 130 + i) * 4)) : 0
                const y = 170 - hop
                block(x - 13, 167, 26, 4, '#4f9440')
                figure(g, { skin: [9, 11, 12, 15, 10][i] }, x, y, 40)
                if (fed) { piece(g, host, 0, x, y - 46, 18); write('✓', x + 18, y - 32, 12, '#f2ff9c') }
              })
            } else E.chimneys.forEach((x, i) => {
              const wall = ['#8d5a4a', '#6d6a8a', '#7a5a78', '#5d7580', '#8a6a48'][i]
              block(x - 26, 140, 52, 40, wall)
              for (let j = 0; j < 16; j++) block(x - 14 - j, 124 + j, 28 + j * 2, 1, j < 5 ? '#f4faff' : '#5b2f38')
              block(x - 9, 108, 18, 22, '#8c3a34')
              block(x - 11, 104, 22, 6, '#f4faff')
              block(x - 7, 109, 14, 3, '#2b1520')
              block(x - 18, 152, 12, 12, done.has(i) ? '#ffd860' : '#33304e')
              block(x + 6, 152, 12, 12, done.has(i) ? '#ffd860' : '#33304e')
              if (done.has(i)) write('✓', x, 98, 12, '#b9ff9c')
            })
            for (const t of throws) {
              const k = (ms - t.at) / E.thrown
              if (k < 0 || k > (t.house >= 0 ? 1 : 1.5)) continue
              piece(g, host, host.throws ?? 5, t.x, (day ? 40 : 44) + 62 * k * k, 18)
            }
            const { x, left } = E.sleigh(ms)
            g.save()
            g.translate(x, 0)
            if (left) g.scale(-1, 1)
            const bob = Math.round(Math.sin(ms / 160) * 2)
            if (day) {
              // The box is over x, where the ice cream falls from.
              stamp(g, bicycle(), -15, 0, 47, 52)
              figure(g, { skin: host.skin, facing: 2 }, 17, 42 + bob / 2, 32)
              dress(g, 17, 42 + bob / 2, 32 / 54)
            } else {
            for (const dx of [26, 44]) {
              // Reindeer.
              block(dx, 30 - bob, 13, 7, '#a5673c')
              block(dx + 10, 24 - bob, 7, 8, '#a5673c')
              block(dx + 10, 19 - bob, 2, 5, '#e6c79a')
              block(dx + 15, 19 - bob, 2, 5, '#e6c79a')
              block(dx + 17, 27 - bob, 2, 2, dx > 30 ? '#ff4b3e' : '#3a2434')
              block(dx + 1, 37 - bob, 2, 6 + bob, '#6f4026')
              block(dx + 10, 37 - bob, 2, 6 - bob, '#6f4026')
            }
            block(12, 32 + bob, 32, 1, '#ffd257')
            crop(g, 192, 0, 104, 70, -14, 2 + bob, 40, 27)
            block(-16, 28 + bob, 32, 13, '#4b1c22')
            block(-14, 29 + bob, 28, 10, '#d1343c')
            block(-14, 29 + bob, 28, 3, '#ffd257')
            block(-19, 43 + bob, 40, 2, '#ffd257')
            }
            g.restore()
            hud(done.size + '/5 ' + say.unit, 'Còn ' + (E.presents - throws.length) + ' ' + say.left, Math.max(0, Math.ceil((E.dropTime - ms) / 1000)) + ' giây')
          },
        }
      },
    }
    const scene = scenes[kind]()
    const point = (e) => {
      const r = canvas.getBoundingClientRect()
      return [((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height]
    }
    canvas.onpointermove = (e) => scene.move?.(...point(e))
    canvas.onpointerdown = (e) => {
      canvas.focus({ preventScroll: true })
      const p = point(e)
      scene.move?.(...p)
      scene.press?.(...p)
    }
    const key = (e, down) => {
      if (e.code === 'Escape' || !scene.key?.(e.code, down, e.repeat)) return
      e.preventDefault()
      e.stopPropagation()
    }
    canvas.onkeydown = (e) => key(e, true)
    canvas.onkeyup = (e) => key(e, false)
    canvas.onblur = () => scene.blur?.()
    canvas.focus({ preventScroll: true })
    return new Promise((done) => {
      function frame() {
        // The window was closed or shows another page: this try is dropped and can be played again.
        if (!canvas.isConnected) return done(null)
        const ms = now()
        scene.paint(ms)
        if (ms < scene.end && !scene.over?.(ms)) return requestAnimationFrame(frame)
        canvas.onpointermove = canvas.onpointerdown = canvas.onkeydown = canvas.onkeyup = null
        done(log)
      }
      frame()
    })
  }
  return { icon, portrait, winter, dress, stall, guest, play, piece }
})()
