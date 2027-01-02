// Pictures of four trip games: climbing, torch, kite and drums. Rules: trips.js.
Object.assign(tripArt.paint, (() => {
  const T = townTrips, { text, thing, backdrop, garland } = centerArt.kit
  const { disc, cached } = propArt
  const ink = '#3b2430', gold = '#ffca39', cream = '#fff4bc', red = '#ed4939'
  const round = Math.round, wave = Math.sin
  const step = time => [1, 2, 1, 0][Math.floor(time / 160) % 4]
  const glow = (g, x, y) => g.drawImage(cached('trip2:glow', 39, 39, p => {
    for (const r of [19, 15, 11, 8]) disc(p, 19, 19, r, r, '#ffce4838')
  }), x - 19, y - 19)
  function spark(p, x, y, size = 2) {
    p(x - size, y, size * 2 + 1, 1, gold)
    p(x, y - size, 1, size * 2 + 1, cream)
  }
  function star(g, x, y, time) {
    glow(g, x, y)
    g.drawImage(cached('trip2:star', 19, 19, (p, ctx) => {
      const widths = [0, 1, 1, 2, 2, 3, 9, 8, 7, 6, 5, 5, 5, 5, 6, 6, 6]
      widths.forEach((w, i) => {
        p(9 - w, i, w * 2 + 1, 1, ink)
        if (i > 1 && i < 16) {
          const r = Math.min(w - 1, widths[i - 1] + 1)
          p(9 - r, i, r * 2 + 1, 1, i < 8 ? cream : i < 13 ? gold : '#ff902a')
        }
        if (i >= 13) {
          const gap = (i - 13) * 2
          p(9 - gap / 2, i, gap + 1, 1, ink)
          if (gap) ctx.clearRect(10 - gap / 2, i, gap - 1, 1)
        }
      })
      for (const a of [7, 11]) p(a, 9, 1, 2, ink)
    }), x - 9, y - 9)
    spark(propArt.pen(g), x + 10, y - 7, 2 + round(wave(time / 120)))
  }

  function moon(g, x, y, r) {
    const sheet = cached('trip2:moon', 80, 80, p => {
      for (const a of [39, 35, 32]) disc(p, 40, 40, a, a, '#ffeb9526')
      disc(p, 40, 40, 30, 30, '#ffd080')
      disc(p, 39, 38, 28, 28, cream)
      for (const [a, b, d] of [[25, 30, 5], [30, 22, 2], [51, 55, 6], [59, 49, 2]]) disc(p, a, b, d, d, '#fbe2a0')
    })
    g.drawImage(sheet, x - r, y - r, r * 2, r * 2)
  }
  function climb(g, p, v, c) {
    const age = c.ms - v.moved, hurt = c.ms - v.stunned < T.stun
    const slide = c.calm || hurt ? 0 : Math.max(0, 1 - age / 90)
    const scroll = round((v.level - slide) * 26)
    p(0, 0, 320, 180, '#191e54')
    g.drawImage(cached('trip2:night', 320, 180, (q, ctx) => {
      const sky = backdrop('moon')
      ctx.drawImage(sky, 0, 0)
      ctx.drawImage(sky, 60, 0, 60, 76, 130, 0, 60, 76)
    }), 0, Math.min(180, round(scroll / 8)))
    for (let i = 0; i < 45; i++) p(i * 113 % 320, (i * 47 + Math.floor(scroll / 12)) % 180, 1, 1, cream)
    moon(g, 257, 68, 30 + Math.min(25, Math.floor(scroll / 45)))
    const bark = cached('trip2:bark', 52, 104, q => {
      q(2, 0, 48, 104, ink)
      for (const [x, w, color] of [[4, 43, '#693746'], [5, 33, '#925040'], [6, 5, '#da8550'], [17, 9, '#b96642'], [33, 3, '#bd7048'], [41, 2, '#99513f']]) q(x, 0, w, 104, color)
      const roll = propArt.dice(42)
      for (let i = 0; i < 40; i++) q(6 + roll(39), roll(94), 1 + roll(2), 2 + roll(9), i % 3 ? '#49213455' : '#ffbd7455')
      for (const [x, y] of [[17, 21], [34, 79]]) {
        disc(q, x, y, 5, 9, '#67353c')
        disc(q, x, y, 4, 6, '#c77a46')
        disc(q, x, y, 2, 4, '#783e38')
      }
      for (let y = 7; y < 104; y += 26) q(22, y, 8, 2, '#ffe293')
    })
    for (let y = scroll % 104 - 104; y < 180; y += 104) g.drawImage(bark, 134, y)
    const curtain = cached('trip2:roots', 52, 134, q => {
      for (const [x, y] of [[8, 94], [15, 65], [25, 110], [40, 47]]) {
        q(x, 12, 2, y, ink)
        q(x, 12, 1, y - 5, '#aa6352')
        for (let j = 26; j < y; j += 31) {
          disc(q, x - 3, j, 3, 2, '#48865a')
          disc(q, x + 4, j + 4, 3, 2, '#74aa55')
        }
      }
      for (const x of [0, 19, 34]) {
        disc(q, x, 13, 17, 13, '#193745')
        disc(q, x, 10, 16, 10, '#226052')
        disc(q, x + 3, 7, 10, 6, '#438a60')
      }
    })
    for (let y = scroll % 182 - 182; y < 180; y += 182) {
      g.drawImage(curtain, 0, y)
      g.drawImage(curtain, 292, y + 36)
    }
    if (scroll < 40) for (let j = 0; j < 15; j++) {
      p(136 - j * 2, 149 + scroll + j, 48 + j * 4, 2, ink)
      p(138 - j * 2, 149 + scroll + j, 43 + j * 4, 1, '#924c3b')
      p(143 - j * 2, 149 + scroll + j, 5, 1, '#e7894a')
    }
    const list = T.trunk(c.seed)
    for (let n = Math.max(0, v.level - 2); n < Math.min(list.length, v.level + 6); n++) {
      const { branch, star: side, look } = list[n], y = 137 - n * 26 + scroll
      if (branch) {
        g.save()
        g.translate(160, y)
        if (branch === 2) g.scale(-1, 1)
        g.drawImage(cached('trip2:limb' + look, 68, 25, q => {
          q(9, 7, 58, 12, ink)
          q(11, 9, 55, 8, '#914533')
          q(11, 9, 54, 3, '#ffb449')
          q(23, 13, 22, 2, '#c76832')
          for (const x of [25, 40]) {
            q(x, 5, 5, 4, ink)
            q(x + 1, 3, 3, 4, ink)
            q(x + 2, 4, 1, 5, cream)
          }
          q(13, 14, 2, 10 - look * 2, ink)
          for (const [x, a] of [[8, 11], [15, 7], [20, 12]]) {
            disc(q, x, a, 7, 6, ink)
            disc(q, x, a, 6, 5, '#25805d')
            disc(q, x - 1, a - 2, 4, 2, '#9fd348')
          }
        }), -86, -13)
        g.restore()
      }
      if (side != null && !v.taken.has(n)) star(g, 120 + side * 80, y, c.time)
    }
    const x = 120 + v.side * 80 + (hurt && !c.calm ? round(3 * wave(age / 24)) : 0)
    figure(g, { ...s.me, facing: v.side ? 1 : 2, stride: 0 }, x, 151 - round(4 * wave(slide * Math.PI)), 32)
    if (hurt) for (let i = 0; i < 3; i++) {
      const a = c.time / 95 + i * 2.09
      spark(p, x + 13 * wave(a), 119 + 4 * Math.cos(a), 3)
    }
    p(7, 32, 58, 19, ink)
    p(9, 34, 54, 15, '#803b41')
    text(g, v.level + ' bậc', 36, 45, 10, cream)
  }

  function torch(g, p, v, c) {
    const [ax, ay] = c.aim, r = T.light
    const yard = cached('trip2:yard', 320, 180, (q, ctx) => {
      ctx.drawImage(backdrop('spooky'), 0, 0)
      for (let i = 0; i < 14; i++) {
        const x = 10 + i * 23, y = 135 + i * 13 % 36
        disc(q, x, y, 11, 3, '#251833')
        disc(q, x, y - 13, 7, 7, ink)
        q(x - 7, y - 13, 15, 14, ink)
        disc(q, x, y - 13, 6, 6, '#98869c')
        q(x - 6, y - 13, 13, 12, '#78647f')
        q(x - 1, y - 15, 2, 10, ink)
        q(x - 4, y - 12, 8, 2, ink)
      }
    })
    g.drawImage(yard, 0, 0)
    p(0, 0, 320, 180, '#09071bea')
    const list = T.shades(c.seed)
    g.save()
    g.beginPath()
    disc(p, ax, ay, r + 2, r + 2, '#ffbd5266')
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y))
      g.rect(round(ax) - w, round(ay) + y, 2 * w + 1, 1)
    }
    g.clip()
    g.drawImage(yard, 0, 0)
    p(ax - r, ay - r, 2 * r + 1, 2 * r + 1, '#ffcf694a')
    list.forEach(({ at, hold, x, y, kind, look }, i) => {
      const left = Math.min(c.ms - at, at + hold - c.ms)
      if (left < 0 || v.taken.has(i) || Math.hypot(x - ax, y - ay) > r) return
      const lift = c.calm ? 0 : round(Math.max(0, 1 - left / 190) * 9)
      disc(p, x, y + 12, 13, 3, '#26142499')
      if (kind === 'gold') glow(g, x, y + lift)
      const pet = kind === 'gold' ? '#candy' : kind === 'bad' ? 'nightCat' : ['ghostPal', 'pumpkinPal', 'nightBat'][look % 3]
      thing(g, pet, x, y + lift, 32, step(c.time), null)
    })
    g.restore()
    list.forEach(({ at, hold, x, y }, i) => {
      if (c.ms < at || c.ms > at + hold || v.taken.has(i) || Math.hypot(x - ax, y - ay) <= r) return
      const blink = !c.calm && (c.time + i * 371) % 1640 < 105
      for (const a of [x - 6, x + 2]) {
        p(a, y, 4, blink ? 1 : 4, cream)
        if (!blink) p(a + 1, y + 1, 2, 3, ink)
      }
    })
  }

  function kite(g, p, v, c) {
    g.drawImage(cached('trip2:rice', 320, 180, (q, ctx) => {
      ctx.drawImage(backdrop('summer'), 0, 0)
      q(0, 125, 320, 55, '#8eba40')
      for (let row = 0; row < 4; row++) {
        const y = 125 + row * 8
        q(0, y, 320, 2, '#fed859')
        for (let x = row * 3; x < 320; x += 7) {
          q(x, y - 2, 1, 8, '#759339')
          q(x + 1, y - 3, 3, 2, '#fff693')
          q(x + 3, y - 1, 2, 3, '#ecc744')
        }
      }
      for (let i = 0; i < 17; i++) q(240 - i * 6, 125 + i * 2, 11 + i * 2, 2, '#f4ba62')
      q(0, 157, 320, 23, '#568f43')
      q(0, 159, 320, 15, '#dc9854')
      q(0, 159, 320, 10, '#ffda85')
      for (let x = 0; x < 320; x += 9) {
        q(x, 161 + x % 7, 4, 1, '#edaf65')
        q(x, 172 - x % 3, 2, 6, '#82ba41')
        q(x + 2, 174, 3, 2, '#b8dc52')
      }
    }), 0, 0)
    for (let i = 0; i < 4; i++) {
      const x = 340 - (i * 101 + c.time / (36 + 8 * i)) % 404, y = 46 + i * 11
      p(x, y, 42, 4, '#ffffffbd')
      p(x + 6, y - 4, 24, 4, '#ffffffbd')
      p(x + 12, y - 7, 9, 3, '#ffffffbd')
      p(x + 47, y + 1, 7, 2, cream)
    }
    const fx = T.flyer, fy = round(v.y)
    disc(p, 22, 166, 13, 3, '#65373266')
    figure(g, { ...s.me, facing: 2, stride: 0 }, 22, 166, 36)
    const length = Math.max(fx - 30, 148 - fy)
    for (let i = 0; i <= length; i++) {
      const t = i / length
      p(30 + (fx - 30) * t, 148 + (fy - 148) * t + wave(t * Math.PI) * (v.pull ? 1 : 6), 1, 1, '#744454')
    }
    for (let i = 0; i <= 40; i++) {
      const old = v.trail[Math.max(0, v.trail.length - 1 - Math.floor(i / 8))] ?? fy
      const y = fy + 9 + (old - fy) * 0.36 + i / 6 + 3 * wave(i / 5 - c.time / 150)
      p(fx - i, y, 2, 3, ink)
      p(fx - i, y + 1, 2, 1, gold)
      if (i % 10 === 9) p(fx - i, y - 2, 3, 7, i % 20 === 9 ? red : cream)
    }
    g.save()
    g.translate(fx, fy)
    g.rotate(v.vy * 0.23)
    g.drawImage(cached('trip2:kite', 29, 27, q => {
      for (let y = -12; y <= 12; y++) {
        const w = round(13 * (y < -2 ? (12 + y) / 10 : (12 - y) / 14))
        q(14 - w, y + 13, 2 * w + 1, 1, ink)
        if (w > 1) {
          q(15 - w, y + 13, w - 1, 1, y < -2 ? gold : red)
          q(15, y + 13, w - 1, 1, y < -2 ? red : gold)
        }
      }
      q(14, 2, 1, 23, cream)
      q(3, 11, 23, 1, cream)
      disc(q, 14, 11, 4, 4, ink)
      disc(q, 14, 11, 3, 3, '#34c7be')
      q(12, 9, 2, 2, cream)
    }), -14, -13)
    g.restore()
    T.winds(c.seed).forEach(({ at, y, kind, look }, i) => {
      const x = round(fx + (at - c.ms) * 0.13)
      if (x < -20 || x > 340 || v.taken.has(i)) return
      if (kind === 'gold') return star(g, x, y, c.time)
      if (kind === 'bad') {
        g.drawImage(cached('trip2:storm', 31, 27, q => {
          for (const d of [1, 0]) for (const [a, b, r] of [[6, 11, 5], [23, 10, 6], [14, 8, 7]]) {
            disc(q, a, b, r + d, r + d, d ? ink : '#53456e')
            if (!d) disc(q, a - 1, b - 2, r - 2, 2, '#9087ac')
          }
          q(6, 10, 18, 6, '#53456e')
          for (const a of [10, 19]) q(a, 9, 2, 3, '#ff8661')
          for (let j = 0; j < 11; j++) {
            const a = 14 - Math.floor(j / 2) + (j > 4 ? 4 : 0)
            q(a - 1, 15 + j, 7, 2, ink)
            q(a, 15 + j, 5, 1, gold)
          }
        }), x - 15, y - 13)
      } else {
        const flap = round(2 * wave(c.time / 88 + i))
        for (const d of [-1, 1]) {
          const a = x + d * 5
          disc(p, a, y + 3, 4, 4, ink)
          disc(p, a, y + 3, 3, 3, look % 2 ? gold : '#ff92ae')
          disc(p, a, y - 3, 5, 5 + flap, ink)
          disc(p, a, y - 3, 4, 4 + flap, ['#ff6440', '#b578ed', '#ff4d84', '#3dd5b8'][look])
          p(a - 1, y - 5, 2, 2, cream)
          p(x + d * 2, y - 7, 1, 3, ink)
        }
        p(x - 1, y - 4, 3, 10, ink)
      }
    })
  }

  const colors = ['#ff6854', '#ffc643', '#52dec0', '#bd96ff']
  function symbol(p, x, y, lane) {
    if (lane === 0) {
      disc(p, x, y, 5, 5, ink)
      disc(p, x, y, 2, 2, colors[lane])
    } else if (lane === 1) {
      for (let j = 0; j < 9; j++) p(x - j / 2, y - 4 + j, j + 2, 1, ink)
    } else if (lane === 2) {
      p(x - 5, y - 1, 11, 3, ink)
      p(x - 1, y - 5, 3, 11, ink)
    } else p(x - 4, y - 4, 9, 9, ink)
  }
  function parade(g, p, c, streak, right) {
    const mid = right ? 288 : 32, dir = right ? -1 : 1
    const phase = c.calm ? 0 : (c.ms - 2000) * Math.PI / T.tempo
    if (c.key === 'moon') {
      if (right) moon(g, mid, 60, 30)
      for (let i = 0; i < 3; i++) {
        const x = mid + dir * (i * 18 - 19), y = 146 + i * 6 - round(3 * Math.abs(wave(phase + i)))
        disc(p, x, 146 + i * 6, 9, 2, '#251939')
        figure(g, { sprite: i + (right ? 4 : 0), facing: right ? 1 : 2, stride: c.calm ? 0 : Math.sign(wave(phase + i)) }, x, y, 28)
        const a = x + dir * 9, b = y - 36 - (i % 2) * 10
        p(a, b, 1, y - b - 11, ink)
        p(a - 1, b + 6, 3, 8, red)
        star(g, a, b, c.time)
        p(a - 3, b - 2, 7, 4, red)
      }
      return
    }
    const t = (c.time + (right ? 470 : 0)) % 1200 / 1200
    for (let i = 0; i < 14; i++) {
      const angle = i * Math.PI / 7, r = 6 + t * 23
      p(mid + r * wave(angle), 56 + r * Math.cos(angle) + t * t * 12, 2, 3, i % 2 ? gold : '#ff9ab1')
    }
    const lift = round(Math.abs(wave(phase)) * (7 + Math.min(20, streak * 2)))
    disc(p, mid, 154, 28, 4, '#27162e')
    g.save()
    g.translate(mid, 153 - lift)
    g.scale(dir, 1)
    for (let i = 4; i >= 0; i--) {
      const x = -25 + i * 8, y = -17 - round(5 * wave(phase * 2 + i))
      if (i === 1 || i === 4) {
        p(x - 4, y, 8, -y, ink)
        p(x - 3, y, 6, -y - 2, red)
        p(x - 4, -4, 10, 3, gold)
      }
      disc(p, x, y, 7, 10, ink)
      disc(p, x, y, 6, 9, i % 2 ? red : '#bf2440')
      p(x - 4, y + 4, 9, 3, gold)
    }
    g.drawImage(cached('trip2:lion', 39, 43, q => {
      for (const x of [6, 30]) {
        disc(q, x, 10, 6, 7, ink)
        disc(q, x, 10, 5, 6, gold)
      }
      disc(q, 18, 18, 17, 16, ink)
      disc(q, 18, 18, 16, 15, red)
      disc(q, 18, 6, 5, 5, gold)
      disc(q, 18, 6, 3, 3, '#39c9ae')
      for (const x of [10, 27]) {
        disc(q, x, 16, 8, 8, ink)
        disc(q, x, 16, 7, 7, cream)
        disc(q, x + 2, 16, 4, 5, ink)
        q(x + 1, 13, 3, 3, '#ffffff')
        q(x - 6, 7, 12, 3, gold)
      }
      for (let x = 8; x < 33; x += 4) q(x, 31, 2, 8 + x % 3, cream)
      q(5, 24, 30, 11, ink)
      q(6, 30, 28, 4, red)
      q(8, 24, 24, 3, cream)
      disc(q, 20, 22, 7, 4, '#b71d38')
      q(17, 20, 6, 2, gold)
    }), -6, -51)
    g.restore()
  }

  function beat(g, p, v, c) {
    g.drawImage(backdrop(c.key === 'moon' ? 'moon' : 'camp'), 0, 0)
    garland(g, p, [[0, 27], [65, 31], [254, 31], [320, 27]], true, c.time)
    for (const right of [false, true]) parade(g, p, c, v.streak, right)
    g.drawImage(cached('trip2:stage', 188, 180, q => {
      q(0, 0, 188, 180, ink)
      T.pads.forEach((a, lane) => {
        const x = a - 66, color = colors[lane]
        q(x - 21, 0, 43, 180, '#241c3f')
        q(x - 18, 0, 37, 180, color + '19')
        for (let y = 33; y < 140; y += 15) for (const d of [-18, 17]) q(x + d, y, 2, 5, color + '88')
        q(x - 17, 146, 35, 15, '#a62c3b')
        q(x - 15, 146, 5, 15, red)
        q(x - 17, 160, 35, 2, gold)
        for (let j = -12; j <= 12; j += 6) q(x + j, 157, 2, 2, cream)
        disc(q, x, 146, 19, 11, ink)
        disc(q, x, 146, 18, 10, color)
        disc(q, x, 146, 15, 8, cream)
        symbol(q, x, 146, lane)
        for (const d of [-22, 16]) q(x + d, 145, 7, 3, cream)
      })
    }), 66, 0)
    T.pads.forEach((x, lane) => {
      text(g, 'DFJK'[lane], x, 176, 11, colors[lane])
      if (v.hits.some(hit => hit.lane === lane && c.ms - hit.ms < 160)) {
        glow(g, x, 146)
        disc(p, x, 146, 17, 9, '#fff9d585')
        for (const d of [-15, 15]) spark(p, x + d, 133)
      }
    })
    T.notes(c.seed).forEach(({ at, lane }, i) => {
      const y = 146 - (at - c.ms) * 0.075
      if (y <= 26 || y > 189 || v.taken.has(i)) return
      g.drawImage(cached('trip2:note' + lane, 31, 19, q => {
        disc(q, 15, 9, 15, 9, ink)
        disc(q, 15, 9, 14, 8, colors[lane])
        q(7, 3, 17, 1, cream)
        for (const x of [4, 25]) q(x, 8, 2, 3, cream)
        symbol(q, 15, 9, lane)
      }), T.pads[lane] - 15, round(y) - 9)
    })
  }
  return { climb, torch, kite, beat }
})())
