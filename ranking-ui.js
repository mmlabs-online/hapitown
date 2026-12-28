// The podium on the square: this week's lists, past winners and the resident's own certificates.
const rankingPages = (() => {
  const R = townRanking
  const art = Object.fromEntries(['back', 'diploma', 'icons', 'stand'].map((k) => [k, scenery('assets/retro/awards-' + k + '.png')]))
  let race = 'house'
  function draw(node, sheet, paint) {
    const go = () => {
      const g = node.getContext('2d')
      g.imageSmoothingEnabled = false
      paint(g)
    }
    if (sheet?.naturalWidth) go()
    else sheet?.addEventListener?.('load', go, { once: true })
  }
  function tile(sheet, i, size = 32) {
    const node = document.createElement('canvas')
    node.width = node.height = 32
    node.style.width = node.style.height = size + 'px'
    node.className = 'raceIcon'
    node.setAttribute('aria-hidden', 'true')
    draw(node, art[sheet], (g) => g.drawImage(art[sheet], i * 32, 0, 32, 32, 0, 0, 32, 32))
    return node
  }
  const icon = (key, size) => tile('icons', R.keys.indexOf(key), size)
  // The vase is the last picture of the flowers.
  function vase(size) {
    const node = document.createElement('canvas')
    node.width = node.height = 32
    node.style.width = node.style.height = size + 'px'
    node.className = 'raceIcon'
    draw(node, flowerSheet, (g) => g.drawImage(flowerSheet, 224, 0, 32, 32, 0, 0, 32, 32))
    return node
  }
  const day = (d) => d.slice(5).split('-').reverse().join('/')
  const count = (key, n) => (n == null ? '' : n.toLocaleString('vi-VN') + ' ' + R.races[key][3])
  const person = (id) => s.roster.find((v) => v.id === id)
  const homeOf = (id) => s.lots.find((l) => l.kind !== 'hotel' && l.owner === id)

  function podium(p, ui, top) {
    const canvas = ui.el(p, 'canvas', undefined, 'fairScreen')
    canvas.width = 480
    canvas.height = 200
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', top.length ? top.map((x, i) => 'Hạng ' + R.places[i] + ': ' + x.name).join(', ') : 'Bục trao giải còn trống')
    const paint = () => {
      const g = canvas.getContext('2d')
      g.imageSmoothingEnabled = false
      g.fillStyle = '#7c2f3a'
      g.fillRect(0, 0, 480, 200)
      if (art.back?.naturalWidth) g.drawImage(art.back, 0, 0)
      const spots = [[240, 128], [150, 144], [330, 152]]
      top.slice(0, 3).forEach((x, i) => {
        const v = person(x.id), [cx, y] = spots[i]
        if (v) figure(g, { ...v, facing: 0, stride: 0 }, cx, y, 64)
        g.font = '800 13px system-ui'
        g.textAlign = 'center'
        g.lineJoin = 'round'
        g.lineWidth = 4
        g.strokeStyle = '#2b1d2e'
        g.fillStyle = ['#ffe36b', '#eef4ff', '#ffc08a'][i]
        g.strokeText(x.name, cx, y - 68, 120)
        g.fillText(x.name, cx, y - 68, 120)
      })
    }
    paint()
    if (!art.back?.naturalWidth) art.back?.addEventListener?.('load', paint, { once: true })
  }
  function ranking(p, ui) {
    const live = s.race
    const pick = ui.el(p, 'div', undefined, 'raceTabs')
    for (const key of R.keys) {
      const b = ui.button(pick, '', () => { race = key; ui.show('ranking') }, key === race ? 'on' : '')
      b.append(icon(key, 32))
      ui.el(b, 'span', R.titles[key])
      b.setAttribute('aria-pressed', key === race)
    }
    const [title, what, how, , go] = R.races[race]
    const top = live.live[race].map((x) => ({ ...x, name: ui.name(x.id) }))
    podium(p, ui, top)
    const a = ui.card(p, title + ' · tuần ' + day(live.from) + ' đến ' + day(live.to), what + '. ' + how)
    const list = ui.el(a, 'ol', undefined, 'raceList')
    top.forEach((x, i) => {
      const li = ui.el(list, 'li', undefined, x.id === s.me.id ? 'mine' : '')
      ui.el(li, 'b', i + 1)
      ui.button(li, x.name, () => ui.show('person', x.id), 'personLink')
      ui.el(li, 'span', count(race, x.n))
      const home = race === 'house' && x.id !== s.me.id && homeOf(x.id)
      if (home) ui.button(li, 'Ghé xem', () => ui.show('decor', { lot: home.id }))
    })
    if (!top.length) ui.line(a, 'Tuần này chưa có ai. Bạn mở hàng nhé!')
    const mine = live.mine[race]
    ui.line(a, mine ? 'Bạn đang hạng ' + mine.at + (mine.n == null ? '' : ' với ' + count(race, mine.n)) + '.' : 'Bạn chưa có điểm ở hạng mục này.')
    if (race === 'flower') {
      const { dress, pet } = townRules.beauty(s.me.items)
      ui.line(a, 'Điểm của bạn: trang phục ' + dress + ' + thú cưng ' + pet + '. Chốt theo đồ đang mặc lúc trao giải.')
    }
    const c = s.cfg
    ui.line(a, 'Trao giải sau ' + live.days + ' ngày. Nhất ' + ui.exactTem(c.race1) + ', Nhì ' + ui.exactTem(c.race2) + ', Ba ' + ui.exactTem(c.race3) + ', kèm danh hiệu, bằng khen và cúp.')
    const words = { rich: 'Xem nhà đất', flower: 'Ghé tiệm may', house: 'Trang trí nhà', luck: 'Mua vé số', brain: 'Giải đố', reform: 'Xem biên bản', helper: 'Nhận việc chung', gamer: 'Vào chơi', host: 'Mở cửa nhà' }[race]
    if (go === 'decor') ui.button(ui.row(a), words, () => ui.show('decor', {}))
    else if (go === 'lottery') ui.button(ui.row(a), words, () => ui.visitNPC('lottery'))
    else ui.errand(ui.row(a), go, null, words)
  }
  let past = null
  function honours(p, ui) {
    const newest = s.race.last?.from
    if (!newest) return ui.line(p, 'Chưa có tuần nào được trao giải. Giải đầu tiên trao vào thứ Hai tới.')
    if (past?.newest !== newest) {
      past = { newest, weeks: [s.race.last] }
      api('podiums').then((v) => {
        if (!v?.podiums) return
        past.weeks = v.podiums
        if (p.isConnected) ui.show('honours')
      })
    }
    past.weeks.forEach((week, at) => {
      const box = ui.el(p, 'details', undefined, 'kpCard')
      box.open = !at
      ui.el(box, 'summary', 'Tuần ' + day(week.from) + ' đến ' + day(week.to))
      const grid = ui.el(box, 'div', undefined, 'raceWeek')
      for (const key of R.keys) {
        if (!week.won[key]) continue
        const cell = ui.el(grid, 'div')
        cell.append(icon(key, 32))
        ui.el(cell, 'strong', R.titles[key])
        week.won[key].forEach((x, i) => ui.el(cell, 'span', R.places[i] + ': ' + x.name + (x.n == null ? '' : ' · ' + count(key, x.n))))
      }
    })
  }
  let shown = 0
  function diplomas(p, ui) {
    const list = s.me.honours || []
    if (!list.length) return ui.line(p, 'Bạn chưa có bằng khen. Vào nhóm ba người đầu ở một hạng mục bất kỳ khi hết tuần là có!')
    const h = list.find((x) => x.id === shown) || list[0]
    const canvas = ui.el(p, 'canvas', undefined, 'fairScreen diploma')
    canvas.width = 360
    canvas.height = 240
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', 'Bằng khen hạng ' + R.places[h.place] + ' ' + R.titles[h.key] + ' của ' + s.me.name)
    draw(canvas, art.diploma, (g) => {
      g.drawImage(art.diploma, 0, h.place * 240, 360, 240, 0, 0, 360, 240)
      g.textAlign = 'center'
      const text = (words, y, font, color) => { g.font = font; g.fillStyle = color; g.fillText(words, 180, y, 270) }
      text('BẰNG KHEN', 82, '800 19px Georgia, serif', '#a3241c')
      text('Khu phố tặng ' + s.me.name, 104, '700 14px Georgia, serif', '#4a2a18')
      text('Giải ' + R.places[h.place] + ' “' + R.titles[h.key] + '”', 128, '800 17px Georgia, serif', '#7a3a12')
      text((h.n == null ? 'Giàu nhất nhì xóm' : count(h.key, h.n)) + ' · tuần ' + day(h.from) + ' đến ' + day(h.to), 149, '600 12px Georgia, serif', '#6b4a32')
    })
    const r = ui.row(p)
    ui.button(r, h.wall ? 'Đang treo trong nhà' : 'Treo trong nhà', () => ui.show('decor', {}), 'kpMain')
    if (s.me.title !== R.titles[h.key]) ui.button(r, 'Đeo danh hiệu ' + R.titles[h.key], () => ui.send('title', { title: R.titles[h.key] }))
    const grid = ui.el(p, 'div', undefined, 'decorTiles')
    for (const x of list) {
      const b = ui.button(grid, '', () => { shown = x.id; ui.show('diplomas') }, x === h ? 'on' : '')
      b.append(icon(x.key, 32))
      ui.el(b, 'span', R.titles[x.key])
      ui.el(b, 'small', 'Giải ' + R.places[x.place] + ' · ' + day(x.from))
    }
  }
  // The stand on the square, with the leader of the best-looking home on its sign.
  function stand(g, x, feet, now) {
    if (art.stand?.naturalWidth) g.drawImage(art.stand, now % 1600 < 800 ? 0 : 96, 0, 96, 128, x - 48, feet - 122, 96, 128)
  }
  return { pages: { ranking, honours, diplomas }, vase, icon, stand }
})()
