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
    const i = Object.keys(R.clovers).indexOf(k)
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
  function wellScene(g, now) {
    const X = 104, WATER = 118, t = play ? (still() ? 9999 : now - play.at) : -1, list = play ? play.given : chosen()
    // Light on the grass around the well.
    g.fillStyle = '#8ffbee22'
    g.beginPath(); g.ellipse(X, 146, 62, 12, 0, 0, 7); g.fill()
    crisp(g, () => art?.naturalWidth && g.drawImage(art, (still() ? 0 : Math.floor(now / 260) % 4) * 64, 32, 64, 72, X - 32, 82, 64, 72))
    const lift = still() ? 0 : Math.round(Math.sin(now / 600) * 2)
    spirit(g, 196, 66 + lift, now)
    if (t < 0) {
      // What is going in, on three bubbles over the roof.
      for (let i = 0; i < 3; i++) {
        const x = X - 44 + i * 44, y = 50 + (i === 1 ? -10 : 0) + (still() ? 0 : Math.round(Math.sin(now / 500 + i * 2) * 2))
        g.fillStyle = '#17244f99'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill()
        g.lineWidth = 2; g.strokeStyle = list[i] ? '#ffe37a' : '#a9d9f5'; g.stroke()
        if (list[i]) itemAt(g, list[i], x, y, 26)
        else ink(g, '?', x, y + 6, 17, '#a9d9f5')
      }
      if (!list.length) speech(g, ['Ném xuống ba món,', 'ta trao lại một món!'])
      return
    }
    list.forEach((o, i) => {
      const k = clamp01((t - i * FALL) / FALL)
      if (k >= 1) return
      const x0 = X - 44 + i * 44, y0 = 50 + (i === 1 ? -10 : 0)
      itemAt(g, o, x0 + (X - x0) * k, y0 + (WATER - y0) * k * k - Math.sin(k * Math.PI) * 16, 26 - 14 * k)
    })
    // Rings on the water after each splash, then the light rises.
    for (let i = 0; i < 3; i++) {
      const k = (t - (i + 1) * FALL) / 500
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
        speech(g, play.won === false ? ['Tiếc quá con ơi,', 'thử lại lần nữa nhé!'] : o.grade >= 3 || o.star ? ['Lành thay!', 'Của quý đấy con!'] : ['Của con đây,', 'giữ cho kỹ nhé!'])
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
  // The first thing with the two least of its kind and grade, or nothing when there are not enough.
  function quick(main) {
    const mine = s.me.items.filter((o) => o.id !== main.id && W.accepts(o) && W.same(o) === W.same(main))
    if (!W.fusable(main) || mine.length < 2 || !s.me.items.some((o) => o.id === main.id)) return []
    const worth = (o) => (o.star || 0) * 1000 + (o.plus || 0) * 100 + (o.pet?.level || 0) + (o.pet?.name ? 50 : 0) + (o.lines ? 500 : 0) + (o.seal ? 50 : 0)
    return [main, ...mine.sort((a, b) => worth(a) - worth(b)).slice(0, 2)].map((o) => o.id)
  }
  async function throwIn(ui, page, given, cost) {
    if (sending) return
    sending = true
    const reply = await api(page === 'fuse' ? 'wellFuse' : 'wellOffer', { ids: given.map((o) => o.id), price: cost, ...(page === 'fuse' && clover ? { clover } : {}) })
    sending = false
    if (!reply?.wonder) return
    play = { at: performance.now(), given: given.map((o) => ({ ...o })), o: { ...reply.wonder.o }, won: reply.wonder.won }
    // The first thing stays for the next try when two more like it are in the bag.
    picked = page === 'fuse' ? quick(reply.wonder.o) : []
    if (!ui.showing(page)) return
    ui.show(page)
    ui.note(reply.feedback)
  }
  function wellPage(p, ui, page) {
    const fuse = page === 'fuse'
    if (wellPage.page !== page) { picked = []; play = null; shelf = -1 }
    wellPage.page = page
    const u = s.me, list = chosen()
    if (fuse && clover && !u.items.some((o) => o.k === clover)) clover = ''
    scene(p, ui, 'Ông Bụt bên Giếng Thần', wellScene).onclick = () => { if (play) { play = null; ui.show(page) } }
    ui.line(p, fuse
      ? 'Món chính lên một bậc: thêm 1 sao, đủ 3 sao thì lên phẩm kế tiếp. Hai món ném kèm phải cùng loại, cùng phẩm, bao nhiêu sao cũng được. Nếu thất bại, món chính vẫn còn, hai món kèm và phí thì mất.'
      : 'Ném xuống 3 món bất kỳ. Bụt trao lại 1 món ngẫu nhiên, phẩm theo trung bình của 3 món. Ba bé thú thì nhận lại một bé thú.')
    const box = ui.card(p, fuse ? 'Dung hợp' : 'Hiến tế')
    box.classList.add('wonderDeal')
    const three = ui.el(box, 'div', undefined, 'wonderThree')
    for (let i = 0; i < 3; i++) {
      const o = list[i], slot = ui.button(three, '', () => { picked = picked.filter((id) => id !== o?.id); play = null; ui.show(page) }, 'wonderSlot')
      if (fuse && !i) slot.classList.add('main')
      if (o) { slot.append(itemIcon(o.k, 34, o.grade, o.title)); if (o.star) ui.el(slot, 'small', '★'.repeat(o.star)); slot.title = 'Lấy lại ' + R.goods[o.k][0]; slot.style.setProperty('--quality', R.colors[o.grade] || '#bc9366') }
      else { ui.el(slot, 'span', fuse && !i ? 'Chính' : '?'); slot.disabled = true }
      slot.setAttribute('aria-label', o ? slot.title : 'Ô trống')
    }
    ui.el(three, 'b', '→')
    const next = fuse && list.length && nextThing(list[0])
    const gain = ui.el(three, 'span', undefined, 'wonderSlot gain')
    if (next) { gain.append(itemIcon(next.k, 34, next.grade)); if (next.star) ui.el(gain, 'small', '★'.repeat(next.star)); gain.style.setProperty('--quality', R.colors[next.grade] || '#bc9366') }
    else ui.el(gain, 'span', '✨')
    if (list.length < 3) ui.el(box, 'small', fuse ? (list.length ? 'Thêm ' + (3 - list.length) + ' món ' + R.goods[list[0].k][0] + ' cùng phẩm.' : 'Chọn món chính ở dưới.') : 'Chọn thêm ' + (3 - list.length) + ' món ở dưới.')
    else {
      const cost = fuse ? W.fuseFee(list[0], s.cfg, s.works) : W.offerFee(list, s.cfg, s.works)
      if (fuse) {
        ui.el(box, 'strong', R.goods[next.k][0] + (gradeWord(next) ? ' · ' + gradeWord(next) : ''))
        const odds = W.fuseOdds(list[0], u.stats[0], clover, s.cfg)
        ui.el(box, 'strong', 'Thành công ' + odds.total + '%', 'fuseChance')
        ui.el(box, 'small', 'Gốc ' + odds.base + '% · May mắn ' + u.stats[0] + ' điểm +' + odds.lucky + '%' + (odds.leaf ? ' · ' + R.goods[clover][0] + ' +' + odds.leaf + '%' : '') + ' · Cao nhất ' + s.cfg.fuseMax + '%')
        const leaves = ui.el(box, 'div', undefined, 'cloverRow')
        for (const [k, gain] of Object.entries(R.clovers)) {
          const n = u.items.filter((o) => o.k === k).length, price = R.discounted(R.goods[k][2], u.perks, 'bargain', s.cfg)
          const leaf = ui.button(leaves, '', async () => {
            if (n) { clover = clover === k ? '' : k; play = null; return ui.show(page) }
            if (sending) return
            sending = true
            const reply = await api('buy', { key: k, price, count: 1 })
            sending = false
            if (!reply) return
            clover = k
            if (ui.showing(page)) ui.show(page)
          }, clover === k ? 'on' : '')
          leaf.append(itemIcon(k, 28))
          ui.el(leaf, 'b', '+' + gain + '%')
          ui.el(leaf, 'small', n ? 'Có ' + n : 'Mua ' + price)
          leaf.title = R.goods[k][0] + (n ? '' : ' · mua ' + ui.exactTem(price))
          leaf.setAttribute('aria-label', leaf.title + ' · thêm ' + gain + '%')
          leaf.setAttribute('aria-pressed', String(clover === k))
          leaf.disabled = !n && u.coins < price
        }
        if (list[0].pet) ui.el(box, 'small', 'Bé chính giữ nguyên tên, cấp, thành tích và buff đang có.')
      }
      if (!fuse) {
        const odds = ui.el(box, 'div', undefined, 'wonderOdds')
        W.offerOdds(list).forEach((n, i) => {
          if (!n) return
          const cell = ui.el(odds, 'span', undefined)
          cell.style.setProperty('--quality', R.colors[i])
          ui.el(cell, 'b', (n / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%')
          ui.el(cell, 'small', R.grades[i])
        })
        if (W.offerOdds(list)[5] && s.cfg.offerRelic && !list.every((o) => o.pet)) ui.el(box, 'small', 'Khi ra Thần thoại, có ' + s.cfg.offerRelic + '% là vật phẩm siêu hiếm.')
      }
      const throwNow = () => throwIn(ui, page, list, cost)
      const dear = list.slice(fuse ? 1 : 0).filter((o) => (fuse ? o.star : W.rank(o) >= 3 || o.star) || o.lines || o.seal || o.pet?.name || o.pet?.level > 1)
      const go = ui.buyButton(box, cost, () => (dear.length
        ? ui.askGame(fuse ? 'Dung hợp' : 'Hiến tế', 'Bạn sẽ mất hẳn ' + dear.map((o) => (o.pet?.name || R.goods[o.k][0]) + (gradeWord(o) ? ' (' + gradeWord(o) + ')' : '')).join(', ') + '. Vẫn ném xuống giếng?', throwNow)
        : throwNow()), 'kpMain', 'Ném xuống giếng')
      go.disabled = u.coins < cost
      if (go.disabled) ui.el(box, 'small', 'Bạn còn thiếu ' + ui.exactTem(cost - u.coins) + '.')
    }
    // What the bag has to offer, by its parts.
    const usable = u.items.filter((o) => (fuse ? W.fusable(o) : W.accepts(o)))
    const count = new Map()
    if (fuse) for (const o of u.items) if (W.accepts(o)) count.set(W.same(o), (count.get(W.same(o)) || 0) + 1)
    // With a first thing chosen only what can go with it is shown.
    const lead = fuse && list[0]
    const groups = heaps(lead ? u.items.filter((o) => W.accepts(o) && W.same(o) === W.same(lead)) : usable).filter((v) => !fuse || count.get(W.same(v[0])) >= 3).sort((a, b) => W.rank(b[0]) - W.rank(a[0]) || (b[0].star || 0) - (a[0].star || 0) || R.goods[a[0].k][0].localeCompare(R.goods[b[0].k][0], 'vi'))
    const part = (o) => R.goods[o.k][3] || 0, parts = [...new Set(groups.map((v) => part(v[0])))].sort()
    if (shelf >= 0 && !parts.includes(shelf)) shelf = -1
    if (lead) ui.button(ui.row(p), '← Chọn món khác', () => { picked = []; play = null; ui.show(page) })
    if (parts.length > 1) {
      const bar = ui.row(p)
      for (const i of [-1, ...parts]) ui.button(bar, i < 0 ? 'Tất cả' : R.bags[i], () => { shelf = i; ui.show(page) }, i === shelf ? 'kpMain' : '').setAttribute('aria-pressed', String(i === shelf))
    }
    const grid = ui.el(p, 'div', undefined, 'itemGrid')
    for (const heap of groups.filter((v) => shelf < 0 || part(v[0]) === shelf)) {
      const left = heap.filter((o) => !picked.includes(o.id)), o = heap[0]
      const tile = ui.itemTile(ui.el(grid, 'article'), o)
      ui.el(tile, 'small', 'Có ' + heap.length + (fuse && count.get(W.same(o)) > heap.length ? ' · cùng phẩm ' + count.get(W.same(o)) : ''))
      const least = [...left].sort((a, b) => (a.pet?.level || 0) - (b.pet?.level || 0) || !!a.pet?.name - !!b.pet?.name)
      const take = ui.button(tile, fuse && !lead ? 'Dung hợp' : 'Thêm', () => {
        play = null
        // The best of the heap goes first, the least of its kind goes along.
        picked = fuse && !lead ? quick([...heap].sort((a, b) => (b.pet?.level || 0) - (a.pet?.level || 0) || (b.plus || 0) - (a.plus || 0))[0]) : [...picked, least[0].id]
        ui.show(page)
      }, fuse && !lead ? 'kpMain' : '')
      take.disabled = !left.length || list.length >= 3
      if (fuse && !lead) ui.el(tile, 'small', '→ ' + nextWord(o) + ' · ' + W.fuseOdds(o, u.stats[0], '', s.cfg).total + '%')
    }
    if (!groups.length) ui.line(p, fuse
      ? 'Bạn chưa có 3 món nào cùng loại, cùng phẩm. Đồ mặc, xe, thú cưng, hộp, trứng và hoa đều dung hợp được. Đồ đang mặc phải tháo ra trước.'
      : 'Túi chưa có món nào để ném xuống giếng.')
    ui.line(p, 'Đồ đang mặc, kỷ vật có chữ ký, huy chương và nhẫn cưới không ném xuống được.' + (fuse ? ' Mỗi sao thêm 1 chỉ số và giữ mãi khi lên phẩm, vật phẩm siêu hiếm thêm 3 chỉ số và 1 bậc sức mạnh. Hộp, trứng và hoa không có sao, thành công là lên loại kế tiếp.' : ''))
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

  // --- Works the town pays for together ---
  function worksPage(p, ui) {
    ui.line(p, 'Cả phố cùng góp tem. Xong cấp nào, mọi cư dân được hưởng mãi mãi và tên người góp nhiều nhất được ghi lại.')
    for (const [key, kind] of Object.entries(W.kinds)) {
      const work = s.works?.[key] || { level: 0, given: 0, by: {}, honours: [] }, cost = W.workCost(work.level, s.cfg)
      const a = ui.card(p, kind.name + ' · Cấp ' + work.level + '/' + W.LEVELS.length)
      a.classList.add('workCard')
      if (work.level) ui.el(a, 'strong', 'Đang có: ' + kind.say(kind.step * work.level))
      if (!cost) ui.el(a, 'small', 'Đã hoàn thiện.')
      else {
        ui.el(a, 'small', 'Cấp ' + (work.level + 1) + ': ' + kind.say(kind.step * (work.level + 1)))
        const label = ui.el(a, 'label', ui.exactTem(work.given) + ' / ' + ui.exactTem(cost)), bar = ui.el(label, 'progress')
        bar.max = cost
        bar.value = work.given
        const left = cost - work.given, r = ui.row(a)
        for (const n of [...new Set([20, 100, 500, left])].filter((v) => v <= left)) {
          const give = () => ui.send('workGive', { key, amount: n })
          ui.button(r, n === left ? 'Góp nốt ' + ui.exactTem(n) : 'Góp ' + n, () => (n >= 500 ? ui.askGame('Góp tem', 'Góp ' + ui.exactTem(n) + ' cho ' + kind.name + '?', give) : give())).disabled = s.me.coins < n
        }
        const mine = work.by?.[s.me.id]
        if (mine) ui.el(a, 'small', 'Bạn đã góp ' + ui.exactTem(mine) + ' cho cấp này.')
      }
      work.honours.forEach((names, i) => names?.length && ui.el(a, 'small', '🏅 Cấp ' + (i + 1) + ': ' + names.join(', ')))
    }
  }
  const pages = { fuse: (p, ui) => wellPage(p, ui, 'fuse'), offer: (p, ui) => wellPage(p, ui, 'offer'), eggs: eggPage, works: worksPage }
  return { pages, wellSprite, eggIcon, cloverIcon, art, gradeWord, nextWord }
})()
