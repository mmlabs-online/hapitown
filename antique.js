// The antique keeper's counter: opening boxes with a key or for a fee, and breaking the seals of things to wear.
// Rules (keys, fees, odds) are in rules.js, the town rolls every result in live.js.
const townAntique = (() => {
  const R = townRules
  let last, sending = false
  const keyCount = (k) => s.me.items.filter((o) => o.k === k).length
  // Buttons that open one box. far: shown away from the counter, so the keeper's price leads there.
  function openers(parent, ui, o, far) {
    const need = R.boxKeys[o.k], cost = R.openFee(o.k, s.me.perks, s.cfg)
    if (!need) return ui.button(parent, cost ? 'Mở · ' + ui.exactTem(cost) : 'Mở hộp', () => ui.send('open', { id: o.id, fee: cost }), 'kpMain')
    const n = keyCount(need)
    const own = ui.button(parent, n ? 'Dùng chìa (có ' + n + ')' : 'Chưa có chìa', () => ui.send('open', { id: o.id, key: true }), n ? 'kpMain' : '')
    own.disabled = !n
    own.title = R.goods[need][0]
    if (far) return ui.errand(parent, 'antique', null, 'Giám định')
    const help = ui.button(parent, 'Giám định · ' + ui.exactTem(cost), () => ui.send('open', { id: o.id, fee: cost }))
    help.disabled = s.me.coins < cost
    if (help.disabled) help.title = 'Còn thiếu ' + ui.exactTem(cost - s.me.coins)
  }
  function boxPage(p, ui) {
    ui.line(p, 'Có chìa cùng loại thì mở miễn phí ở bất cứ đâu. Không có chìa thì giám định tại quầy, hộp càng quý phí càng cao.')
    const ring = ui.el(p, 'div', undefined, 'keyRing')
    for (const k of R.keyKinds) {
      const cell = ui.el(ring, 'span', undefined, keyCount(k) ? '' : 'none')
      cell.append(itemIcon(k, 28))
      ui.el(cell, 'span', '×' + keyCount(k))
      cell.title = R.goods[k][0]
    }
    const grid = ui.el(p, 'div', undefined, 'antiqueGrid')
    for (const k of [...R.boxes.slice().reverse(), ...Object.keys(R.festBoxes)]) {
      const mine = s.me.items.filter((o) => o.k === k)
      if (!mine.length) continue
      const a = ui.el(grid, 'article', undefined, 'antiqueCard')
      a.append(itemIcon(k, 48))
      const text = ui.el(a, 'div')
      ui.el(text, 'strong', R.goods[k][0] + ' × ' + mine.length)
      ui.el(text, 'small', R.boxKeys[k] ? 'Cần ' + R.goods[R.boxKeys[k]][0].toLowerCase() : 'Không có ổ khoá')
      openers(ui.row(a), ui, mine[0])
    }
    if (!grid.childElementCount) ui.line(p, 'Bạn chưa có hộp nào. Hộp nằm ở hố cát, thùng rác, mưa vật phẩm và quà sự kiện.')
    ui.el(p, 'small', 'Tìm chìa: ' + R.keySources, 'bagHint')
  }
  async function breakSeal(ui, o, cost) {
    if (sending) return
    sending = true
    const reply = await api('unseal', { id: o.id, fee: cost })
    sending = false
    if (!reply?.unseal) return
    last = reply.unseal
    if (!ui.showing('unseal')) return
    ui.show('unseal')
    ui.note(reply.feedback)
  }
  const lines = (o) => o.lines.map((l) => R.lineText(l, s.cfg))
  function sealPage(p, ui) {
    const u = s.me, done = last && u.items.find((o) => o.id === last.id)
    ui.line(p, 'Dòng bị phong ấn chỉ có hiệu lực sau khi giải. Thất bại thì món đồ vẫn nguyên, chỉ mất phí. May mắn càng cao càng dễ giải.')
    if (done) {
      const a = ui.el(p, 'section', undefined, 'sealResult ' + (last.won ? 'won' : 'lost'))
      a.append(itemIcon(last.won ? done.k : 'seal', 52, done.grade))
      const text = ui.el(a, 'div')
      ui.el(text, 'strong', last.won ? 'Phong ấn đã vỡ!' : 'Phong ấn chưa vỡ')
      if (last.won) for (const v of lines(done)) ui.el(text, 'span', '✦ ' + v, 'sealLine')
      else ui.el(text, 'span', R.goods[done.k][0] + ' vẫn còn nguyên. Mất ' + ui.exactTem(last.fee) + '.')
    }
    const list = u.items.filter((o) => o.seal).sort((a, b) => b.grade - a.grade)
    const grid = ui.el(p, 'div', undefined, 'antiqueGrid')
    for (const o of list) {
      const cost = R.sealFee(o, u.perks, s.cfg), a = ui.el(grid, 'article', undefined, 'antiqueCard')
      a.style.setProperty('--quality', o.grade ? R.colors[o.grade] : '#cfae78')
      a.append(itemIcon(o.k, 48, o.grade))
      const text = ui.el(a, 'div')
      ui.el(text, 'strong', R.goods[o.k][0])
      ui.el(text, 'small', R.gradeName(o) + ' · ' + o.seal + ' dòng ẩn' + (o.worn ? ' · Đang mặc' : ''))
      ui.el(text, 'span', 'Thành công ' + R.sealOdds(o, u.stats[0], s.cfg) + '%', 'sealOdds')
      const go = ui.button(ui.row(a), 'Giải · ' + ui.exactTem(cost), () => breakSeal(ui, o, cost), 'kpMain')
      go.disabled = u.coins < cost
      if (go.disabled) go.title = 'Còn thiếu ' + ui.exactTem(cost - u.coins)
    }
    if (!list.length) ui.line(p, 'Bạn không có món nào bị phong ấn. Đồ mặc từ hộp, Giếng Thần và mưa vật phẩm có thể mang dòng ẩn.')
  }
  const antique = (p, ui) => { last = undefined; boxPage(p, ui) }
  return { openers, lines, pages: { antique, unseal: sealPage } }
})()
