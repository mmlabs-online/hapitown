// The trips of the holiday guests: input, sound, the frame around every game and five of the pictures.
// Rules: trips.js. Climbing, torch, kite and drums are painted in trip-ui2.js.
const tripArt = (() => {
  const T = townTrips, { w: W, h: H } = T.view
  const { text, thing, backdrop, garland, cheer, drift, marks, star, hud, ground } = centerArt.kit
  const still = () => !!motionPreference?.matches
  const edge = '#3b2430'
  const backs = { noel: 'snow', tet: 'spring', cream: 'summer', moon: 'moon', ween: 'spooky' }
  // Eight things that cannot be mistaken for one another.
  const shelf = { noel: [0, 3, 4, 5, 6, 8, 14, 15] }
  const friends = { noel: ['santaPal', 'reindeer', 'snowPal'], tet: ['lionPup', 'zodDragon', 'zodCat'], cream: ['conePal', 'melonPal', 'crabPal'], moon: ['jadeRabbit', 'lionPup'], ween: ['ghostPal', 'pumpkinPal', 'nightKitty'] }
  const pals = (key) => friends[key].filter((k) => townRules.pets.includes(k))
  const faces = [3, 9, 6, 11, 12, 2, 15, 10]
  const good = (g, host, seed, slot, x, y, size) => { const i = T.goods(seed)[slot]; eventArt.piece(g, host, shelf[host.key]?.[i] ?? i, x, y, size) }

  const paint = {
    order(g, p, v, c) {
      const { ms, time, seed, host, key } = c, since = ms - v.from, wish = T.wish(seed, v.n)
      const night = key === 'moon' || key === 'noel'
      garland(g, p, [[0, 30], [80, 38], [160, 32], [240, 38], [W, 30]], night, time)
      cheer(g, pals(key).slice(0, 2), [[24, 118], [298, 118]], time, v.streak > 3)
      // The next guests wait behind.
      for (const n of [2, 1]) figure(g, { skin: faces[T.wish(seed, v.n + n).face], facing: 1, stride: 0 }, 214 + n * 24, 119, 34)
      const come = Math.min(1, Math.max(0, (since + T.pause) / T.pause)), x = Math.round(214 - 54 * come)
      const hop = still() ? 0 : Math.abs(Math.sin(time / 260)) * 2
      figure(g, { skin: faces[wish.face], facing: come < 1 ? 1 : 0, stride: 0 }, x, 124 - hop, 50)
      // The one who was served walks off happily.
      const gone = v.served ? ms - v.served.ms : 9e9
      if (gone < 700) figure(g, { skin: faces[T.wish(seed, v.served.n).face], facing: 1, stride: gone % 240 < 120 ? 1 : -1 }, 150 - gone * 0.17, 124, 50)
      // Counter with the tray.
      p(0, 116, W, 64, edge); p(0, 118, W, 62, '#8a4a30'); p(0, 118, W, 5, '#d99658'); p(0, 118, W, 1, '#f7c98a'); p(0, 123, W, 2, '#5f2f24')
      for (let i = 0; i < W; i += 32) { p(i, 125, 1, 55, '#6f3826'); p(i + 1, 125, 1, 55, '#a05a3a') }
      const last = v.marks[v.marks.length - 1]
      T.tray.forEach((a, i) => {
        const fresh = last && ms - last.ms < 180 && last.x === a && last.y === 140, d = fresh ? 2 : 0
        const next = c.demo && wish.list[v.got] === i
        p(a - 22, 128 + d, 44, 44, edge); p(a - 20, 130 + d, 40, 40, last?.kind === 'bad' && fresh ? '#ff9a86' : fresh || next ? '#ffe9a0' : '#fff3d6')
        p(a - 20, 130 + d, 40, 3, '#ffffff'); p(a - 20, 167 + d, 40, 3, '#dfc08c')
        good(g, host, seed, i, a, 149 + d, 32)
        p(a - 21, 129 + d, 9, 9, edge); g.font = '800 8px system-ui'; g.textAlign = 'center'; g.fillStyle = '#ffe075'; g.fillText(i + 1, a - 16.5, 136 + d)
      })
      if (since < 0) return
      // What the guest is asking for, with the time left along the edge.
      const wide = wish.list.length * 32 + 12, l = 160 - wide / 2, left = Math.max(0, 1 - since / wish.patience)
      p(l - 2, 30, wide + 4, 42, edge); p(l, 32, wide, 38, '#fffaf0'); p(156, 72, 8, 3, edge); p(157, 70, 6, 3, '#fffaf0')
      p(l + 4, 65, wide - 8, 3, '#e8d8bc'); p(l + 4, 65, Math.round((wide - 8) * left), 3, left < 0.3 ? '#f0503c' : '#5cc26a')
      wish.list.forEach((slot, i) => {
        const a = l + 22 + i * 32, now = i === v.got
        if (now) { p(a - 15, 33, 30, 30, '#ffc83c'); p(a - 13, 35, 26, 26, '#fff0b8') }
        g.globalAlpha = i < v.got ? 0.35 : 1
        good(g, host, seed, slot, a, 48, 26)
        g.globalAlpha = 1
        if (i < v.got) for (let j = 0; j < 9; j++) p(a - 6 + j, 50 + (j < 3 ? j : 5 - j), 3, 4, '#2fa04c')
      })
    },

    deliver(g, p, v, c) {
      const { ms, time, seed, host } = c, day = !!host.drawn, at = T.rolled(ms), list = T.doors(seed)
      if (day) {
        p(0, 88, W, 5, '#b98a55'); p(0, 86, W, 3, '#dcb47c'); p(0, 93, W, H - 93, '#7cc462')
        for (let i = 0; i < 46; i++) p((((i * 67 - at) % (W + 20)) + W + 20) % (W + 20) - 10, 97 + ((i * 41) % 80), 4, 2, i % 3 ? '#63ab4e' : '#a4dd7c')
        for (let i = 0; i < 9; i++) { const x = (((i * 44 - at * 1.0) % 396) + 396) % 396 - 30; p(x, 74, 3, 13, edge); p(x + 1, 75, 1, 12, '#f7f7ef'); p(x, 74, 3, 3, '#e2544c') }
      } else {
        // Rooftops far away glide slower than the street.
        p(0, 126, W, 54, '#7f94c4')
        for (let i = 0; i < 8; i++) { const x = (((i * 56 - at * 0.35) % 448) + 448) % 448 - 60; for (let j = 0; j < 20; j++) p(x - j, 118 + j, 20 + j * 2, 1, j < 4 ? '#c9d8f0' : '#5c6ea6'); p(x - 14, 138, 48, 42, '#54659c'); p(x, 146, 7, 8, '#ffd87890') }
        p(0, 172, W, 8, '#eef6ff')
      }
      list.forEach((o, i) => {
        const x = Math.round(o.x - at), done = v.taken.has(i)
        if (x < -50 || x > W + 50) return
        if (day) {
          p(x - 15, 160, 30, 4, '#4f9440')
          if (o.kind === 'bad') { propArt.disc(p, x, 148, 19, 17, '#ff405030'); return thing(g, townRules.pets.includes('pepperDog') ? 'pepperDog' : 'crabPal', x, 146, 34, Math.floor(time / 170) % 3, null) }
          if (o.kind === 'gold') propArt.disc(p, x, 138, 22, 24, '#ffe05a70')
          const hop = still() ? 0 : Math.abs(Math.sin(time / (done ? 90 : 220) + i)) * (done ? 6 : 2)
          figure(g, { skin: faces[o.look], facing: 0, stride: 0 }, x, 162 - hop, 42)
          if (o.kind === 'gold') star(p, x, 112 - hop, true, 1)
          if (done) eventArt.piece(g, host, 1, x + 14, 136 - hop, 18)
          return
        }
        const wall = ['#a8614c', '#7672a0', '#8f6488', '#5f8590', '#a8794c'][o.look], lit = o.kind !== 'bad' || done
        p(x - 28, 142, 56, 38, edge); p(x - 26, 142, 52, 38, wall); p(x + 20, 142, 6, 38, '#00000026')
        for (let j = 0; j < 18; j++) { p(x - 15 - j, 124 + j, 30 + j * 2, 1, edge); p(x - 13 - j, 124 + j, 26 + j * 2, 1, j < 7 ? '#ffffff' : j < 9 ? '#c8dcf4' : '#8a3a3c') }
        p(x - 12, 106, 24, 22, edge); p(x - 10, 108, 20, 20, '#b04f42'); for (let j = 0; j < 3; j++) p(x - 10 + (j % 2) * 5, 112 + j * 5, 10, 1, '#7c3230')
        p(x - 14, 102, 28, 7, edge); p(x - 12, 103, 24, 5, '#ffffff')
        for (const a of [-19, 7]) { p(x + a, 151, 12, 13, edge); p(x + a + 1, 152, 10, 11, lit ? (o.kind === 'gold' ? '#ffec8a' : '#ffc84a') : '#2b2a48'); p(x + a + 5, 152, 2, 11, edge) }
        p(x - 4, 164, 8, 16, edge); p(x - 3, 165, 6, 15, '#6b3c2c')
        if (o.kind === 'gold' && !done) { propArt.disc(p, x, 92, 14, 14, '#ffe05a50'); star(p, x, 92 + (still() ? 0 : Math.sin(time / 200) * 2), true, 1) }
        if (o.kind === 'bad' && !done) propArt.flames(p, x, 106, time)
        if (done) { p(x - 1, 94, 3, 3, '#ff7d9d'); for (let j = 0; j < 3; j++) p(x - 4 + j * 4, 88 - ((time / 30 + j * 9) % 22), 3, 3, ['#ffd447', '#ff9ac0', '#ffffff'][j]) }
      })
      // Whatever is dropped lands under this mark.
      const aim = T.rider + T.carry, low = day ? 168 : 98
      for (let i = 0; i < 4; i++) p(aim - 4 + i, low + (day ? 3 - i : i), 9 - i * 2, 1, '#fff6dc')
      for (const f of v.flying) {
        const k = (ms - f.ms) / T.thrown
        eventArt.piece(g, host, day ? 1 : 5, f.x + (f.to - f.x) * k - at, (day ? 74 : 62) + (day ? 66 : 44) * k * k, 20)
      }
      eventArt.vehicle(g, host, T.rider, day ? 38 : 26, time)
    },

    bells(g, p, v, c) {
      const { ms, time, host } = c, size = [17, 16, 15, 14, 13], colors = ['#e8483c', '#f2a02c', '#ffd447', '#57b86a', '#4f9ae0']
      propArt.sceneArt(g, 'pine', 268, 178, time, 0.5)
      cheer(g, pals(host.key), [[22, 176], [304, 178], [232, 176]], time, v.streak > 0)
      eventArt.guest(g, 62, 174)
      const listening = ms < v.ready, k = (ms - v.from) / T.step(v.n), now = listening && k >= 0 && k % 1 < 0.72 ? v.tune[Math.floor(k)] : -1
      const rung = v.rung[v.rung.length - 1]
      p(0, 44, W, 5, edge); p(0, 45, W, 3, '#2f8f5a')
      for (let i = 0; i < W; i += 9) { p(i, 41 + (i % 2) * 2, 7, 5, i % 4 ? '#237548' : '#3fae6c'); if (i % 27 === 0) p(i + 2, 47, 4, 4, '#e8352e') }
      T.bellX.forEach((x, i) => {
        const hit = rung && rung.i === i && ms - rung.ms < 420, on = now === i || (hit && rung.right), r = size[i]
        const a = on || hit ? Math.round(Math.sin(ms / 40) * 3) : 0
        p(x - 1, 49, 2, 20, '#d8b060')
        if (on) { propArt.disc(p, x, 88, 30, 30, '#fff2a040'); propArt.disc(p, x, 88, 24, 24, '#fff2a070') }
        if (hit && !rung.right) propArt.disc(p, x, 88, 26, 26, '#ff405070')
        const dome = (dr, color) => { for (let j = 0; j < 30; j++) { const w = Math.round((r + dr) * (j < 8 ? Math.sqrt(1 - ((8 - j) / 9) ** 2) * 0.74 : 0.74 + ((j - 8) / 22) ** 2 * 0.32)); p(x + a - w, 69 + j, w * 2, 1, color) } }
        dome(2, edge); dome(0, on ? '#fff0a8' : colors[i])
        p(x + a - Math.round(r * 0.45), 74, 3, 17, '#ffffffa0'); p(x + a - r - 3, 98, r * 2 + 6, 6, edge); p(x + a - r - 2, 99, r * 2 + 4, 3, on ? '#ffffff' : '#ffe9a8')
        p(x + a * 2 - 4, 103, 8, 7, edge); p(x + a * 2 - 3, 104, 6, 5, '#ffc83c'); p(x - 8, 62, 7, 6, '#d8322c'); p(x + 1, 62, 7, 6, '#d8322c'); p(x - 2, 63, 4, 4, '#ff7a5c')
        p(x - 8, 115, 16, 13, edge); p(x - 7, 116, 14, 11, '#fff3d6'); g.font = '800 9px system-ui'; g.textAlign = 'center'; g.fillStyle = edge; g.fillText(i + 1, x, 125)
      })
      text(g, v.over ? 'Hết lượt!' : listening ? 'Lắng nghe…' : 'Đến lượt bạn!', 160, 148, 13, listening ? '#bfe6ff' : '#ffe05a')
      const n = v.tune.length
      for (let i = 0; i < n; i++) { const x = 160 - n * 6 + i * 12; p(x, 154, 10, 6, edge); p(x + 1, 155, 8, 4, listening ? (i < k ? '#bfe6ff' : '#6a5a70') : i < v.got ? '#7fe06a' : '#6a5a70') }
      for (let i = 0; i < 3; i++) { const x = 262 + i * 15, on = i < 3 - v.wrong, color = on ? '#ff5a5a' : '#6a5a70'; p(x, 30, 12, 9, edge); p(x + 1, 31, 4, 3, color); p(x + 7, 31, 4, 3, color); p(x + 1, 33, 10, 3, color); p(x + 3, 36, 6, 2, color) }
    },

    trace(g, p, v, c) {
      const { ms, time, seed, key, aim } = c, list = T.shapes(seed, key), carve = key === 'ween'
      const since = v.finished ? ms - v.finished.ms : 9e9, late = since < 650 || v.over, n = late ? v.finished.n : Math.min(v.n, list.length - 1), shape = list[n]
      if (carve) {
        g.drawImage(propArt.cached('trip:pumpkin', W, H, (q) => {
          const { disc } = propArt
          disc(q, 160, 172, 96, 8, '#1a102844')
          disc(q, 160, 100, 90, 71, edge)
          for (const [x, w, color] of [[88, 28, '#c85a1c'], [232, 28, '#b84e1a'], [112, 34, '#e0701f'], [208, 34, '#d2641c'], [160, 46, '#f28a2a']]) disc(q, x, 100, w, x === 160 ? 68 : 64, color)
          for (const x of [136, 184]) for (let y = 40; y < 162; y++) q(x + Math.round(((x - 160) / 24) * 6 * Math.sin(((y - 34) / 132) * Math.PI)), y, 2, 1, '#b8541a')
          disc(q, 128, 62, 16, 8, '#ffb45c70')
          q(150, 24, 20, 16, edge); q(152, 25, 16, 14, '#5c8a3a'); q(154, 25, 4, 14, '#8abb52'); q(166, 28, 18, 5, edge); q(167, 29, 15, 3, '#5c8a3a')
        }), 0, 0)
      } else {
        g.drawImage(propArt.cached('trip:paper', W, H, (q) => {
          q(0, 26, W, H - 26, '#7a4028'); for (let y = 30; y < H; y += 17) { q(0, y, W, 1, '#5f2f20'); q(0, y + 1, W, 1, '#955436') }
          q(14, 29, 292, 143, edge); q(16, 31, 288, 139, '#c8281f'); q(20, 35, 280, 131, '#ffc83c'); q(22, 37, 276, 127, '#d8342a')
          for (let i = 0; i < 90; i++) q(26 + ((i * 71) % 266), 41 + ((i * 43) % 118), 2, 1, i % 3 ? '#e2483a' : '#f0a03c')
          for (const x of [24, 280]) for (const y of [39, 146]) { q(x, y, 16, 2, '#ffc83c'); q(x, y, 2, 16, '#ffc83c'); q(x + 5, y + 5, 8, 8, '#ffc83c'); q(x + 7, y + 7, 4, 4, '#d8342a') }
        }), 0, 0)
      }
      const line = (points, width, color) => {
        g.lineCap = g.lineJoin = 'round'; g.lineWidth = width; g.strokeStyle = color
        g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
        if (points.length === 1) g.lineTo(points[0][0] + 0.1, points[0][1])
        g.stroke()
      }
      // The way to follow: a wide pale band with dots that are still to do.
      for (const s of shape.strokes) line(s, 15, carve ? '#ffcf7a55' : '#ffe9a838')
      if (!late) shape.dots.forEach(([x, y], i) => { if (!v.covered.has(i)) p(x - 1, y - 1, 3, 3, carve ? '#5a2410' : '#ffe9a8') })
      // Lines of the hand, split where the tip was lifted.
      const ink = []
      for (const a of late ? v.finished.ink : v.ink) Array.isArray(a[0]) ? ink.push([a[0]]) : ink[ink.length - 1]?.push(a)
      for (const s of ink) {
        line(s, carve ? 11 : 11, carve ? '#4a1c10' : '#2a0f12')
        line(s, carve ? 7 : 8, carve ? '#ffb52c' : '#1c1018')
        line(s, carve ? 3 : 2, carve ? '#fff2a0' : '#5a3a40')
      }
      if (since < 650) { const k = since / 650; for (let i = 0; i < 24; i++) { const a = i * 0.262, d = 30 + k * 110; star(p, 160 + Math.cos(a) * d, 98 + Math.sin(a) * d * 0.55, true, 0.8) } }
      if (!late) {
        // Where the next stroke begins.
        const s = shape.strokes.find((points) => points.some(([x, y]) => !shape.dots.some(([a, b], i) => a === x && b === y && v.covered.has(i)))), at = s?.[0]
        if (at && !shape.dots.some(([a, b], i) => a === at[0] && b === at[1] && v.covered.has(i))) { const r = 7 + (still() ? 0 : Math.sin(time / 160) * 2); g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(at[0], at[1], r, 0, 7); g.stroke() }
      }
      for (let i = 0; i < 3; i++) { p(8 + i * 11, 29, 9, 9, edge); p(9 + i * 11, 30, 7, 7, i < v.n ? '#7fe06a' : i === v.n ? '#ffd447' : '#7a6070') }
      if (!carve) text(g, shape.name, 292, 40, 12, '#ffe9a8', 'right')
      const [x, y] = aim
      if (c.demo) return
      if (carve) { for (let i = 0; i < 16; i++) { p(x + i - 1, y - i - 2, 6, 3, edge); p(x + i, y - i - 1, 4, 1, i % 4 ? '#e8f0f8' : '#ffffff') } for (let i = 16; i < 28; i++) { p(x + i - 1, y - i - 3, 7, 5, edge); p(x + i, y - i - 2, 5, 3, '#9a5a34') } }
      else { for (let i = 0; i < 9; i++) p(x - (i >> 1) + i / 2, y - i - 1, 2 + i / 2, 2, i < 4 ? '#1c1018' : '#f4e4c8'); for (let i = 9; i < 40; i++) { p(x + i * 0.6 - 2, y - i - 1, 7, 2, edge); p(x + i * 0.6 - 1, y - i - 1, 5, 1, i > 36 ? '#ffc83c' : '#c8864a') } }
    },

    run(g, p, v, c) {
      const { ms, time, seed, host, key } = c, broom = key === 'ween', at = ms * 0.16
      if (broom) {
        for (let i = 0; i < 9; i++) { const y = 54 + i * 14, x = (((i * 83 - at * (0.4 + (i % 3) * 0.2)) % 420) + 420) % 420 - 80; p(x, y, 60, 4, '#ffffff14'); p(x + 10, y - 3, 34, 3, '#ffffff10') }
        T.lanes.forEach((y) => { for (let i = 0; i < 14; i++) p((((i * 26 - at) % 364) + 364) % 364 - 20, y + 17, 9, 1, '#ffffff30') })
      } else {
        p(0, 54, W, 126, '#e8c48c'); p(0, 52, W, 3, edge); p(0, 55, W, 3, '#fff0c8')
        T.lanes.forEach((y, i) => { p(0, y - 15, W, 34, i % 2 ? '#e0b87c' : '#ecca94'); p(0, y + 18, W, 1, '#c49a62') })
        for (let i = 0; i < 40; i++) p((((i * 53 - at) % (W + 24)) + W + 24) % (W + 24) - 12, 60 + ((i * 37) % 112), 6, 2, i % 3 ? '#d4a868' : '#f7deb0')
        // Flower pots along the kerb.
        for (let i = 0; i < 8; i++) { const x = (((i * 52 - at) % 416) + 416) % 416 - 40; propArt.disc(p, x, 45, 11, 9, edge); propArt.disc(p, x, 45, 10, 8, i % 2 ? '#ffc62c' : '#ff9ac0'); for (let j = 0; j < 5; j++) p(x - 7 + j * 3, 41 + (j * 5) % 9, 2, 2, i % 2 ? '#fff0a0' : '#ffe0ec'); p(x - 6, 52, 12, 8, edge); p(x - 5, 53, 10, 6, '#c8432c') }
        p(0, 176, W, 4, '#b98a55')
      }
      const list = T.rows(seed), sweet = broom ? [1, 7, 0, 1] : [0, 2, 3, 5]
      const k = Math.min(1, (ms - v.moved) / 130), y = T.lanes[v.before] + (T.lanes[v.lane] - T.lanes[v.before]) * k
      T.lanes.forEach((row, lane) => {
        list.forEach((o, i) => {
          if (o.lane !== lane || v.taken.has(i)) return
          const x = T.runner + (o.at - ms) * 0.16
          if (x < -24 || x > W + 24) return
          p(x - 9, row + 14, 18, 3, '#2b1d2e38')
          const up = still() || o.kind === 'bad' ? 0 : Math.sin(time / 190 + i) * 2
          if (o.kind === 'bad') {
            propArt.disc(p, x, row, 18, 17, '#ff405044')
            if (broom) return eventArt.piece(g, host, o.look % 2 ? 4 : 3, x, row + (o.look % 2 ? 0 : Math.sin(time / 110 + i) * 3), 32)
            if (o.look) return thing(g, '#boom', x, row, 32)
            propArt.disc(p, x, row + 7, 17, 8, edge); propArt.disc(p, x, row + 7, 15, 6, '#4a90b8'); p(x - 8, row + 4, 9, 2, '#bfe8ff'); return
          }
          if (o.kind === 'gold') propArt.disc(p, x, row + up, 18, 18, '#ffe05a70')
          if (o.kind === 'gold') thing(g, broom ? '#candy' : '#gold', x, row + up, 32)
          else eventArt.piece(g, host, sweet[o.look], x, row + up, 28)
        })
        if (Math.round(y / 36) !== Math.round(row / 36)) return
        const hurt = v.marks.length && v.marks[v.marks.length - 1].kind === 'bad' && ms - v.marks[v.marks.length - 1].ms < 500
        if (hurt && time % 160 < 70) return
        const x = T.runner, bob = still() ? 0 : Math.sin(time / 170) * 2
        p(x - 14, y + 15, 28, 3, '#2b1d2e48')
        if (!broom) return figure(g, { ...s.me, facing: 2, stride: still() ? 0 : Math.sin(time / 70) }, x, y + 17, 46)
        for (let i = 0; i < 4; i++) p(x - 34 - ((time / 9 + i * 11) % 34), y + 6 + Math.sin(i * 2 + time / 90) * 5, 3, 3, ['#ffd447', '#ff9ae0', '#ffffff', '#b98aff'][i])
        figure(g, { ...s.me, facing: 2, stride: 0 }, x, y + 12 + bob, 44)
        p(x - 14, y + 5 + bob, 44, 5, edge); p(x - 13, y + 6 + bob, 42, 3, '#b87840'); p(x - 13, y + 6 + bob, 42, 1, '#e8b070')
        for (let i = 0; i < 5; i++) { p(x - 32 + i, y + 1 + i * 2 + bob, 20 - i, 4, edge); p(x - 31 + i, y + 2 + i * 2 + bob, 18 - i, 2, i % 2 ? '#d89a3c' : '#f2c060') }
      })
    },
  }

  // view: { host, kind, seed, log, ms, aim, demo, result }
  function draw(g, now, view) {
    const { host, kind, seed, log, ms, aim = [160, 100], demo, result } = view, key = host.key
    const p = propArt.pen(g), time = still() ? 0 : now, v = T.play(kind, seed, log, ms, key)
    g.imageSmoothingEnabled = false
    g.globalAlpha = 1
    g.drawImage(backdrop(backs[key]), 0, 0)
    paint[kind]?.(g, p, v, { ms, time, seed, host, key, aim, demo, calm: still() })
    g.globalAlpha = 1
    if (demo) return v
    if (kind !== 'trace' && kind !== 'torch') drift(p, backs[key], time)
    const shown = v.marks.filter((m) => ms - m.ms < 700)
    if (kind === 'deliver') { const at = T.rolled(ms); marks(g, p, shown, ms, (m) => [m.x - at, m.y - 14]) }
    else if (kind === 'climb') marks(g, p, shown.filter((m) => m.gain !== 1), ms)
    // A finished order would hide the next one.
    else if (kind === 'order') marks(g, p, shown, ms, (m) => (m.y === 70 ? [104, 104] : [m.x, m.y]))
    else marks(g, p, shown, ms)
    if (kind === 'beat' && v.streak >= 3) text(g, '×' + v.streak, 312, 38, 11, v.streak >= 8 ? '#ff9ae0' : '#ffe05a', 'right')
    hud(g, p, ['beat', 'climb', 'trace', 'bells'].includes(kind) ? { ...v, streak: 0 } : v, T.goals(kind, seed, key), T.games[kind].time - ms, T.games[kind].time)
    if (!result) { if (ms < 900) text(g, 'Bắt đầu!', 160, 100, 24, '#ffe05a'); return v }
    // The card at the end of a stage.
    const since = now - result.at
    p(0, 26, W, H - 26, '#2b1d2e70')
    p(46, 48, 228, 100, edge); p(48, 50, 224, 96, '#fff3d6'); p(48, 50, 224, 3, '#ffffff'); p(48, 143, 224, 3, '#e8cf9c')
    p(66, 39, 188, 23, edge); p(68, 41, 184, 19, '#d8483a'); p(68, 41, 184, 3, '#f08a6a')
    text(g, result.title, 160, 55, 12)
    for (let i = 0; i < 3; i++) { const on = i < result.stars && since > 200 + i * 300; star(p, 112 + i * 48, 84, on, on && since < 380 + i * 300 && !still() ? 4 : 3) }
    const ink = (words, y, size, color) => { g.font = '800 ' + size + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = color; g.fillText(words, 160, y, 212) }
    ink(v.points + ' điểm', 118, 14, '#4a2c38')
    ink(result.words, 135, 10, '#8a5a4a')
    return v
  }

  // A few notes made on the spot. Players can switch them off for good.
  let synth
  const loud = () => localStorage.kpTripSound !== '0'
  function tone(freq, seconds = 0.25, type = 'triangle', gain = 0.12, to) {
    if (!loud()) return
    try {
      synth ||= new AudioContext()
      if (synth.state === 'suspended') synth.resume()
      const o = synth.createOscillator(), a = synth.createGain(), t = synth.currentTime
      o.type = type
      o.frequency.setValueAtTime(freq, t)
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + seconds)
      a.gain.setValueAtTime(gain, t)
      a.gain.exponentialRampToValueAtTime(0.001, t + seconds)
      o.connect(a).connect(synth.destination)
      o.start(t)
      o.stop(t + seconds)
    } catch {}
  }
  const chime = (i) => { const f = [523, 587, 659, 784, 880][i]; tone(f, 0.7, 'sine', 0.14); tone(f * 2.76, 0.3, 'sine', 0.04) }
  const drum = (i) => tone([150, 190, 230, 280][i], 0.2, 'sine', 0.35, 55)
  const reply = (m) => (m.kind === 'gold' ? (tone(784, 0.12), tone(1175, 0.25)) : m.kind === 'good' ? tone(660, 0.12, 'triangle', 0.08) : m.kind === 'bad' ? tone(170, 0.22, 'square', 0.05, 90) : 0)

  // A round of one game. Resolves with the moves the town will score, or null when the window went away.
  function play(canvas, host, round) {
    const kind = host.stages[round.stage], seed = townEvents.seedOf(round), key = host.key
    const g = canvas.getContext('2d'), start = performance.now(), log = [], held = new Set()
    canvas.width = W
    canvas.height = H
    canvas.tabIndex = 0
    let aim = [160, 100], down = false, heard = 0, sung = '', over = 0, last = 0
    const now = () => Math.round(performance.now() - start)
    const state = (ms) => T.play(kind, seed, log, ms, key)
    function add(n) {
      const ms = now()
      if (over || ms >= T.games[kind].time || log.length >= 600) return
      log.push([ms, n])
      if (kind === 'beat') drum(n)
      if (kind === 'bells' && ms >= state(ms).ready - 1) chime(n)
    }
    const near = (list, x, far) => { const i = list.reduce((a, v, n) => (Math.abs(v - x) < Math.abs(list[a] - x) ? n : a), 0); return Math.abs(list[i] - x) <= far ? i : -1 }
    const lane = () => log[log.length - 1]?.[1] ?? 1
    function touch(n) { if (n >= 0) add(n) }
    // The tip leaves a trail of short steps, so a long word still fits into one message.
    function trail(first) {
      const n = T.pack(...aim), before = log[log.length - 1]
      if (first) return add(n + T.DOWN)
      const [x, y] = T.unpack(before[1] % T.DOWN)
      if (Math.hypot(aim[0] - x, aim[1] - y) >= 4 && now() - before[0] >= 24) add(n)
    }
    const press = {
      order: (x, y) => y > 116 && touch(near(T.tray, x, 24)),
      deliver: () => add(0),
      bells: (x, y) => y > 44 && y < 132 && touch(near(T.bellX, x, 27)),
      trace: () => trail(true),
      run: (x, y) => { const i = near(T.lanes, y, 40); if (i >= 0 && i !== lane()) add(i) },
      beat: (x) => touch(near(T.pads, x, 40)),
      climb: (x) => add(x < 160 ? 0 : 1),
      torch: () => add(T.pack(...aim)),
      kite: () => add(1),
    }
    const place = (e) => { const r = canvas.getBoundingClientRect(); return [Math.max(0, Math.min(W - 1, ((e.clientX - r.left) * W) / r.width)), Math.max(0, Math.min(H - 1, ((e.clientY - r.top) * H) / r.height))] }
    // With a finger the light moves first, lifting the finger catches.
    const finger = (e) => kind === 'torch' && e.pointerType === 'touch'
    canvas.onpointermove = (e) => { aim = place(e); if (down && kind === 'trace') trail() }
    canvas.onpointerdown = (e) => {
      if (e.button) return
      canvas.focus({ preventScroll: true })
      try { canvas.setPointerCapture(e.pointerId) } catch {}
      aim = place(e)
      down = true
      if (!finger(e)) press[kind](...aim)
    }
    const lift = (e) => { if (down && kind === 'kite') add(0); if (down && e && finger(e) && e.type === 'pointerup') press.torch(); down = false }
    canvas.onpointerup = canvas.onpointercancel = lift
    canvas.oncontextmenu = (e) => e.preventDefault()
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }
    function keyed(code, on, repeat) {
      const go = code === 'Space' || code === 'Enter', digit = /^(Digit|Numpad)[1-6]$/.test(code) ? Number(code.slice(-1)) - 1 : -1, dir = arrows[code]
      if (kind === 'torch' || kind === 'trace') {
        if (dir) { on ? held.add(code) : held.delete(code); return true }
        if (!go) return false
        if (!repeat) { down = on && kind === 'trace'; if (on) press[kind](...aim) }
        return true
      }
      if (kind === 'kite') {
        if (!go && !(dir && dir[1] < 0)) return false
        if (!repeat) add(on ? 1 : 0)
        return true
      }
      let n = -1
      if (kind === 'deliver') n = go ? 0 : -1
      if (kind === 'order' || kind === 'bells') n = digit < { order: 6, bells: 5 }[kind] ? digit : -1
      if (kind === 'climb') n = dir?.[0] ? (dir[0] < 0 ? 0 : 1) : -1
      if (kind === 'run') n = dir?.[1] ? Math.max(0, Math.min(2, lane() + dir[1])) : digit < 3 ? digit : -1
      if (kind === 'beat') n = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(code)
      if (kind === 'beat' && n < 0) n = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].indexOf(code)
      if (kind === 'beat' && n < 0 && digit < 4) n = digit
      if (n < 0) return false
      if (on && !repeat && !(kind === 'run' && n === lane())) add(n)
      return true
    }
    const listen = (e, on) => {
      if (e.code === 'Escape' || e.ctrlKey || e.metaKey || !keyed(e.code, on, e.repeat)) return
      e.preventDefault()
      e.stopPropagation()
    }
    canvas.onkeydown = (e) => listen(e, true)
    canvas.onkeyup = (e) => listen(e, false)
    canvas.onblur = () => { held.clear(); lift() }
    canvas.focus({ preventScroll: true })
    return new Promise((done) => {
      function frame() {
        // The window was closed or shows another page: this try is dropped and can be played again.
        if (!canvas.isConnected) return done(null)
        const real = now(), ms = Math.min(real, T.games[kind].time)
        if (held.size) {
          const step = Math.min(50, real - last) * (kind === 'trace' ? 0.09 : 0.16)
          for (const code of held) aim = [Math.max(0, Math.min(W - 1, aim[0] + arrows[code][0] * step)), Math.max(0, Math.min(H - 1, aim[1] + arrows[code][1] * step))]
          if (down && kind === 'trace') trail()
        }
        last = real
        const v = draw(g, performance.now(), { host, kind, seed, log, ms, aim })
        if (v.over || real >= T.games[kind].time) over ||= real
        if (kind === 'bells' && ms < v.ready) {
          const k = Math.floor((ms - v.from) / T.step(v.n)), id = v.n + ':' + v.wrong + ':' + k
          if (k >= 0 && id !== sung) { sung = id; chime(v.tune[k]) }
        }
        for (; heard < v.marks.length; heard++) if (kind !== 'beat' && !(kind === 'bells' && v.marks[heard].kind !== 'bad')) reply(v.marks[heard])
        // The last move stays on screen for a moment.
        if (!over || real < over + 650) return requestAnimationFrame(frame)
        for (const k of ['onpointermove', 'onpointerdown', 'onpointerup', 'onpointercancel', 'onkeydown', 'onkeyup', 'onblur']) canvas[k] = null
        done(log)
      }
      frame()
    })
  }
  // The finished scene with its stars, until the next stage begins.
  function finish(canvas, host, round, log, result) {
    const kind = host.stages[round.stage], g = canvas.getContext('2d'), view = { host, kind, seed: townEvents.seedOf(round), log, ms: T.games[kind].time, result: { ...result, at: performance.now() } }
    for (let i = 0; i < result.stars; i++) setTimeout(() => canvas.isConnected && tone([659, 784, 1047][i], 0.35), 200 + i * 300)
    const frame = () => {
      if (!canvas.isConnected || canvas.dataset.round !== String(round.stage)) return
      draw(g, performance.now(), view)
      requestAnimationFrame(frame)
    }
    canvas.dataset.round = round.stage
    frame()
  }
  // A small moving picture of a game for the card of the trip.
  const moments = { order: 5200, deliver: 7000, bells: 2300, trace: 4200, run: 7000, beat: 9000, climb: 5200, torch: 6500, kite: 8000 }
  function preview(host, kind) {
    const canvas = document.createElement('canvas'), seed = 11, log = T.ideal[kind](seed, host.key)
    canvas.width = W
    canvas.height = H
    canvas.className = 'tripShot'
    canvas.setAttribute('aria-hidden', 'true')
    const from = moments[kind], g = canvas.getContext('2d')
    let next = 0
    const frame = (now) => {
      if (now >= next) {
        next = now + 80
        const ms = still() ? from : from + (now % 6000)
        const near = [...log].reverse().find((m) => m[0] <= ms), aim = kind === 'trace' || kind === 'torch' ? T.unpack((near?.[1] ?? 0) % T.DOWN) : [160, 100]
        draw(g, now, { host, kind, seed, log, ms, aim, demo: true })
      }
      if (canvas.isConnected) requestAnimationFrame(frame)
    }
    // Runs once it is on the page, and stops when it is gone.
    requestAnimationFrame(frame)
    return canvas
  }
  return { paint, draw, play, finish, preview, loud }
})()
