// The wishing spirit's well, smashing eggs and the town's shared works: drawing and pages. Rules are in wonder.js.
const wonderUI = (() => {
  const W = townWonder, R = townRules
  const art = scenery('assets/retro/wonder.png'), back = scenery('assets/retro/wonder-back.png')
  const still = () => !!motionPreference?.matches
  const clamp01 = (n) => Math.max(0, Math.min(1, n))
  const crisp = (g, paint) => {
    const before = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    paint()
    g.imageSmoothingEnabled = before
  }
  const cell = (g, i, x, y, size) => art?.naturalWidth && crisp(g, () => g.drawImage(art, i * 32, 0, 32, 32, Math.round(x), Math.round(y), size, size))
  // The picture of an egg in the bag and the shops.
  const eggIcon = (g, k, x, y, size) => cell(g, R.eggs.indexOf(k) * 4, x, y, size)
  const cloverIcon = (g, k, x, y, size) => {
    const i = [...Object.keys(R.clovers), 'fishBone'].indexOf(k)
    if (art?.naturalWidth) crisp(g, () => g.drawImage(art, 384 + (i % 2) * 32, 32 + (i >> 1) * 32, 32, 32, Math.round(x), Math.round(y), size, size))
  }
  // On the square, feet at y.
  function wellSprite(g, x, y, time = 0) {
    if (!art?.naturalWidth) return
    const frame = still() ? 0 : Math.floor(time / 260) % 4
    crisp(g, () => g.drawImage(art, frame * 64, 32, 64, 72, Math.round(x - 32), Math.round(y - 69), 64, 72))
  }
  const spirit = (g, x, y, time) => art?.naturalWidth && g.drawImage(art, 256 + (still() ? 0 : Math.floor(time / 700) % 2) * 64, 32, 64, 80, Math.round(x), Math.round(y), 64, 80)
  // Words on a scene: bold with a dark edge, readable on any background.
  function ink(g, text, x, y, size, color = '#fff7dd') {
    g.font = '800 ' + size + 'px system-ui'
    g.textAlign = 'center'
    g.lineWidth = 3
    g.lineJoin = 'round'
    g.strokeStyle = '#33202e'
    g.strokeText(text, x, y)
    g.fillStyle = color
    g.fillText(text, x, y)
  }
  function rays(g, x, y, r, time, color) {
    g.save()
    g.translate(x, y)
    g.rotate(still() ? 0 : time / 2600)
    g.globalAlpha = 0.32
    g.fillStyle = color
    for (let i = 0; i < 10; i++) {
      g.rotate(Math.PI / 5)
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(r, -r * 0.16)
      g.lineTo(r, r * 0.16)
      g.fill()
    }
    g.restore()
  }
  const gradeWord = (o) => (R.goods[o.k][4] ? R.gradeName(o) : '')
  // What a thing becomes next, in words.
  const nextThing = (o) => { const [k, grade, star] = W.above(o); return { k, grade, star } }
  const nextWord = (o) => { const v = nextThing(o); return gradeWord(v) || R.goods[v.k][0] }
  const shine = (o) => (R.relics.includes(o.k) ? '#ffd23e' : R.goods[o.k][4] ? ['#fff7dd', '#9fe08a', '#7cc4ff', '#d49bff', '#ffb347', '#ff7a6b'][o.grade] : '#fff7dd')
  // A canvas that draws itself while it is on screen.
  function scene(p, ui, name, paint) {
    const canvas = ui.el(p, 'canvas', undefined, 'wonderScene')
    canvas.width = 640
    canvas.height = 320
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', name)
    const g = canvas.getContext('2d')
    const step = () => {
      if (!canvas.isConnected) return
      if (!document.hidden) {
        g.setTransform(2, 0, 0, 2, 0, 0)
        g.imageSmoothingEnabled = false
        if (back?.naturalWidth) g.drawImage(back, 0, 0, 320, 160)
        paint(g, performance.now())
      }
      setTimeout(() => requestAnimationFrame(step), 40)
    }
    requestAnimationFrame(step)
    return canvas
  }
  function itemAt(g, o, x, y, size) {
    paintItem(g, o.k, x - size / 2, y - size / 2, size, o.grade, o.title)
    g.setTransform(2, 0, 0, 2, 0, 0)
    g.imageSmoothingEnabled = false
  }

  // --- The well ---
  let picked = [], shelf = -1, play = null, sending = false, clover = ''
  const FALL = 380, GLOW = 1500, RISE = 2100
  const chosen = () => (picked = picked.filter((id) => s.me.items.some((o) => o.id === id && W.accepts(o)))).map((id) => s.me.items.find((o) => o.id === id))
  // Places in the well: always three for an offering, for a fusion as many as the first thing needs.
  const places = (page, list) => (page === 'split' ? 1 : page === 'fuse' && list.length ? W.need(list[0], s.cfg) : W.NEED)
  function wellScene(g, now) {
    const X = 104, WATER = 118, t = play ? (still() ? 9999 : now - play.at) : -1, list = play ? play.given : chosen()
    // Two to five bubbles, the inner ones a little higher.
    const count = play ? list.length : places(wellPage.page, list), gap = Math.min(44, 176 / count), fall = (3 * FALL) / count
    const spotX = (i) => X + (i - (count - 1) / 2) * gap, spotY = (i) => (i && i < count - 1 ? 40 : 50)
    // Light on the grass around the well.
    g.fillStyle = '#8ffbee22'
    g.beginPath(); g.ellipse(X, 146, 62, 12, 0, 0, 7); g.fill()
    crisp(g, () => art?.naturalWidth && g.drawImage(art, (still() ? 0 : Math.floor(now / 260) % 4) * 64, 32, 64, 72, X - 32, 82, 64, 72))
    const lift = still() ? 0 : Math.round(Math.sin(now / 600) * 2)
    spirit(g, 196, 66 + lift, now)
    if (t < 0) {
      // The things going in are buttons over the picture, see stage().
      if (!list.length) speech(g, wellPage.page === 'split' ? ['Đồ quý dư ra à?', 'Ta tách cho con!'] : wellPage.page === 'fuse' ? ['Chọn một món,', 'ta nâng cho con!'] : ['Ném xuống ba món,', 'ta trao lại một món!'])
      return
    }
    list.forEach((o, i) => {
      const k = clamp01((t - i * fall) / fall)
      if (k >= 1) return
      const x0 = spotX(i), y0 = spotY(i)
      itemAt(g, o, x0 + (X - x0) * k, y0 + (WATER - y0) * k * k - Math.sin(k * Math.PI) * 16, 26 - 14 * k)
    })
    // Rings on the water after each splash, then the light rises.
    for (let i = 0; i < count; i++) {
      const k = (t - (i + 1) * fall) / 500
      if (k > 0 && k < 1) { g.globalAlpha = 1 - k; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X, WATER, 6 + 14 * k, 2 + 4 * k, 0, 0, 7); g.stroke(); g.globalAlpha = 1 }
    }
    const up = clamp01((t - 3 * FALL) / (GLOW - 3 * FALL))
    if (up > 0) {
      const fade = t > RISE ? clamp01(1 - (t - RISE) / 700) : 1
      g.globalAlpha = 0.55 * up * fade
      g.fillStyle = play.won === false ? '#6d7090' : '#b8fff4'
      g.beginPath(); g.moveTo(X - 16, WATER); g.lineTo(X + 16, WATER); g.lineTo(X + 34, WATER - 110 * up); g.lineTo(X - 34, WATER - 110 * up); g.fill()
      g.globalAlpha = 1
      if (!still()) for (let i = 0; i < 12; i++) { const k = ((t / 900 + i / 12) % 1); g.fillStyle = i % 2 ? '#ffe37a' : '#ffffff'; if (fade > 0.1) g.fillRect(Math.round(X + Math.sin(i * 2.4 + t / 400) * 24), Math.round(WATER - 100 * k), 2, 2) }
    }
    const k = clamp01((t - GLOW) / (RISE - GLOW))
    if (k > 0) {
      const o = play.o, y = WATER + (52 - WATER) * (1 - (1 - k) ** 3), size = 16 + 24 * k
      if (k === 1 && play.won !== false) rays(g, X, y, 54, now, shine(o))
      if (play.won === false) g.globalAlpha = 0.85
      itemAt(g, o, X, y, size)
      g.globalAlpha = 1
      if (k === 1) {
        ink(g, play.won === false ? 'Thất bại!' : R.goods[o.k][0], X, 14, 11, play.won === false ? '#ff9d8a' : undefined)
        if (gradeWord(o)) ink(g, gradeWord(o), X, 96, 11, shine(o))
        if (play.split) { itemAt(g, { k: 'fishBone', grade: 0 }, X + 52, y + 8, 30); ink(g, '+' + W.BONES, X + 52, y + 34, 11) }
        speech(g, play.split ? ['Ta tách xong rồi,', 'giữ hũ mà dùng nhé!'] : play.won === false ? ['Tiếc quá con ơi,', 'thử lại lần nữa nhé!'] : o.grade >= 3 || o.star ? ['Lành thay!', 'Của quý đấy con!'] : ['Của con đây,', 'giữ cho kỹ nhé!'])
      }
    }
  }
  function speech(g, lines) {
    g.font = '700 9px system-ui'
    const w = Math.max(...lines.map((v) => g.measureText(v).width)) + 14, h = lines.length * 12 + 8, x = Math.min(314 - w, 236 - w / 2), y = 24
    g.fillStyle = '#33202e'; g.fillRect(x - 1, y - 1, w + 2, h + 2)
    g.fillStyle = '#fff7dd'; g.fillRect(x, y, w, h); g.fillRect(232, y + h, 6, 3); g.fillRect(234, y + h + 3, 3, 2)
    g.fillStyle = '#573421'; g.textAlign = 'center'
    lines.forEach((v, i) => g.fillText(v, x + w / 2, y + 13 + i * 12))
  }
  // Things that are exactly the same share one tile.
  function heaps(list) {
    const map = new Map()
    for (const o of list) (map.get(W.kin(o)) || map.set(W.kin(o), []).get(W.kin(o))).push(o)
    return [...map.values()]
  }
  // The first thing with the least of its kind. Bones come right after plain things.
  function quick(main) {
    const mine = s.me.items.filter((o) => o.id !== main.id && W.accepts(o) && W.goes(main, o))
    if (!W.fusable(main) || !s.me.items.some((o) => o.id === main.id)) return []
    const worth = (o) => (o.grade || 0) * 10000 + (o.star || 0) * 1000 + (o.plus || 0) * 100 + (o.pet?.level || 0) + (o.pet?.name ? 50 : 0) + (o.lines ? 500 : 0) + (o.seal ? 50 : 0) + (W.bone(o) ? 0.5 : 0)
    return [main, ...mine.sort((a, b) => worth(a) - worth(b)).slice(0, W.need(main, s.cfg) - 1)].map((o) => o.id)
  }
  async function throwIn(ui, page, given, cost) {
    if (sending) return
    sending = true
    const reply = await api(page === 'fuse' ? 'wellFuse' : 'wellOffer', { ids: given.map((o) => o.id), price: cost, ...(page === 'fuse' && clover ? { clover } : {}) })
    sending = false
    if (!reply?.wonder) return
    play = { at: performance.now(), given: given.map((o) => ({ ...o })), o: { ...reply.wonder.o }, won: reply.wonder.won }
    // The first thing stays for the next try when the bag has enough to go along.
    picked = page === 'fuse' ? quick(reply.wonder.o) : []
    if (picked.length && picked.length < W.need(reply.wonder.o, s.cfg)) picked = []
    if (!ui.showing(page)) return
    ui.show(page)
    ui.note(reply.feedback)
  }
  // Which half of a fusion the bag shows: the first thing or what goes along.
  let side = 'main', scrolled = 0, sent
  const wordOf = (o) => R.goods[o.k][0] + (gradeWord(o) ? ' (' + gradeWord(o) + ')' : '')
  const again = (ui, page) => { play = null; ui.show(page) }
  // The picture with a button for every place in the well.
  function stage(desk, ui, page, list, need) {
    const fuse = page === 'fuse', box = ui.el(desk, 'div', undefined, 'wellStage')
    scene(box, ui, 'Ông Bụt bên Giếng Thần', wellScene).onclick = () => { if (play) again(ui, page) }
    if (play) {
      // The gift stays for a while, then the places come back by themselves.
      const shown = play
      setTimeout(() => { if (play === shown && box.isConnected && ui.showing(page)) again(ui, page) }, still() ? 2500 : 4600)
      return
    }
    const gap = Math.min(44, 176 / need)
    for (let i = 0; i < need; i++) {
      const o = list[i], first = fuse && !i
      const slot = ui.button(box, '', () => {
        if (first) side = 'main'
        else if (fuse) side = 'rest'
        if (o && !first) picked = picked.filter((id) => id !== o.id)
        scrolled = 0
        again(ui, page)
      }, 'wonderSlot' + (first ? ' main' : '') + (o ? '' : ' empty') + (fuse && list.length && first === (side === 'main') ? ' on' : ''))
      slot.style.left = ((104 + (i - (need - 1) / 2) * gap) / 320) * 100 + '%'
      slot.style.top = ((i && i < need - 1 ? 40 : 50) / 160) * 100 + '%'
      if (o) {
        slot.append(itemIcon(o.k, 34, o.grade, o.title))
        if (o.star) ui.el(slot, 'small', '★'.repeat(o.star))
        if (!first) ui.el(slot, 'i', '×')
        slot.style.setProperty('--quality', R.colors[o.grade] || '#bc9366')
        slot.title = (first ? 'Đổi món chính · ' : 'Lấy lại · ') + wordOf(o)
      } else {
        ui.el(slot, 'span', first ? 'Chính' : '+')
        slot.title = 'Ô trống'
      }
      slot.setAttribute('aria-label', slot.title)
    }
  }
  function help(box, ui, page, lines) {
    const more = ui.el(box, 'details', undefined, 'wellHelp')
    more.open = !!help.open
    more.ontoggle = () => (help.open = more.open)
    ui.el(more, 'summary', 'Cách tính')
    const list = ui.el(more, 'ul')
    for (const v of lines) ui.el(list, 'li', v)
  }
  // The bag on the right: parts on top, then small tiles that scroll by themselves.
  function bagShelf(desk, ui, page, groups, empty, tile, tabs) {
    const box = ui.el(desk, 'section', undefined, 'wellPick')
    if (tabs) tabs(ui.row(box))
    const part = (o) => R.goods[o.k][3] || 0, parts = [...new Set(groups.map((v) => part(v[0])))].sort()
    if (groups.length < 10 || !parts.includes(shelf)) shelf = -1
    // Filters earn their line once the tiles need scrolling.
    if (parts.length > 1 && groups.length > 9) {
      const bar = ui.row(box)
      for (const i of [-1, ...parts]) ui.button(bar, i < 0 ? 'Tất cả' : R.bags[i], () => { shelf = i; scrolled = 0; ui.show(page) }, i === shelf ? 'kpMain' : '').setAttribute('aria-pressed', String(i === shelf))
    }
    const grid = ui.el(box, 'div', undefined, 'kpItems')
    for (const heap of groups.filter((v) => shelf < 0 || part(v[0]) === shelf)) {
      const o = heap[0], b = ui.button(grid, '', () => {}), used = heap.filter((v) => picked.includes(v.id)).length
      ui.itemTile(b, o)
      ui.countBadge(b, heap.length)
      b.setAttribute('aria-pressed', String(used > 0))
      tile(b, heap, used)
    }
    if (!groups.length) ui.line(grid, empty)
    grid.onscroll = () => (scrolled = grid.scrollTop)
    requestAnimationFrame(() => (grid.scrollTop = scrolled))
  }
  const byWorth = (a, b) => W.rank(b[0]) - W.rank(a[0]) || (b[0].star || 0) - (a[0].star || 0) || R.goods[a[0].k][0].localeCompare(R.goods[b[0].k][0], 'vi')
  function enter(page) {
    if (wellPage.page !== page) { picked = []; play = null; shelf = -1; side = 'main'; scrolled = 0; sent = undefined }
    wellPage.page = page
  }
  function cloverRow(box, ui, page) {
    const u = s.me, leaves = ui.el(box, 'div', undefined, 'cloverRow')
    for (const [k, gain] of Object.entries(R.clovers)) {
      const n = u.items.filter((o) => o.k === k).length, price = R.discounted(R.goods[k][2], u.perks, 'bargain', s.cfg)
      const buy = async (count) => {
        if (sending) return
        sending = true
        const reply = await api('buy', { key: k, price, count })
        sending = false
        if (!reply) return
        clover = k
        if (ui.showing(page)) ui.show(page)
      }
      const leaf = ui.button(leaves, '', () => {
        if (!n) return ui.buyCount({ k, grade: 0 }, price, buy)
        clover = clover === k ? '' : k
        again(ui, page)
      }, clover === k ? 'on' : '')
      leaf.append(itemIcon(k, 26))
      ui.el(leaf, 'span', '+' + gain + '%', 'gain')
      ui.el(leaf, 'small', n ? 'Có ' + n : 'Mua ' + price)
      leaf.title = R.goods[k][0] + (n ? '' : ' · mua ' + ui.exactTem(price))
      leaf.setAttribute('aria-label', leaf.title + ' · thêm ' + gain + '%')
      leaf.setAttribute('aria-pressed', String(clover === k))
      leaf.disabled = !n && u.coins < price
    }
  }
  function wellPage(p, ui, page) {
    const fuse = page === 'fuse'
    enter(page)
    const u = s.me, list = chosen(), need = places(page, list), full = list.length === need, lead = fuse && list[0]
    if (fuse && clover && !u.items.some((o) => o.k === clover)) clover = ''
    if (!lead) side = 'main'
    const desk = ui.el(p, 'div', undefined, 'wellDesk')
    stage(desk, ui, page, list, need)
    const box = ui.el(desk, 'section', undefined, 'wellDeal')
    const next = lead && W.above(lead) && nextThing(lead)
    if (next) {
      const odds = W.fuseOdds(lead, u.stats[0], clover, s.cfg, townLandmark.bonus(s.landmarks, 'fuse')), line = ui.el(box, 'div', undefined, 'wellResult')
      line.append(itemIcon(next.k, 38, next.grade))
      const words = ui.el(line, 'div')
      ui.el(words, 'strong', R.goods[next.k][0] + (gradeWord(next) ? ' · ' + gradeWord(next) : ''))
      ui.el(words, 'span', 'Thành công ' + odds.total + '%', 'wellChance')
      ui.el(box, 'small', 'Gốc ' + odds.base + '% · May mắn +' + odds.lucky + '%' + (odds.leaf ? ' · ' + R.goods[clover][0] + ' +' + odds.leaf + '%' : '') + ' · Cao nhất ' + s.cfg.fuseMax + '%')
      cloverRow(box, ui, page)
    }
    if (!fuse && full) {
      const odds = ui.el(box, 'div', undefined, 'wonderOdds')
      W.offerOdds(list).forEach((n, i) => {
        if (!n) return
        const cell = ui.el(odds, 'span')
        cell.style.setProperty('--quality', R.colors[i])
        ui.el(cell, 'b', (n / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%')
        ui.el(cell, 'small', R.grades[i])
      })
      const top = list.reduce((a, o) => (W.rank(o) > W.rank(a) ? o : a))
      if (W.rank(top) > Math.floor(W.mean(list))) ui.el(box, 'small', '⚠ ' + wordOf(top) + ' cao hơn mức trung bình, bạn có thể nhận lại món thấp hơn.', 'wellWarn')
    }
    if (!full) ui.el(box, 'small', !fuse ? 'Chọn thêm ' + (need - list.length) + ' món trong túi.' : lead ? 'Cần thêm ' + (need - list.length) + ' món cùng loại' + (W.goes(lead, { k: 'fishBone' }) ? ' hoặc hũ xương cá.' : '.') : 'Chọn món muốn nâng trong túi. Món kèm được chọn sẵn, bấm vào từng ô trên giếng để đổi.')
    else {
      const cost = fuse ? W.fuseFee(lead, s.cfg, townLandmark.bonus(s.landmarks, 'shrine')) : W.offerFee(list, s.cfg, townLandmark.bonus(s.landmarks, 'shrine'))
      const throwNow = () => throwIn(ui, page, list, cost)
      const dear = list.slice(fuse ? 1 : 0).filter((o) => (fuse ? o.star || (W.graded(o.k) && !W.relic(o) && o.grade) : W.rank(o) >= 3 || o.star) || o.lines || o.seal || o.pet?.name || o.pet?.level > 1)
      const go = ui.buyButton(ui.el(box, 'div', undefined, 'wellGo'), cost, () => (dear.length
        ? ui.askGame(fuse ? 'Dung hợp' : 'Hiến tế', 'Bạn sẽ mất hẳn ' + dear.map((o) => (o.pet?.name || R.goods[o.k][0]) + (gradeWord(o) ? ' (' + gradeWord(o) + ')' : '')).join(', ') + '. Vẫn ném xuống giếng?', throwNow)
        : throwNow()), 'kpMain', 'Ném xuống giếng')
      go.disabled = u.coins < cost
      if (go.disabled) ui.el(box, 'small', 'Bạn còn thiếu ' + ui.exactTem(cost - u.coins) + '.')
    }
    help(box, ui, page, fuse
      ? ['Thành công: món chính thêm 1 sao, đủ 3 sao thì lên phẩm kế tiếp. Thất bại: món chính vẫn còn, món kèm và phí thì mất.',
        'Món kèm phải cùng loại và không cao hơn món chính. Hũ xương cá thay được cho đồ mặc, xe và thú cưng.',
        'Đồ mặc cần ' + s.cfg.fuseWear + ' món, thú cưng và xe ' + s.cfg.fusePets + ' món, các thứ khác ' + W.NEED + ' món.',
        'Mỗi sao thêm 1 chỉ số và giữ mãi khi lên phẩm, vật phẩm siêu hiếm thêm 3. Hộp, trứng, chìa khoá và hoa lên thẳng loại kế tiếp.',
        'Thú cưng chính giữ nguyên tên, cấp, thành tích và buff.',
        'Đồ đang mặc, kỷ vật, huy chương và nhẫn cưới không ném xuống được.']
      : ['Ném 3 món bất kỳ, nhận lại 1 món ngẫu nhiên. Phẩm theo trung bình của 3 món.',
        'Hũ xương cá tính như món phẩm Thường.',
        'Ba bé thú thì nhận lại một bé thú.',
        'Khi ra Thần thoại, có ' + s.cfg.offerRelic + '% là vật phẩm siêu hiếm.',
        'Đồ đang mặc, kỷ vật, huy chương và nhẫn cưới không ném xuống được.'])
    const pickMain = side === 'main'
    // How many things the bag has for a fusion led by this one, itself included.
    const ready = (main) => 1 + u.items.filter((o) => o.id !== main.id && W.accepts(o) && W.goes(main, o)).length
    if (fuse && pickMain) {
      const groups = heaps(u.items.filter(W.fusable)).filter((v) => ready(v[0]) >= W.need(v[0], s.cfg)).sort(byWorth)
      return bagShelf(desk, ui, page, groups, 'Bạn chưa có đủ món cùng loại hoặc hũ xương cá. Đồ đang mặc phải tháo ra trước.', (b, heap) => {
        b.setAttribute('aria-pressed', String(heap.some((o) => o.id === picked[0])))
        ui.el(b, 'small', '→ ' + nextWord(heap[0]))
        ui.el(b, 'small', W.fuseOdds(heap[0], u.stats[0], '', s.cfg, townLandmark.bonus(s.landmarks, 'fuse')).total + '%')
        b.onclick = () => {
          // The best of the heap goes first, the least of its kind goes along.
          picked = quick([...heap].sort((x, y) => (y.pet?.level || 0) - (x.pet?.level || 0) || (y.plus || 0) - (x.plus || 0))[0])
          side = 'rest'
          shelf = -1
          scrolled = 0
          again(ui, page)
        }
      }, lead && sides(ui, page, list, need))
    }
    const groups = heaps(u.items.filter((o) => W.accepts(o) && (!fuse || (o.id !== lead.id && (W.same(o) === W.same(lead) || W.goes(lead, o)))))).sort(byWorth)
    bagShelf(desk, ui, page, groups, 'Túi chưa có món nào để ném xuống giếng.', (b, heap, used) => {
      const o = heap[0], over = fuse && W.higher(lead, o)
      if (over) { b.classList.add('over'); ui.el(b, 'small', '⚠ Cao hơn món chính', 'wellWarn') }
      if (used) ui.el(b, 'small', '✓ Đã chọn ' + used, 'taken')
      const least = heap.filter((v) => !picked.includes(v.id)).sort((x, y) => (x.pet?.level || 0) - (y.pet?.level || 0) || !!x.pet?.name - !!y.pet?.name)[0]
      const add = () => {
        // A full well swaps its last thing.
        picked = [...(full ? picked.slice(0, -1) : picked), least.id]
        again(ui, page)
      }
      b.onclick = () => {
        if (over) {
          if (!W.fusable(o)) return ui.note(wordOf(o) + ' cao hơn món chính nên không làm nguyên liệu được.')
          return ui.askGame('Đổi món chính', wordOf(o) + ' cao hơn món chính ' + wordOf(lead) + ' nên không làm nguyên liệu được. Đổi nó thành món chính?', () => { picked = quick(o); again(ui, page) })
        }
        // Everything of this heap is in the well already: take one back.
        if (!least) { const last = heap.filter((v) => picked.includes(v.id)).pop(); picked = picked.filter((id) => id !== last.id); return again(ui, page) }
        // An offering follows the mean, so a good thing among plain ones is mostly lost.
        const rest = full ? list.slice(0, -1) : list
        if (!fuse && !W.bone(o) && (rest.length ? rest.some((v) => W.rank(o) > W.rank(v)) : W.rank(o) >= 3))
          return ui.askGame('Vẫn thêm', wordOf(o) + (rest.length ? ' cao hơn món đang có trong giếng' : ' là đồ quý') + '. Quà tính theo trung bình 3 món nên bạn có thể nhận lại món thấp hơn. Vẫn thêm vào?', add)
        add()
      }
    }, fuse && sides(ui, page, list, need))
  }
  const sides = (ui, page, list, need) => (bar) => {
    for (const [key, label] of [['main', 'Món chính'], ['rest', 'Món kèm · ' + (list.length - 1) + '/' + (need - 1)]])
      ui.button(bar, label, () => { side = key; shelf = -1; scrolled = 0; again(ui, page) }, side === key ? 'kpMain' : '').setAttribute('aria-pressed', String(side === key))
  }

  // --- Taking things apart ---
  async function split(ui, o) {
    if (sending) return
    sending = true
    const before = { ...o }, reply = await api('wellSplit', { id: o.id, grade: o.grade })
    sending = false
    if (!reply?.wonder) return
    play = { at: performance.now(), given: [before], o: { ...reply.wonder.o }, won: true, split: true }
    // It stays in place for another round while there is a grade left.
    if (!W.below(reply.wonder.o)) picked = []
    if (!ui.showing('split')) return
    ui.show('split')
    ui.note(reply.feedback)
  }
  function splitPage(p, ui, id) {
    enter('split')
    const u = s.me
    // The thing the bag sent here is already in the well.
    if (id && sent !== id) { sent = id; if (u.items.some((o) => o.id === id && W.below(o))) picked = [id] }
    const list = chosen().filter((o) => W.below(o)).slice(0, 1), o = list[0]
    picked = list.map((v) => v.id)
    const desk = ui.el(p, 'div', undefined, 'wellDesk')
    stage(desk, ui, 'split', list, 1)
    const box = ui.el(desk, 'section', undefined, 'wellDeal')
    if (o) {
      const after = W.below(o), line = ui.el(box, 'div', undefined, 'wellResult')
      line.append(itemIcon(o.k, 38, after.grade))
      const words = ui.el(line, 'div')
      ui.el(words, 'strong', R.goods[o.k][0])
      ui.el(words, 'span', gradeWord(o) + ' → ' + gradeWord(after))
      const gain = ui.el(box, 'div', undefined, 'wellResult')
      gain.append(itemIcon('fishBone', 38))
      ui.el(gain, 'strong', '+' + W.BONES + ' hũ xương cá')
      if (o.plus) ui.el(box, 'small', 'Chỉ số cộng thêm từ sao cũng giảm theo.')
      ui.button(ui.el(box, 'div', undefined, 'wellGo'), 'Phân rã', () => ui.askGame('Phân rã', wordOf(o) + ' sẽ hạ xuống ' + gradeWord(after) + ', bạn nhận ' + W.BONES + ' hũ xương cá. Vẫn phân rã?', () => split(ui, o)), 'kpMain')
    } else ui.el(box, 'small', 'Chọn món dư trong túi để tách. Không mất phí.')
    ui.el(box, 'small', 'Bạn đang có ' + u.items.filter(W.bone).length + ' hũ xương cá.')
    help(box, ui, 'split', ['Món đồ hạ một phẩm, giữ số sao, và cho ' + W.BONES + ' hũ xương cá.',
      'Hũ xương cá thay một món kèm khi dung hợp đồ mặc, xe, thú cưng, hoặc ném vào khi hiến tế.',
      'Không phân rã được: phẩm Thường, thú cưng, vật phẩm siêu hiếm, kỷ vật, đồ đang mặc và đồ hỏng.'])
    const groups = heaps(u.items.filter((v) => W.below(v))).sort((a, b) => W.step(b[0]) - W.step(a[0]) || byWorth(a, b))
    bagShelf(desk, ui, 'split', groups, 'Bạn chưa có món nào phân rã được. Cần đồ mặc hoặc xe từ phẩm Tốt trở lên.', (b, heap) => {
      ui.el(b, 'small', '→ ' + gradeWord(W.below(heap[0])))
      b.onclick = () => {
        // The one with the least on it goes first.
        picked = [[...heap].sort((x, y) => (x.plus || 0) - (y.plus || 0) || !!x.lines - !!y.lines)[0].id]
        again(ui, 'split')
      }
    })
  }

  // --- Smashing eggs ---
  let egg = null, hatch = null, swing = 0
  function eggScene(g, now) {
    const X = 160, Y = 104
    g.fillStyle = '#1d3a3a66'; g.beginPath(); g.ellipse(X, 141, 40, 7, 0, 0, 7); g.fill()
    if (!egg && !hatch) return ink(g, 'Chọn một quả trứng để đập', X, 80, 13)
    const hits = hatch ? 3 : egg.hits, since = now - swing, shake = !still() && since < 260 ? Math.round(Math.sin(since / 18) * 3) : 0
    const i = R.eggs.indexOf(hatch ? hatch.egg : egg.k), t = hatch ? (still() ? 9999 : now - hatch.at) : 0
    if (hatch && t > 350) rays(g, X, 78, 78, now, shine(hatch.o))
    cell(g, i * 4 + hits, X - 40 + shake, Y - 40, 80)
    if (hatch) {
      const k = clamp01((t - 250) / 550), y = 112 - 34 * (1 - (1 - k) ** 2) - (still() || k < 1 ? 0 : Math.abs(Math.sin(now / 260)) * 6)
      if (k > 0) itemAt(g, hatch.o, X, y, 16 + 40 * k)
      if (!still()) for (let j = 0; j < 14; j++) { const q = clamp01(t / 900); if (q < 1) { g.fillStyle = j % 2 ? '#ffffff' : '#ffe37a'; g.fillRect(Math.round(X + Math.cos(j * 0.9) * 80 * q), Math.round(Y - Math.abs(Math.sin(j * 1.7)) * 90 * q + 70 * q * q), 3, 3) } }
      if (k === 1) { ink(g, R.goods[hatch.o.k][0], X, 22, 14); ink(g, 'T' + R.tierOf(hatch.o.k) + ' · ' + R.grades[hatch.o.grade], X, 36, 11, shine(hatch.o)) }
      return
    }
    // The hammer waits on the right and comes down on every hit.
    const down = !still() && since < 200 ? Math.sin((since / 200) * Math.PI) : 0
    g.save(); g.translate(X + 62, Y + 6); g.rotate(-1.25 * down); cell(g, 12, -30, -52, 56); g.restore()
    if (since < 220) { cell(g, 13, X + 2, Y - 50, 30) }
    ink(g, ['Chạm để đập!', 'Nứt rồi, đập nữa!', 'Sắp nở, cú cuối!'][hits], X, 26, 13, '#ffe37a')
  }
  async function hit(ui) {
    if (sending) return
    if (hatch) { if (performance.now() - hatch.at > 1200) { const same = s.me.items.find((o) => o.k === hatch.egg); hatch = null; egg = same ? { k: same.k, hits: 0 } : null; ui.show('eggs') } return }
    if (!egg || performance.now() - swing < 260) return
    const mine = s.me.items.find((o) => o.k === egg.k && !o.broken)
    if (!mine) { egg = null; return ui.show('eggs') }
    if (egg.hits === 0 && s.me.usage[3] >= s.me.bagLimits[3]) return ui.note('Ngăn thú cưng đã đầy. Nới ngăn hoặc gửi bớt một bé rồi đập tiếp nhé.')
    swing = performance.now()
    if (egg.hits < 2) return egg.hits++
    sending = true
    const reply = await api('eggSmash', { id: mine.id })
    sending = false
    if (!reply?.wonder) return
    hatch = { at: performance.now(), o: reply.wonder.o, egg: reply.wonder.egg }
    egg = null
    if (!ui.showing('eggs')) return
    ui.show('eggs')
    ui.note(reply.feedback)
  }
  const percent = (list, names) => list.map((n, i) => n && names[i] + ' ' + n + '%').filter(Boolean).join(' · ')
  function eggPage(p, ui) {
    const u = s.me, have = (k) => u.items.filter((o) => o.k === k && !o.broken).length
    if (egg && !have(egg.k)) egg = null
    if (!egg && !hatch) { const k = [...R.eggs].reverse().find(have); if (k) egg = { k, hits: 0 } }
    const canvas = scene(p, ui, 'Bàn đập trứng', eggScene)
    canvas.classList.add('tap')
    canvas.onclick = () => hit(ui)
    const bar = ui.row(p)
    const more = hatch && have(hatch.egg)
    const go = ui.button(bar, hatch ? (more ? 'Đập quả nữa' : 'Cất búa') : 'Đập trứng', () => hit(ui), 'kpMain')
    go.disabled = !egg && !hatch
    if (hatch) ui.button(bar, 'Dẫn bé theo', () => { const id = hatch.o.id; hatch = null; ui.send('equip', { id }, 'petCare', null) })
    ui.bagRoom(p, 3)
    const grid = ui.el(p, 'div', undefined, 'itemGrid eggGrid')
    for (const k of R.eggs) {
      const tile = ui.itemTile(ui.el(grid, 'article'), { k, grade: 0 }), n = have(k), odds = W.eggs[k]
      ui.el(tile, 'small', percent(odds.tiers, ['T1', 'T2', 'T3', 'T4']))
      ui.el(tile, 'small', percent(odds.grades, R.grades))
      ui.buyMany(tile, k, R.discounted(R.goods[k][2], u.perks, 'bargain', s.cfg))
      const put = ui.button(tile, n ? 'Đặt lên bàn · Có ' + n : 'Chưa có quả nào', () => { hatch = null; egg = { k, hits: 0 }; ui.show('eggs') }, egg?.k === k ? 'kpMain' : '')
      put.disabled = !n
    }
    const days = townEvents.petDays(gameNow(), s.show)
    ui.line(p, days.length && s.cfg.festivePark
      ? 'Đang có ' + days.map((d) => R.festiveNames[d]).join(', ') + ': ' + s.cfg.festivePark + '% trứng nở ra thú sự kiện cùng tier, nếu có.'
      : 'Trứng nở ra thú hoang. Dịp lễ, trứng còn nở ra thú sự kiện. Ba quả cùng loại dung hợp được ở Giếng Thần.')
  }

  const pages = { fuse: (p, ui) => wellPage(p, ui, 'fuse'), offer: (p, ui) => wellPage(p, ui, 'offer'), split: splitPage, eggs: eggPage }
  // The egg somebody chose elsewhere is the one on the table.
  const lay = (k) => { hatch = null; egg = { k, hits: 0 } }
  return { pages, lay, wellSprite, eggIcon, cloverIcon, art, gradeWord, nextWord }
})()
