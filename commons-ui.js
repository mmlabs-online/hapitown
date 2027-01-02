// The festival square and the shared garden on the screen: on the map, in the two rooms, and their windows.
// Rules are in commons.js, pictures come from tools/commons-art.js.
const commonsUI = (() => {
  const C = townCommons, KEYS = Object.keys(C.themes), CROPS = Object.keys(C.crops)
  const real = () => Date.now() + (typeof offset === 'undefined' ? 0 : offset)
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const { sin, cos, PI, floor, round, abs } = Math
  let things, centres
  const load = () => { things ||= scenery('assets/retro/commons.png'); centres ||= scenery('assets/retro/festival.png'); return things?.naturalWidth && centres?.naturalWidth }
  // Cells of commons.png are 60 x 64; the picture stands on the middle of the lower edge.
  const W = 60, H = 64
  const stamp = (g, col, row, x, y) => load() && g.drawImage(things, col * W, row * H, W, H, round(x) - W / 2, round(y) - H, W, H)
  const giftCell = (key, kind) => KEYS.indexOf(key) * 5 + kind
  const plantCell = (k, stage) => (stage ? 1 + CROPS.indexOf(k) * 2 + stage - 1 : 0)
  const occasion = () => C.occasion(gameNow(), s.show)
  // What was brought for the occasion of today; nothing of the last one.
  const round1 = () => { const now = occasion(), f = s.festival?.id === now.id ? s.festival : null; return { ...now, count: f?.count || 0, items: f?.items || [], by: f?.by || {} } }
  const step = (f) => C.steps(f.count, s.cfg)
  // Beds in the order they were sown. There is room for twelve on the ground; yours is always one of them.
  function beds() {
    const all = Object.entries(s.garden || {}).map(([id, b]) => ({ ...b, id: +id, who: s.roster.find((v) => v.id === +id) })).filter((b) => b.who).sort((a, b) => a.at - b.at || a.id - b.id)
    const shown = all.slice(-12)
    if (!shown.some((b) => b.id === s.me.id)) { const mine = all.find((b) => b.id === s.me.id); if (mine) shown[0] = mine }
    return { all, shown }
  }
  const thirsty = (b) => b.drops < C.MOST && C.ready(b, s.cfg) > real() && !(b.day === s.date && b.by.includes(s.me.id))
  const mayWater = (b) => thirsty(b) && (b.id === s.me.id || s.turns.garden > 0)

  // ---- hanging things: `spots` are those of the map picture, k makes them larger
  const spotsOf = (key) => isoMapData.festival.kinds[key].spots
  // How many things hang; the rest lie on the ground.
  const split = (f) => { const n = spotsOf(f.key).length; return [f.items.slice(0, n), f.items.slice(n)] }
  const LAMPS = ['#ff5a4a', '#ffd75e', '#6fe3ff', '#8dff8a', '#ff9be0']
  function lamps(g, key, x, y, t, k, level) {
    if (key !== 'noel') return
    const spots = spotsOf(key), size = k > 1 ? 3 : 2
    for (let i = 0; i < spots.length * (1 + level); i++) {
      const [a, b] = spots[i % spots.length], [c, d] = spots[(i + 1) % spots.length], f = (.35 + .27 * floor(i / spots.length)) % 1
      if (abs(b - d) > 9 || floor(t * 1.6 + i * .7) % 3 === 0) continue
      g.fillStyle = LAMPS[i % 5]
      g.fillRect(round(x + (a + (c - a) * f) * k), round(y + (b + (d - b) * f + 2.5 * sin(f * PI)) * k), size, size)
    }
  }

  // ---- on the map
  // Things on the paving round the middle, and the plants in their beds, painted before everything that stands.
  function ground(g, spot, snowy) {
    if (!s?.live || !load()) return
    const f = round1(), [, low] = split(f)
    low.map(([, kind], i) => { const a = i * 2.4 + .9, r = 1 + i % 3 * .13, [x, y] = isoMapData.festival.mid; return [kind, x + 2.6 * r * cos(a), y + 1.8 * r * sin(a)] })
      .sort((a, b) => a[1] + a[2] - b[1] - b[2]).forEach(([kind, x, y]) => { const p = spot(x, y); stamp(g, giftCell(f.key, kind), 1, p.x, p.y + 4) })
    const { beds: at, bed: [w, h] } = isoMapData.garden, t = real()
    beds().shown.forEach((b, i) => { for (const k of [.27, .73]) { const p = spot(at[i][0] + w * k, at[i][1] + h / 2); stamp(g, plantCell(b.k, C.stage(b, t, s.cfg)), 3, p.x, p.y + 12) } })
  }
  // The middle piece itself.
  function centre(g, p, t) {
    if (!s?.live || !load()) return
    const f = round1()
    if (f.key !== townMap.feast().key) return
    split(f)[0].forEach(([, kind], i) => { const [x, y] = spotsOf(f.key)[i]; stamp(g, giftCell(f.key, kind), 1, p.x + x, p.y + y + 5) })
    lamps(g, f.key, p.x, p.y, t, 1, step(f))
  }
  // After dark: the lights of the tree, lanterns and candles.
  const GLOWS = { noel: '#ffd98a', tet: '#ff9a4a', moon: '#ffc35e', ween: '#ffb02e' }
  function glow(g, p, t, a, k = 1) {
    if (!s?.live) return
    const f = round1(), color = GLOWS[f.key]
    if (!color || f.key !== townMap.feast().key) return
    const halo = (x, y, r, q) => { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, color + round(q * 255).toString(16).padStart(2, '0')); c.addColorStop(1, color + '00'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2) }
    g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'
    const [x, y, r] = { noel: [0, -52, 46], tet: [0, -22, 34], moon: [0, -72, 44], ween: [0, -28, 42] }[f.key]
    halo(p.x + x * k, p.y + y * k, r * k, .34 + .06 * sin(t * 3))
    if (f.key === 'moon') split(f)[0].forEach((_, i) => { const [u, v] = spotsOf('moon')[i]; halo(p.x + u * k, p.y + v * k, 11 * k, .55) })
    g.restore(); g.globalAlpha = a
    lamps(g, f.key, p.x, p.y, t, k, step(f)); g.globalAlpha = 1
  }

  // ---- in the rooms. The canvas is 800 x 450.
  const FOOT = [400, 268], BIG = 3.4 / 1.95
  const place = (i) => { const a = i * 2.4 + .6, r = 1 + i % 4 * .3; return [FOOT[0] + 150 * r * cos(a), 226 + 84 * r * sin(a)] }
  const BEDS = [200, 295, 390].flatMap((y) => [110, 250, 550, 690].map((x) => [x, y]))
  function label(g, text, x, y, mine) {
    g.font = 'bold 9px system-ui'; g.textAlign = 'center'
    const w = Math.ceil(g.measureText(text).width) + 10
    g.fillStyle = mine ? '#c77a16' : '#1b1530d8'; g.fillRect(round(x - w / 2), y - 10, w, 14)
    g.fillStyle = '#fff4d6'; g.fillText(text, x, y)
  }
  // Says whether the room moves.
  function drawRoom(g, i) {
    if (i !== 28 && i !== 29 || !load()) return false
    const t = still() ? 1 : performance.now() / 1000
    g.imageSmoothingEnabled = false
    if (i === 28) {
      const f = round1(), [high, low] = split(f), lying = low.map(([, kind], n) => [kind, ...place(n)]).filter((v) => v[2] < 425).sort((a, b) => a[2] - b[2])
      const lay = ([kind, x, y]) => { g.fillStyle = '#26224a38'; g.beginPath(); g.ellipse(x + 2, y - 2, 13, 4, 0, 0, 7); g.fill(); stamp(g, giftCell(f.key, kind), 0, x, y) }
      lying.filter((v) => v[2] < 230).forEach(lay)
      g.drawImage(centres, KEYS.indexOf(f.key) * 180, 0, 180, 250, FOOT[0] - 90, FOOT[1] - 250, 180, 250)
      high.forEach(([, kind], n) => { const [x, y] = spotsOf(f.key)[n]; stamp(g, giftCell(f.key, kind), 0, FOOT[0] + x * BIG, FOOT[1] + y * BIG + 12) })
      lamps(g, f.key, ...FOOT, t, BIG, step(f))
      if (f.key === 'tet') for (let n = 0; n < 5; n++) { const k = (t * .3 + n / 5) % 1; g.fillStyle = 'rgba(255,255,255,' + ((1 - k) * .6).toFixed(2) + ')'; g.fillRect(round(400 + sin(k * 6 + n) * 7), round(210 - k * 44), 5, 5) }
      lying.filter((v) => v[2] >= 230).forEach(lay)
    } else {
      const now = real()
      beds().shown.forEach((b, n) => {
        const [x, y] = BEDS[n], ripe = C.stage(b, now, s.cfg) === 2
        stamp(g, plantCell(b.k, C.stage(b, now, s.cfg)), 2, x - 26, y + 9); stamp(g, plantCell(b.k, C.stage(b, now, s.cfg)), 2, x + 26, y + 9)
        label(g, b.who.name, x, y + 36, b.id === s.me.id)
        if (ripe) for (let q = 0; q < 3; q++) { const k = (t * .7 + q / 3) % 1, a = round(x - 34 + q * 34), c = round(y - 14 - k * 16); g.fillStyle = 'rgba(255,240,150,' + sin(k * PI).toFixed(2) + ')'; g.fillRect(a - 2, c, 5, 1); g.fillRect(a, c - 2, 1, 5) }
        else if (mayWater(b)) { const c = round(y - 40 + 2 * sin(t * 3 + n)); g.fillStyle = '#1f4d73'; g.fillRect(x - 4, c + 2, 9, 8); g.fillRect(x - 2, c - 2, 5, 14); g.fillStyle = '#5cc8f2'; g.fillRect(x - 3, c + 3, 7, 6); g.fillRect(x - 1, c - 1, 3, 12); g.fillStyle = '#ffffff'; g.fillRect(x - 2, c + 4, 2, 2) }
      })
    }
    return !still()
  }
  // What can be walked up to in the garden, for scene.js.
  const targets = () => beds().shown.map((b, n) => {
    const [x, y] = BEDS[n], mine = b.id === s.me.id, ripe = C.ready(b, s.cfg) <= real()
    return { id: 'bed', key: b.id, x, y, w: 58, h: 30, atX: x + (x < 400 ? 74 : -74), atY: y + 6, label: mine && ripe ? 'Thu hoạch' : mayWater(b) ? (mine ? 'Tưới cây của bạn' : 'Tưới giúp ' + b.who.name) : 'Luống của ' + (mine ? 'bạn' : b.who.name) }
  })
  async function tend(id) {
    const b = beds().all.find((v) => v.id === id)
    if (!b) return
    const pick = id === s.me.id && C.ready(b, s.cfg) <= real()
    if (!pick && !mayWater(b)) return townUI.visit(29)
    const result = await api(pick ? 'gardenPick' : 'gardenWater', pick ? {} : { id })
    if (result?.feedback) $('status').textContent = result.feedback
  }

  // ---- windows
  // Presents are small in their cell, so they are shown twice as large.
  function icon(parent, ui, col, row, cls = 'commonsPic') {
    const node = ui.el(parent, 'canvas', undefined, cls)
    const k = row ? 1 : 2
    node.width = W / k; node.height = H / k
    node.setAttribute('aria-hidden', 'true')
    const paint = (left) => { if (load()) { const g = node.getContext('2d'); g.clearRect(0, 0, W, H); stamp(g, col, row, W / 2 / k, H / k - (row ? 0 : 4)) } else if (left) setTimeout(() => paint(left - 1), 250) }
    paint(20)
    return node
  }
  function bar(parent, ui, now, most, label) {
    const node = ui.el(parent, 'progress', undefined, 'commonsBar')
    node.max = most; node.value = Math.min(now, most)
    node.setAttribute('aria-label', label)
    return node
  }
  function wait(ms) {
    const m = Math.max(1, Math.ceil(ms / 60000)), h = floor(m / 60)
    return h ? h + ' giờ' + (m % 60 ? ' ' + (m % 60) + ' phút' : '') : m + ' phút'
  }
  const nameOf = (id) => (id === s.me.id ? 'Bạn' : s.roster.find((v) => v.id === id)?.name || 'Cư dân cũ')
  function festival(p, ui) {
    const f = round1(), theme = C.themes[f.key], left = s.turns.festival, goals = C.goals(s.cfg), at = step(f)
    const a = ui.card(p, theme.icon + ' ' + theme.name)
    ui.line(a, theme.about)
    bar(a, ui, f.count, goals[2], 'Số món cả phố đã góp')
    const list = ui.el(a, 'ol', undefined, 'commonsSteps')
    goals.forEach((n, i) => {
      const li = ui.el(list, 'li', undefined, i < at ? 'done' : undefined)
      ui.el(li, 'b', (i < at ? '✓ ' : '') + theme.goals[i])
      ui.el(li, 'small', Math.min(f.count, n) + '/' + n + ' món · ' + ui.exactTem(C.reward(i + 1, s.cfg)) + (i === 2 ? ' và ' + townRules.goods[theme.treat][0].toLowerCase() : ''))
    })
    ui.el(a, 'small', 'Đủ mốc nào, mọi người đã góp đều nhận quà mốc đó. Góp sau vẫn được nhận.')
    const b = ui.card(p, left ? theme.verb : 'Hôm nay bạn đã góp', left ? 'Chọn một món. Mỗi món nhận ' + ui.exactTem(s.cfg.festivalWage) + ', hôm nay còn ' + left + ' lượt.' : 'Mai quay lại góp món mới nhé.')
    const grid = ui.el(b, 'div', undefined, 'commonsGrid')
    theme.gifts.forEach((name, kind) => {
      const tile = ui.el(grid, 'button', undefined, 'commonsTile')
      tile.type = 'button'
      icon(tile, ui, giftCell(f.key, kind), 0)
      ui.el(tile, 'strong', name)
      tile.disabled = !left
      tile.onclick = () => ui.send('festivalGive', { id: f.id, kind })
    })
    if (!f.items.length) return
    const c = ui.card(p, 'Mới góp ' + theme.where), rows = ui.el(c, 'div', undefined, 'commonsNews')
    for (const [id, kind] of f.items.slice(-8).reverse()) { const row = ui.el(rows, 'span'); icon(row, ui, giftCell(f.key, kind), 0, 'commonsPic small'); ui.el(row, 'b', nameOf(id)); ui.el(row, 'small', theme.gifts[kind]) }
    const top = Object.entries(f.by).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id, n]) => nameOf(+id) + ' (' + n + ')')
    ui.el(c, 'small', '🏅 Góp nhiều nhất: ' + top.join(', ') + '. Cả phố: ' + f.count + ' món từ ' + Object.keys(f.by).length + ' người.')
  }
  function plant(tile, ui, b, now) {
    const stage = C.stage(b, now, s.cfg), left = C.ready(b, s.cfg) - now
    icon(tile, ui, plantCell(b.k, stage), 2)
    const text = ui.el(tile, 'div')
    ui.el(text, 'b', b.id === s.me.id ? C.crops[b.k].name : b.who.name)
    ui.el(text, 'small', (b.id === s.me.id ? '' : C.crops[b.k].name + ' · ') + (left > 0 ? 'Còn ' + wait(left) : 'Đã chín') + ' · 💧 ' + b.drops + '/' + C.MOST)
    bar(text, ui, C.grown(b, now, s.cfg) * 100, 100, 'Cây đã lớn')
  }
  function garden(p, ui) {
    const now = real(), { all } = beds(), mine = all.find((b) => b.id === s.me.id), others = all.filter((b) => b !== mine)
    if (mine) {
      const a = ui.card(p, 'Luống của bạn'), row = ui.el(a, 'div', undefined, 'commonsBed'), crop = C.crops[mine.k]
      plant(row, ui, mine, now)
      const go = ui.row(a)
      if (C.ready(mine, s.cfg) <= now) ui.button(go, 'Thu hoạch', () => ui.send('gardenPick'), 'kpMain')
      else ui.button(go, 'Tưới nước', () => ui.send('gardenWater', { id: mine.id }), 'kpMain').disabled = !mayWater(mine)
      ui.el(a, 'small', 'Khi chín được ' + (crop.flower ? 'một ' + townRules.goods[crop.flower][0].toLowerCase() : ui.exactTem(C.gain(mine.k, s.cfg))) + '. Mỗi lượt tưới giúp cây lớn nhanh hơn ' + s.cfg.gardenBoost + '%.')
      if (mine.by.length && mine.day === s.date) ui.el(a, 'small', '💧 Hôm nay đã tưới: ' + mine.by.map(nameOf).join(', '))
    } else {
      const a = ui.card(p, 'Gieo hạt', 'Mỗi người một luống. Chọn hạt để gieo.'), grid = ui.el(a, 'div', undefined, 'commonsGrid')
      for (const k of CROPS) {
        const crop = C.crops[k], tile = ui.el(grid, 'button', undefined, 'commonsTile')
        tile.type = 'button'
        icon(tile, ui, plantCell(k, 2), 2)
        ui.el(tile, 'strong', crop.name)
        ui.el(tile, 'small', 'Hạt ' + ui.exactTem(crop.seed)); ui.el(tile, 'small', 'Chín sau ' + crop.hours + ' giờ')
        ui.el(tile, 'small', 'Thu ' + (crop.flower ? '1 bông hoa' : ui.exactTem(C.gain(k, s.cfg))), 'commonsGain')
        tile.disabled = s.me.coins < crop.seed
        tile.onclick = () => ui.send('gardenSow', { k })
      }
    }
    const b = ui.card(p, 'Tưới giúp hàng xóm', 'Mỗi lượt nhận ' + ui.exactTem(s.cfg.gardenWage) + '. Hôm nay còn ' + s.turns.garden + ' lượt.')
    if (!others.length) return ui.line(b, 'Chưa ai gieo hạt. Rủ hàng xóm ra vườn nhé.')
    const list = ui.el(b, 'div', undefined, 'commonsBeds')
    for (const v of others.sort((x, y) => mayWater(y) - mayWater(x) || C.ready(x, s.cfg) - C.ready(y, s.cfg))) {
      const row = ui.el(list, 'div', undefined, 'commonsBed')
      plant(row, ui, v, now)
      ui.button(row, 'Tưới', () => ui.send('gardenWater', { id: v.id }), mayWater(v) ? 'kpMain' : '').disabled = !mayWater(v)
    }
  }
  // The card under the arrow on the map.
  function facts(site) {
    if (site === 28) { const f = round1(), goals = C.goals(s.cfg), at = step(f); return { title: 'Quảng trường lễ hội', sub: C.themes[f.key].name, rows: [['Cả phố đã góp', f.count + ' món'], [at < 3 ? 'Mốc tới' : 'Đủ mốc', at < 3 ? goals[at] + ' món' : '3/3']] } }
    if (site === 29) { const { all } = beds(), n = all.filter((b) => b.id !== s.me.id && mayWater(b)).length; return { title: 'Vườn chung', sub: 'Trồng rau hoa, tưới giúp nhau', rows: [['Đang trồng', all.length + ' luống'], ...(n ? [['Cần tưới', n + ' luống']] : [])] } }
  }
  // Today's errands: [done, words].
  const quests = () => {
    const f = round1(), { all } = beds(), mine = all.find((b) => b.id === s.me.id), dry = all.filter((b) => b.id !== s.me.id && thirsty(b)).length
    return {
      festival: [!s.turns.festival, s.turns.festival ? C.themes[f.key].verb + ', nhận ' + s.cfg.festivalWage + ' tem' : 'Hôm nay đã góp'],
      garden: [!!mine && C.ready(mine, s.cfg) > real() && !(dry && s.turns.garden), !mine ? 'Luống của bạn đang trống' : C.ready(mine, s.cfg) <= real() ? 'Cây của bạn đã chín' : dry && s.turns.garden ? 'Còn ' + dry + ' luống cần tưới' : 'Cây đang lớn'],
    }
  }
  return { occasion, ground, centre, glow, drawRoom, targets, tend, facts, quests, pages: { festival, garden } }
})()
