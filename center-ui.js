// Pictures of the four games in the middle of the square. Rules and scoring: center.js.
const centerArt = (() => {
  const C = townCenter, W = 320, H = 180
  const still = () => !!motionPreference?.matches
  const bits = scenery('assets/retro/ring-bits.png'), xmas = scenery('assets/retro/xmas.png')
  // What a holiday puts into its game. Anything not named here comes from the plain season.
  // Things: a number is a tile of festivals.png, a word is a pet, '#' words are drawn below.
  const plain = {
    mai: { title: 'Hái lộc đầu xuân', back: 'spring', art: 'tet', tip: ['Chạm vào lộc đang treo trước khi lộc biến mất.', 'Bao lì xì vàng 3 điểm. Pháo nổ trừ 2 điểm!'], good: [0, 2, 3, 5], gold: '#gold', bad: '#boom', friends: ['zodTiger', 'zodCat', 'lionPup'] },
    pool: { title: 'Bắn súng nước', back: 'summer', tip: ['Bắn trúng vịt đang bơi qua. Vịt lấp lánh 3 điểm.', 'Đừng bắn trúng cua, trừ 2 điểm!'], good: ['#duck'], gold: '#star', bad: 'crabPal', friends: ['conePal', 'melonPal'] },
    fire: { title: 'Nướng bánh đêm trại', back: 'camp', tip: ['Lấy bánh khi kim vào vùng xanh: 3 điểm.', 'Lấy sớm mất điểm, để cháy trừ 2 điểm!'], food: ['#corn', '#mallow', '#sausage', '#potato'], friends: ['gingerCat', 'pepperDog', 'bear'] },
    pine: { title: 'Xếp tháp quà', back: 'snow', art: 'pine', tip: ['Chạm để thả hộp quà lên tháp.', 'Thả thật khít để hộp không bị cắt nhỏ!'], friends: ['santaPal', 'reindeer', 'snowPal'] },
  }
  const special = {
    mai: {
      hung: { title: 'Mâm lễ dâng Tổ', art: 'hung', tip: ['Chọn sen, hoa mai và bánh chưng dâng lên.', 'Bánh chưng 3 điểm. Pháo nổ trừ 2 điểm!'], good: [9, 2, 5], gold: 1, friends: ['lacBird', 'peaceDove'] },
      flag: { title: 'Ngày hội cờ hoa', art: 'flag', tip: ['Hái cờ, sao và hoa để trang trí khu phố.', 'Bồ câu hoà bình 3 điểm. Pháo nổ trừ 2 điểm!'], good: ['#flag', 12, 7, 2], gold: 'peaceDove', friends: ['lacBird', 'peaceDove'] },
    },
    pool: {
      ween: { title: 'Xịt nước bắt ma', back: 'spooky', tip: ['Xịt trúng ma, dơi và bí ngô. Kẹo vàng 3 điểm.', 'Đừng xịt ướt mèo đen, trừ 2 điểm!'], good: ['ghostPal', 'pumpkinPal', 'nightBat'], gold: '#candy', bad: 21, friends: ['pumpkinPal', 'ghostPal'] },
    },
    fire: {
      moon: { title: 'Lò bánh Trung thu', back: 'moon', tip: ['Lấy bánh khi kim vào vùng xanh: 3 điểm.', 'Lấy sớm mất điểm, để cháy trừ 2 điểm!'], food: [8], friends: ['jadeRabbit', 'lionPup', 'carpLantern'] },
      ween: { title: 'Bếp kẹo phù thuỷ', back: 'spooky', food: [16, '#potato'], friends: ['ghostPal', 'pumpkinPal', 'nightBat'] },
    },
    pine: { newyear: { title: 'Tháp quà năm mới', art: 'newyear', friends: ['zodDragon', 'peaceDove', 'lionPup'] } },
  }
  const theme = (key, art) => ({ ...plain[key], ...special[key]?.[art] })

  const text = (g, words, x, y, size = 10, color = '#fff6dc', align = 'center', max) => {
    g.font = '800 ' + size + 'px system-ui, sans-serif'
    g.textAlign = align
    g.lineJoin = 'round'
    g.lineWidth = Math.max(2, size / 4)
    g.strokeStyle = '#3b2430'
    g.strokeText(words, x, y, max)
    g.fillStyle = color
    g.fillText(words, x, y, max)
  }
  const drawn = {
    '#gold': (p) => { p(6, 2, 20, 28, '#6a2a14'); p(7, 3, 18, 26, '#ffc832'); p(7, 3, 4, 26, '#ffe88a'); p(7, 9, 18, 2, '#d8421f'); p(12, 13, 8, 8, '#d8421f'); p(14, 15, 4, 4, '#ffe88a'); p(7, 25, 18, 2, '#e89a1c') },
    '#boom': (p) => { p(12, 8, 10, 20, '#4a1220'); p(13, 9, 8, 18, '#d8322c'); p(13, 9, 2, 18, '#ff7a5c'); p(13, 12, 8, 2, '#ffd447'); p(13, 22, 8, 2, '#ffd447'); p(17, 4, 2, 5, '#6a5040'); p(19, 2, 3, 3, '#ffb52c'); p(20, 1, 1, 5, '#fff6b0'); p(18, 3, 5, 1, '#fff6b0'); for (const [x, y] of [[6, 10], [25, 12], [7, 22], [26, 22]]) p(x, y, 2, 2, '#ff9a3c') },
    '#flag': (p) => { p(6, 3, 2, 27, '#6a4028'); p(8, 4, 20, 15, '#7a1520'); p(8, 5, 19, 13, '#e0282c'); p(16, 8, 3, 7, '#ffd935'); p(13, 10, 9, 2, '#ffd935'); p(14, 13, 2, 3, '#ffd935'); p(19, 13, 2, 3, '#ffd935'); p(8, 16, 19, 2, '#b81e26') },
    '#corn': (p) => { p(3, 13, 26, 9, '#6a4014'); p(4, 14, 24, 7, '#f7c233'); for (let i = 0; i < 24; i += 3) for (let j = 0; j < 7; j += 2) p(4 + i + (j % 4 ? 1 : 0), 14 + j, 1, 1, '#d8931c'); p(4, 14, 24, 1, '#ffe68a'); p(1, 16, 5, 4, '#8cc04a'); p(26, 15, 5, 5, '#8cc04a') },
    '#mallow': (p) => { p(2, 17, 28, 2, '#8a5a34'); for (const x of [5, 13, 21]) { p(x - 1, 11, 9, 13, '#a07058'); p(x, 12, 7, 11, '#ffe6cc'); p(x, 12, 7, 3, '#fff9ee'); p(x + 5, 15, 2, 8, '#eec09c') } },
    '#sausage': (p) => { p(1, 18, 30, 2, '#8a5a34'); p(4, 13, 24, 11, '#5e1f18'); p(5, 14, 22, 9, '#d8573a'); p(5, 14, 22, 2, '#ff9a72'); for (const x of [9, 15, 21]) p(x, 15, 2, 6, '#8f2f22') },
    '#potato': (p) => { p(4, 12, 24, 12, '#4a2030'); p(5, 13, 22, 10, '#a84a6c'); p(3, 16, 26, 4, '#a84a6c'); p(6, 13, 18, 2, '#d07a92'); p(12, 15, 9, 6, '#ffc24a'); p(13, 16, 6, 2, '#ffe28a') },
    '#candy': (p) => { p(10, 9, 13, 14, '#7a4310'); p(11, 10, 11, 12, '#ffcf3a'); p(12, 11, 4, 4, '#fff2a8'); p(14, 17, 7, 2, '#f08a1c'); for (const [x, d] of [[2, 0], [23, 1]]) { p(x, 9, 7, 4, '#ffcf3a'); p(x + (d ? 0 : 3), 13, 4, 5, '#f0a02c'); p(x, 18, 7, 4, '#ffcf3a') } },
  }
  // One thing, centred on x, y. False while its sheet is still loading.
  function thing(g, what, x, y, size = 32, step = 1, left = true) {
    const l = Math.round(x - size / 2), t = Math.round(y - size / 2)
    g.imageSmoothingEnabled = false
    if (typeof what === 'number') return drawFestivalTile(g, what, l, t, size)
    if (what === '#duck' || what === '#star') {
      if (!bits?.naturalWidth) return false
      g.save()
      g.translate(x, y)
      // The picture swims to the right.
      if (left) g.scale(-1, 1)
      const k = size / 40, up = what === '#star' ? 10 : 28
      g.drawImage(bits, what === '#star' ? 240 : 192, up, 48, 64 - up, -24 * k, 20 * k - (64 - up) * k, 48 * k, (64 - up) * k)
      g.restore()
      return true
    }
    if (drawn[what]) {
      g.drawImage(propArt.cached('center:' + what, 32, 32, drawn[what]), l, t, size, size)
      return true
    }
    if (!petSheet?.naturalWidth) return false
    g.drawImage(petSheet, townRules.pets.indexOf(what) * 96 + step * 32, left === null ? 0 : left ? 32 : 64, 32, 32, l, t, size, size)
    return true
  }
  // Pale before it is done, dark when it burns.
  function cooked(g, what, x, y, heat) {
    const stage = heat < 0.45 ? 0 : heat < 0.8 ? 1 : heat < 1 ? 2 : heat < C.burnt * 0.86 ? 3 : 4
    if (!festivalSheet?.naturalWidth) return
    const sheet = propArt.cached('food:' + what + stage, 32, 32, (p, c) => {
      thing(c, what, 16, 16)
      c.globalCompositeOperation = 'source-atop'
      p(0, 0, 32, 32, ['#fff4e09c', '#fff0d668', '#ffe9c030', '#ffb02c20', '#2a1418a8'][stage])
    })
    g.drawImage(sheet, x - 19, y - 19, 38, 38)
  }

  const skies = {
    spring: { sky: ['#79c9ee', '#9ad8f2', '#bfe8f4', '#e4f5ea'], hill: ['#a9d8a8', '#7fc283'], floor: ['#83c65f', '#6fb351', '#a5dc7a'], roof: ['#d9573c', '#e88a4a'], wall: '#f8e8c0', pane: '#6fa3b8' },
    summer: { sky: ['#4fbdf0', '#74cff5', '#a2e2f7', '#d8f4f4'], hill: ['#8fd6b0', '#5dbb8a'], floor: ['#f0d79a', '#e2c281', '#fbe9ba'], roof: ['#e8703c', '#f2a052'], wall: '#fff3d6', pane: '#58b0cc' },
    camp: { sky: ['#171f48', '#222d62', '#33407a', '#5a5688'], hill: ['#24365e', '#1b2a49'], floor: ['#34553f', '#2a4735', '#466e4c'], roof: ['#5a3350', '#7a4458'], wall: '#54466a', pane: '#ffd470', night: true },
    moon: { sky: ['#1b2360', '#2b3580', '#4a4a98', '#8a62a0'], hill: ['#2f3a78', '#232c5c'], floor: ['#4a5470', '#3e4762', '#626c8a'], roof: ['#8a3048', '#b04a50'], wall: '#6a5480', pane: '#ffd470', night: true },
    spooky: { sky: ['#24123e', '#3c1c58', '#6a2c68', '#b04c58'], hill: ['#3a2050', '#28163c'], floor: ['#4a3a4e', '#3e3044', '#5e4a60'], roof: ['#32203c', '#4a2c52'], wall: '#463454', pane: '#ffa436', night: true },
    snow: { sky: ['#1f2c62', '#33448a', '#5a70b4', '#a4b8dc'], hill: ['#6d84ba', '#90a8d0'], floor: ['#eef6ff', '#d5e4f6', '#ffffff'], roof: ['#f4faff', '#dbe8f8'], wall: '#8a5a58', pane: '#ffd878', night: true, white: true },
  }
  const ground = 122
  function backdrop(kind) {
    return propArt.cached('center:back:' + kind, W, H, (p) => {
      const v = skies[kind], { disc, dice } = propArt, rnd = dice(77)
      for (let y = 0; y < ground; y++) p(0, y, W, 1, v.sky[Math.min(3, Math.floor((y / ground) * 4))])
      // Broken edges between the bands of the sky.
      for (let i = 1; i < 4; i++) for (let x = 0; x < W; x += 4) p(x + (i % 2) * 2, Math.round((ground * i) / 4), 2, 1, v.sky[i - 1])
      if (v.night) {
        for (let i = 0; i < 60; i++) p(rnd(W), rnd(74), 1, 1, i % 4 ? '#ffffff90' : '#fff6c0')
        const big = kind === 'moon' ? 24 : 13, x = kind === 'moon' ? 160 : 272
        disc(p, x, 44, big + 5, big + 5, '#fff0b01c'); disc(p, x, 44, big, big, kind === 'spooky' ? '#ffb55c' : '#ffefb8')
        for (const [a, b, r] of [[-0.4, -0.2, 0.2], [0.3, 0.3, 0.25], [0.2, -0.5, 0.13]]) disc(p, x + big * a, 44 + big * b, big * r, big * r, kind === 'spooky' ? '#e89440' : '#f2d98c')
      } else {
        disc(p, 284, 26, 15, 15, '#fff3a850'); disc(p, 284, 26, 11, 11, '#ffe27a'); disc(p, 281, 23, 6, 6, '#fff6c4')
        for (const [x, y, w] of [[24, 34, 40], [120, 22, 30], [206, 38, 44]]) { p(x, y, w, 5, '#ffffff'); p(x + 6, y - 4, w - 16, 5, '#ffffff'); p(x + 3, y + 5, w - 10, 1, '#d8eef8') }
      }
      for (const [i, step, high] of [[0, 70, 34], [1, 54, 22]]) for (let x = -20; x < W + 40; x += step) disc(p, x + i * 22, ground + 4, step * 0.62, high + rnd(8), v.hill[i])
      // Houses of the street, each with a lit door and windows.
      let x = 4
      for (let i = 0; x < W; i++) {
        const w = 38 + rnd(16), h = 20 + rnd(8), y = ground - h
        p(x, y, w, h, v.wall); p(x + w - 4, y, 4, h, '#00000018')
        for (let j = 0; j < 13; j++) p(x - 5 + j * 1.2, y - j, w + 10 - j * 2.4, 1, v.white ? v.roof[j < 3 ? 1 : 0] : v.roof[Math.floor(j / 2) % 2])
        p(x - 5, y, w + 10, 1, '#3b243088')
        for (let j = 0; j < 2; j++) { const a = x + 5 + j * (w - 17); p(a - 1, y + 5, 9, 9, '#3b243088'); p(a, y + 6, 7, 7, v.pane); p(a + 3, y + 6, 1, 7, '#3b243088') }
        p(x + w / 2 - 4, ground - 11, 8, 11, '#6b3c2c'); p(x + w / 2 + 1, ground - 6, 1, 1, '#ffd447')
        x += w + 9 + rnd(8)
      }
      // A round hedge in front of them.
      const leaf = v.white ? ['#4a7a6a', '#dceaf8'] : v.night ? ['#22443a', '#2f5a48'] : ['#3f8f4c', '#63b757']
      for (let a = -4; a < W + 8; a += 13) { disc(p, a, ground + 1, 9, 7, leaf[0]); disc(p, a - 1, ground - 1 - (v.white ? 2 : 0), 7, v.white ? 3 : 4, leaf[1]) }
      p(0, ground + 3, W, H - ground, v.floor[0])
      for (let i = 0; i < 150; i++) p(rnd(W), ground + 5 + rnd(H - ground - 6), 2 + rnd(3), 1, v.floor[1 + (i % 2)])
      p(0, ground + 3, W, 2, '#00000016')
    })
  }
  // A line of flags or lamps between two points, hanging through.
  function garland(g, p, points, lamps, time) {
    const colors = ['#ff6a4d', '#ffd447', '#59c3e8', '#7fd36a', '#ff9ac0']
    let n = 0
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1], [c, d] = points[i]
      for (let x = a; x < c; x++) {
        const k = (x - a) / (c - a), y = b + (d - b) * k + Math.sin(k * Math.PI) * 7
        p(x, Math.round(y), 1, 1, '#4a2c30')
        if ((x - points[0][0]) % 13 !== 6) continue
        const color = colors[n++ % 5]
        if (lamps) { const lit = Math.sin(time / 380 + n * 2) > -0.3; if (lit) p(x - 3, Math.round(y) + 1, 7, 5, color + '40'); p(x - 1, Math.round(y) + 1, 3, 4, lit ? color : '#6a5a5a') }
        else for (let j = 0; j < 6; j++) p(x - 3 + j / 2, Math.round(y) + 1 + j, 7 - j, 1, color)
      }
    }
  }
  const cheer = (g, list, spots, time, happy) => list.slice(0, spots.length).forEach((k, i) => {
    const hop = still() ? 0 : happy ? Math.abs(Math.sin(time / 110 + i)) * 7 : Math.abs(Math.sin(time / 420 + i * 1.7)) * 2, [x, y] = spots[i]
    g.fillStyle = '#2b1d2e38'
    g.fillRect(Math.round(x) - 10, y - 2, 20, 3)
    thing(g, k, x, y - 14 - hop, 32, happy ? Math.floor(time / 130) % 3 : 1, null)
  })
  // Falling petals, leaves or snow.
  function drift(p, back, time) {
    const colors = { spring: ['#ffd84a', '#ffb3c8'], snow: ['#ffffff', '#e4f0ff'], camp: ['#ffb84a', '#ff8a3c'], spooky: ['#d8784a', '#a85aa0'], moon: ['#ffe9a0', '#ffd070'] }[back]
    if (!colors) return
    const up = back === 'camp' || back === 'moon'
    for (let i = 0; i < 26; i++) {
      const t = time / (46 + (i % 5) * 14) + i * 41, y = t % 190
      p((i * 67 + Math.sin(time / 900 + i) * 14 + W) % W, up ? 180 - y : y - 5, i % 3 ? 2 : 3, 2, colors[i % 2])
    }
  }
  // What just happened: rising points and a small burst.
  function marks(g, p, list, ms, place) {
    for (const m of list) {
      const t = (ms - m.ms) / 700
      if (t < 0 || t > 1) continue
      const [x, y] = place ? place(m) : [m.x, m.y], good = m.gain > 0
      const color = m.kind === 'gold' ? '#ffe05a' : good ? '#d8ff9c' : '#ff9a86'
      if (good) for (let i = 0; i < 9; i++) { const a = (i * Math.PI) / 4.5, d = 6 + Math.sqrt(t) * 22; p(x + Math.cos(a) * d - 1, y + Math.sin(a) * d - 1, t < 0.6 ? 3 : 2, t < 0.6 ? 3 : 2, i % 2 ? color : '#ffffff') }
      const words = m.gain ? (m.gain > 0 ? '+' : '−') + Math.abs(m.gain) : m.kind === 'raw' ? 'Còn sống' : m.kind === 'miss' ? 'Hụt' : ''
      g.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1
      if (words) text(g, words, x, y - 14 - t * 16, m.gain > 2 ? 14 : 11, color)
      g.globalAlpha = 1
    }
  }
  const star = (p, x, y, on, k = 1) => {
    const shape = [[5, 0, 1], [4, 1, 3], [4, 2, 3], [0, 3, 11], [1, 4, 9], [2, 5, 7], [2, 6, 7], [1, 7, 4], [6, 7, 4], [1, 8, 2], [8, 8, 2]]
    for (const [a, b, w] of shape) p(x + (a - 6.5) * k, y + (b - 5.5) * k, (w + 2) * k, 3 * k, '#3b2430')
    for (const [a, b, w] of shape) p(x + (a - 5.5) * k, y + (b - 4.5) * k, w * k, k, on ? (b > 5 ? '#f2a822' : '#ffd447') : '#8a7484')
    if (on) p(x - 1.5 * k, y - 2.5 * k, 2 * k, 2 * k, '#fff6c0')
  }
  // Time on the left, the way to three stars in the middle, points on the right.
  function hud(g, p, v, goals, left, total) {
    p(4, 4, 312, 21, '#3b2430'); p(5, 5, 310, 19, '#5a3a48'); p(5, 5, 310, 2, '#7a5262')
    p(10, 12, 62, 7, '#3b2430'); p(11, 13, Math.round(60 * Math.max(0, left / total)), 5, left < 6000 ? '#ff6a4d' : '#6fd0f0')
    text(g, Math.ceil(Math.max(0, left) / 1000) + 's', 88, 19, 10)
    const end = goals[2]
    p(108, 12, 122, 7, '#3b2430'); p(109, 13, Math.round(120 * Math.min(1, v.points / end)), 5, '#ffb52c'); p(109, 13, Math.round(120 * Math.min(1, v.points / end)), 1, '#ffe89a')
    for (const n of goals) star(p, 109 + Math.round((120 * n) / end), 15, v.points >= n)
    text(g, v.points + ' điểm', 310, 19, 11, '#fff6dc', 'right')
    if (v.streak >= 3) text(g, 'Liên hoàn ×' + v.streak, 310, 38, 10, v.streak >= 8 ? '#ff9ae0' : '#ffe05a', 'right')
  }
  function gift(p, x, y, w, i) {
    const [a, b, c] = [['#d8342f', '#ffe075', '#f0665a'], ['#2f8f5a', '#ffffff', '#5cb87e'], ['#3d72c8', '#ffd447', '#6d9ee8'], ['#f2a02c', '#c8322c', '#ffc868'], ['#8a4fb8', '#ffb3d8', '#b07ada'], ['#f4f0ff', '#e0465a', '#ffffff']][i % 6]
    const l = Math.round(x - w / 2), h = C.box.high
    w = Math.round(w)
    p(l, y - h, w, h, '#3b2430')
    if (w < 3) return
    p(l + 1, y - h + 1, w - 2, h - 2, a); p(l + 1, y - h + 1, w - 2, 2, c); p(l + 1, y - 3, w - 2, 2, '#00000026')
    for (let n = 5; n < w - 4; n += 9) p(l + n, y - h + (n % 2 ? 5 : 8), 2, 2, c)
    if (w > 12) { p(l + w / 2 - 2, y - h + 1, 4, h - 2, b); p(l + 1, y - h + 6, w - 2, 1, b) }
  }

  const paint = {
    mai(g, p, v, t, ms, time, round) {
      const rope = (list, y) => garland(g, p, [[0, y], ...list.map((i) => [C.hooks[i][0], C.hooks[i][1] - 24]), [W, y]], false, time)
      rope([5, 6, 7, 8], 88)
      propArt.sceneArt(g, t.art, 160, 172, time, 1)
      cheer(g, t.friends, [[28, 174], [292, 174], [250, 176]], time, v.streak > 2)
      rope([0, 1, 2, 3, 4], 34)
      const list = round ? C.pops(round.seed) : C.hooks.map((_, i) => ({ at: -9e9, hold: 9e12, hook: i, kind: i === 6 ? 'gold' : i === 3 ? 'bad' : 'good', look: i }))
      list.forEach((o, i) => {
        const age = ms - o.at, rest = o.at + o.hold - ms, [x, y] = C.hooks[o.hook]
        if (age < 0 || rest < 0 || v.taken.has(i)) return
        const k = age < 160 ? 0.3 + (age / 160) * 0.8 : rest < 260 ? Math.max(0.2, rest / 260) : 1
        const a = x + (still() ? 0 : Math.sin(time / 260 + o.hook * 2) * 3)
        p(a, y - 24, 1, 12, '#c8a060')
        if (o.kind === 'gold') { propArt.disc(p, a, y, 20, 20, '#ffe05a40'); propArt.disc(p, a, y, 15, 15, '#fff2a060') }
        if (o.kind === 'bad') propArt.disc(p, a, y, 17, 17, '#e0283a38')
        thing(g, o.kind === 'gold' ? t.gold : o.kind === 'bad' ? t.bad : t.good[o.look % t.good.length], a, y, Math.round(32 * k), Math.floor(time / 160) % 3, null)
      })
    },
    pool(g, p, v, t, ms, time, round, log, aim) {
      const water = t.back === 'summer'
      if (water) {
        for (let x = 0; x < 2; x++) { const a = [34, 288][x]; p(a, 26, 2, 34, '#e8e0d0'); for (let j = 0; j < 12; j++) for (let i = -2; i < 3; i++) p(a + i * 9 - 4 + (i * j) / 12, 16 + j, 9, 1, i % 2 ? '#fff6e6' : '#f0563c'); p(a - 22, 28, 46, 1, '#3b243066') }
        p(0, 54, W, 98, '#f6ead0'); p(0, 58, W, 92, '#2a86b0'); p(0, 60, W, 90, '#45bfe4')
        for (let i = 0; i < W; i += 16) p(i, 54, 15, 3, i % 32 ? '#58b8cc' : '#fff8ea')
      } else { 
        p(0, 56, W, 96, '#6a4a86'); p(0, 56, W, 30, '#7d5a96')
        for (let i = 0; i < 90; i++) p((i * 47) % W, 60 + ((i * 31) % 88), 4, 1, i % 2 ? '#8464a2' : '#5a3d74')
        // Old stones between the rows, and a mist that drifts.
        for (const [x, y] of [[30, 82], [118, 80], [214, 82], [292, 80], [72, 112], [168, 110], [256, 112], [24, 142], [122, 140], [212, 142]]) { p(x - 8, y - 15, 16, 16, '#3b2430'); p(x - 6, y - 17, 12, 3, '#3b2430'); p(x - 7, y - 14, 14, 15, '#9a90b0'); p(x - 5, y - 16, 10, 3, '#b8aecb'); p(x - 1, y - 11, 2, 8, '#5e5474'); p(x - 3, y - 9, 6, 2, '#5e5474') }
        for (let i = 0; i < 7; i++) p(((i * 61 + time / 60) % 380) - 50, 70 + (i * 23) % 76, 46, 3, '#ffffff1c')
      }
      const list = round ? C.swimmers(round.seed) : [0, 1, 2, 3, 4, 5].map((i) => ({ at: -i * 1400, cross: 8400, lane: i % 3, kind: i === 4 ? 'gold' : i === 1 ? 'bad' : 'good', look: i, loop: true }))
      C.lanes.forEach((y, lane) => {
        list.forEach((o, i) => {
          if (o.lane !== lane || v.taken.has(i)) return
          const at = C.swim(o, o.loop ? ((((ms - o.at) % o.cross) + o.cross) % o.cross) + o.at : ms)
          if (!at) return
          if (o.kind !== 'good') propArt.disc(p, at.x, at.y - 2, 19, 17, o.kind === 'gold' ? '#ffe05a58' : '#ff405048')
          thing(g, o.kind === 'gold' ? t.gold : o.kind === 'bad' ? t.bad : t.good[o.look % t.good.length], at.x, at.y - 3, 34, Math.floor(time / 170) % 3, at.left)
        })
        // Waves or bushes in front of the lane hide the feet.
        for (let x = -12; x < W + 12; x += 12) {
          const a = x + (water && !still() ? Math.sin(time / 500 + lane * 2) * 6 : lane * 4)
          if (water) { propArt.disc(p, a, y + 18, 8, 6, ['#38acd4', '#3fb6dc', '#4cc4e8'][lane]); p(a - 3, y + 13, 6, 1, '#c8f6ff') }
          else { propArt.disc(p, a, y + 17, 9, 7, ['#2a4438', '#305040', '#385e48'][lane]); p(a - 3, y + 12, 4, 1, '#5a8a60') }
        }
      })
      p(0, 152, W, 28, water ? '#e8c98a' : '#4a3a4e'); p(0, 152, W, 3, water ? '#fff3d0' : '#6a5670')
      for (let i = 0; i < W; i += 20) p(i, 155, 1, 25, '#00000014')
      cheer(g, t.friends, [[40, 178], [284, 178]], time, v.streak > 2)
      const [x, y] = aim, hand = 160 + (x - 160) * 0.35, shot = v.marks[v.marks.length - 1], fresh = shot && ms - shot.ms
      if (shot && fresh >= 0 && fresh < 190) {
        for (let i = 0; i <= 26; i++) { const k = i / 26; p(hand + (shot.x - hand) * k - 2, 154 + (shot.y - 154) * k - Math.sin(k * Math.PI) * 9, 4, 4, i % 3 ? '#bff2ff' : '#ffffff') }
        for (let i = 0; i < 10; i++) p(shot.x + Math.cos(i) * fresh / 9, shot.y + Math.sin(i * 1.7) * fresh / 9, 3, 3, '#dffaff')
      }
      figure(g, { ...s.me, facing: 3, stride: 0 }, hand - 17, 182, 42)
      p(hand - 3, 150, 7, 18, '#3b2430'); p(hand - 2, 151, 5, 16, '#ff7a3c'); p(hand - 5, 160, 11, 9, '#3b2430'); p(hand - 4, 161, 9, 7, '#36b0d8'); p(hand - 3, 162, 3, 4, '#c8f4ff')
      if (round) { for (const [a, b, w, h] of [[-13, -1, 8, 2], [6, -1, 8, 2], [-1, -13, 2, 8], [-1, 6, 2, 8]]) { p(x + a - 1, y + b - 1, w + 2, h + 2, '#3b2430'); p(x + a, y + b, w, h, '#fff6dc') } }
    },
    fire(g, p, v, t, ms, time, round) {
      garland(g, p, [[0, 32], [80, 44], [160, 36], [240, 44], [W, 32]], true, time)
      cheer(g, t.friends, [[64, 92], [252, 92], [208, 88]], time, v.streak > 2)
      figure(g, { ...s.me, facing: 0, stride: 0 }, 140, 94, 50)
      // Brick oven with coals and an iron rack.
      p(14, 90, 292, 78, '#3b2430'); p(16, 92, 288, 74, '#a8543c')
      for (let j = 0; j < 6; j++) for (let i = 0; i < 19; i++) { const a = Math.max(17, 17 + i * 16 - (j % 2) * 8), b = Math.min(303, 32 + i * 16 - (j % 2) * 8); if (b > a) p(a, 129 + j * 6, b - a, 5, (i + j) % 4 ? '#b8644a' : '#c97a58') }
      p(20, 94, 280, 36, '#2a1820')
      for (let i = 0; i < 46; i++) { const on = Math.sin(time / 240 + i * 1.9) > 0; p(22 + i * 6, 121 + (i % 3) * 2, 6, 5, on ? '#ff8a2c' : '#c8402c'); if (on) p(23 + i * 6, 122 + (i % 3) * 2, 2, 2, '#ffe07a') }
      for (const x of C.places) if (ms >= 0) for (let i = 0; i < 5; i++) { const h = 8 + Math.sin(time / 120 + i * 3 + x) * 5; for (let j = 0; j < h; j++) p(x - 14 + i * 7 - (h - j) / 4, 123 - j, (h - j) / 2 + 1, 1, j < h * 0.4 ? '#ffe07a' : j < h * 0.7 ? '#ffa62c' : '#f0562c') }
      p(18, 117, 284, 2, '#8a8290'); for (let i = 20; i < 300; i += 9) p(i, 112, 2, 7, '#6a6270')
      C.places.forEach((x, i) => {
        const plate = round ? v.plates[i] : { heat: (time / 2600 + i * 0.31) % 1.4, look: i }, h = plate.heat
        p(x - 25, 137, 50, 11, '#3b2430'); p(x - 24, 138, 48, 9, '#fff0cf')
        const at = (n) => x - 24 + (Math.min(n, C.burnt) / C.burnt) * 48
        p(at(0.8), 138, at(1) - at(0.8), 9, '#ffd447'); p(at(1), 138, at(C.burnt) - at(1), 9, '#5ccf62')
        p(x + 21, 138, 3, 9, '#e0403a')
        text(g, i + 1, x, 161, 11)
        if (h < 0) return
        const done = h >= 1, shake = done && !still() ? Math.sin(time / 40) : 0
        if (done) propArt.disc(p, x, 104, 22, 19, h > C.burnt * 0.86 ? '#ff402c50' : '#8cff7050')
        cooked(g, t.food[plate.look % t.food.length], x + shake, 106, h)
        for (let j = 0; j < 3; j++) { const k = (time / 700 + j / 3 + i * 0.2) % 1; g.globalAlpha = 0.5 * (1 - k); p(x - 8 + j * 8 + Math.sin(time / 200 + j) * 2, 88 - k * 16, 3, 5, h > C.burnt * 0.86 ? '#3a3038' : '#ffffff'); g.globalAlpha = 1 }
        const needle = Math.round(at(h))
        p(needle - 2, 134, 5, 16, '#3b2430'); p(needle - 1, 135, 3, 14, '#ffffff')
      })
    },
    pine(g, p, v, t, ms, time, round) {
      const h = C.box.high, tower = round ? v.tower : [84, 80, 78, 74, 70].map((w, i) => ({ x: 206 + (i % 2) * 3, w })), n = tower.length
      // The camera climbs with the tower.
      const want = Math.max(0, n * h - 78), smooth = paint.cam = !round ? 0 : (paint.cam || 0) + (want - (paint.cam || 0)) * 0.12
      const cam = Math.round(still() ? want : smooth)
      g.save()
      g.translate(0, cam)
      if (cam < 160) {
        propArt.sceneArt(g, t.art, round ? 52 : 74, 172, time, 1)
        cheer(g, t.friends, round ? [[118, 176], [268, 176], [298, 172]] : [[146, 176], [270, 176], [300, 172]], time, v.streak > 1)
      }
      p((round ? 160 : 206) - 48, 166, 96, 5, '#3b2430'); p((round ? 160 : 206) - 47, 167, 94, 3, '#a8683c')
      tower.forEach((b, i) => {
        gift(p, b.x, 166 - i * h, b.w, i)
        // The part that hung over falls down.
        const fall = b.cut ? ms - b.ms : 9e9
        if (fall < 900) gift(p, b.x + Math.sign(b.cut) * (b.w / 2 + Math.abs(b.cut) / 2 + fall / 40), 166 - i * h + (fall * fall) / 3200, Math.abs(b.cut), i)
      })
      const top = tower[n - 1], y = 166 - n * h
      if (v.fell) { const f = ms - v.fell.ms; gift(p, v.fell.x, y - 22 + (f * f) / 2400, v.fell.w, n) }
      if (round && !v.over && ms >= v.from) {
        const x = C.swing(round.seed, n, ms - v.from)
        // A crane rope holds the next box.
        p(x, -cam, 1, y - 34 + cam, '#fff6dc'); p(x - 1, y - 40, 3, 6, '#ffd447'); for (let i = 0; i < 8; i++) { p(x - i * 2, y - 35 + (i >> 1), 2, 1, '#fff6dc'); p(x + i * 2, y - 35 + (i >> 1), 2, 1, '#fff6dc') }
        gift(p, x, y - 18, top.w, n)
        for (let a = y - 14; a < y; a += 4) { p(x - top.w / 2, a, 1, 2, '#ffffff70'); p(x + top.w / 2, a, 1, 2, '#ffffff70') }
      }
      g.restore()
      if (round) text(g, 'Tầng ' + (n - 1), 12, 40, 11, '#fff6dc', 'left')
    },
  }

  // The whole picture. view: { key, art, round, log, ms, aim, result, best: { week, month, year }, mine }
  function draw(g, now, view) {
    const { key, round, log = [], ms = 0, aim = [160, 90], result, best, mine } = view, t = theme(key, view.art)
    const p = propArt.pen(g), time = still() ? 0 : now
    const v = round ? C.play(key, round.seed, log, ms) : { points: 0, streak: 0, marks: [], taken: new Set(), plates: [] }
    g.imageSmoothingEnabled = false
    g.drawImage(backdrop(t.back), 0, 0)
    paint[key](g, p, v, t, ms, time, round, log, aim)
    drift(p, t.back, time)
    if (round) {
      marks(g, p, v.marks, ms, key === 'pine' ? (m) => [m.x, 166 - Math.min(v.tower.length, 7) * C.box.high] : null)
      hud(g, p, v, C.goals(key, round.seed), C.games[key].time - ms, C.games[key].time)
      if (ms < 800) text(g, 'Bắt đầu!', 160, 92, 24, '#ffe05a')
      return v
    }
    if (key === 'mai') p(0, 0, W, H, '#2b1d2e30')
    const card = (y, h) => { p(38, y, 244, h, '#3b2430'); p(40, y + 2, 240, h - 4, '#fff3d6'); p(40, y + 2, 240, 3, '#ffffff'); p(40, y + h - 5, 240, 3, '#e8cf9c'); for (const x of [43, 275]) for (const a of [y + 6, y + h - 10]) p(x, a, 3, 3, '#d8a24c') }
    const ink = (words, y, size, color = '#4a2c38') => { g.font = '800 ' + size + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = color; g.fillText(words, 160, y, 226) }
    if (result) {
      card(44, 92)
      const since = now - result.at
      for (let i = 0; i < 3; i++) { const on = i < result.stars && since > 250 + i * 320, k = on ? (since < 430 + i * 320 && !still() ? 4 : 3) : 3; star(p, 112 + i * 48, 70, on, k) }
      ink(result.points + ' điểm · +' + result.amount + ' tem', 106, 15)
      ink(result.lead ? { week: 'Dẫn đầu khu phố tuần này!', month: 'Dẫn đầu khu phố tháng này!', year: 'Kỷ lục mới của năm!' }[result.lead] : result.own ? 'Kỷ lục mới của bạn!' : ['Thử lại nhé, sắp được rồi!', 'Khởi đầu tốt lắm!', 'Chơi hay ghê!', 'Tuyệt đỉnh!'][result.stars], 124, 11, result.lead || result.own ? '#c8322c' : '#7a5262')
      return v
    }
    card(34, 104)
    p(58, 25, 204, 23, '#3b2430'); p(60, 27, 200, 19, '#d8483a'); p(60, 27, 200, 3, '#f08a6a')
    text(g, t.title, 160, 42, 14)
    t.tip.forEach((words, i) => ink(words, 64 + i * 14, 10))
    ink('Đúng liên tiếp 4 lần thưởng thêm 1 điểm, 8 lần thêm 2.', 91, 9, '#8a5a4a')
    const top = (span, word) => word + ' ' + (best?.[span] ? best[span].name + ' ' + best[span].points : 'còn trống')
    ink(top('week', 'Tuần:') + '   ' + top('month', 'Tháng:'), 103, 9, '#256453')
    ink(top('year', 'Kỷ lục năm:') + (mine ? '   Của bạn: ' + mine : ''), 114, 9, '#b0562a')
    text(g, 'Chạm để chơi', 160, 129 + (still() ? 0 : Math.sin(now / 260) * 1.5), 13, '#ffe05a')
    return v
  }
  // Shared with the games of the holiday guests, trip-ui.js.
  return { draw, theme, kit: { text, thing, backdrop, garland, cheer, drift, marks, star, hud, gift, ground } }
})()
