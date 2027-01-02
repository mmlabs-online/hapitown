// Play back a short trail, using world units and elapsed time instead of frames.
// big: how many times its own drawing the pet is shown.
function followPet(f, owner, now, area, key, bounds, big = 1, slanted = false) {
  const gap = (owner.vehicleGrade != null ? 52 : 42) * Math.max(1, owner.size || 1) + 14 * (big - 1)
  const { x, y } = owner
  const last = f?.trail.at(-1)
  const side = x > bounds.width - gap - 18 ? -1 : 1
  if (!last || f.area !== area || f.k !== key || Math.hypot(x - last.x, y - last.y) > bounds.width * 0.55) {
    return {
      x: x + side * gap,
      y: y + 3,
      area,
      k: key,
      face: 0,
      step: 0,
      time: now,
      trail: [{ x, y, t: now }],
      active: false,
    }
  }
  const dt = Math.min(0.1, (now - f.time) / 1000)
  f.time = now
  const path = f.trail
  if (x !== last.x || y !== last.y) {
    if (!f.active) f.start = now + 150
    path.push({ x, y, t: now })
    f.active = true
  }
  if (now < f.start) return f
  const time = now - 150
  while (path.length > 1 && path[1].t <= time) path.shift()
  const a = path[0],
    b = path[1]
  // Do not interpolate across long pauses or missing network updates.
  const mix = b ? Math.max(0, 1 - (b.t - time) / Math.max(1, Math.min(50, b.t - a.t))) : 0
  const tx = b ? a.x + (b.x - a.x) * mix : a.x
  const ty = b ? a.y + (b.y - a.y) * mix : a.y
  const dx = f.x - tx,
    dy = f.y - ty,
    d = Math.hypot(dx, dy)
  const standOff = Math.max(0, gap - Math.hypot(x - tx, y - ty))
  let goalX = tx + (d > 1 ? dx / d : side) * standOff
  let goalY = ty + (d > 1 ? dy / d : 0) * standOff
  if (goalX < 16 || goalX > bounds.width - 16 || goalY < 31 || goalY > bounds.height - 17) {
    goalX = tx + side * standOff
    goalY = ty
  }
  const vx = goalX - f.x,
    vy = goalY - f.y,
    distance = Math.hypot(vx, vy)
  const stride = Math.min(distance * (1 - Math.exp(-dt * 16)), dt * 680)
  if (distance > 0.45 && stride > 0) {
    f.x += (vx * stride) / distance
    f.y += (vy * stride) / distance
    f.face = facingOf(vx, vy, slanted)
    f.step += Math.min(stride, dt * 150)
    f.last = now
  }
  f.active = !!b || distance > 0.45 || now - f.last < 130
  return f
}
const townUI = (() => {
  const { recordTitle, rankName, ladders } = townRules
  const titleText = (title, awards, rank = awards[title]) =>
    ladders[title]?.[rank] || title
  // The whole collection. Titles closest to their next rank come first, finished ones last.
  // only: one group of titles, or everything under a heading for each group.
  function medalAlbum(parent, only) {
    const u = s.me
    const album = el(parent, 'div', undefined, 'medalAlbum')
    const tile = (title, rank, name) => {
      const entry = el(album, 'article', undefined, rank ? 'found' : '')
      entry.append(itemIcon('medal', 48, (rank || 1) - 1, title))
      const info = el(entry, 'div')
      el(info, 'strong', name)
      return info
    }
    const rows = milestones.map(([title, rule, steps], i) => {
      const count = u.progression?.[i] || u.records[title] || 0
      const next = steps.find((n) => n > count)
      return { title, rule, steps, count, next, near: next ? count / next : -1 }
    })
    let shelf
    const place = (title) => titleGroupKeys.indexOf(titleGroup(title))
    for (const { title, rule, steps, count, next } of rows.filter((v) => !only || titleGroup(v.title) === only).sort((a, b) => place(a.title) - place(b.title) || b.near - a.near)) {
      const group = titleGroup(title)
      if (!only && group !== shelf) el(album, 'h4', (shelf = group) + ' · ' + titleGroups[group].filter((t) => u.awards[t]).length + ' / ' + titleGroups[group].length)
      const rank = u.awards[title] || 0
      const info = tile(title, rank, title)
      el(info, 'small', rule)
      if (ladders[title]) el(info, 'small', steps.map((n, i) => n + ' lần: ' + ladders[title][i + 1]).join(' · '))
      const bar = el(info, 'progress')
      bar.max = next || steps.at(-1)
      bar.value = count
      el(info, 'small', next ? count + ' / ' + next + ' để lên ' + rankName(title, steps.indexOf(next) + 1) : 'Đã đạt hạng cao nhất')
    }
  }
  function mysteryList(parent) {
    const album = el(parent, 'div', undefined, 'medalAlbum')
    for (const [i, title] of mysteries.entries()) {
      const rank = s.me.awards[title]
      const entry = el(album, 'article', undefined, rank ? 'found' : 'secret')
      entry.append(rank ? itemIcon('medal', 48, rank - 1, title) : itemIcon('medal', 48))
      const info = el(entry, 'div')
      el(info, 'strong', rank ? title : '???')
      el(info, 'small', mysteryHints[i])
    }
  }
  const panelOpen = () => box.open || squareLife.isOpen()
  const R = townRules,
    titles = {
      quests: 'Nhiệm vụ hôm nay',
      garage: 'Xe & thú cưỡi',
      repair: 'Sửa & chăm sóc',
      depot: 'Vựa đồ cũ',
      tailor: 'Tiệm may',
      salon: 'Hoá trang',
      secondhand: 'Mua đồ cũ',
      event: 'Khách mời sự kiện',
      eventSet: 'Bộ sưu tập sự kiện',
      zoo: 'Sở thú · Xiếc thú',
      boarding: 'Ký gửi thú cưng',
      capture: 'Thu phục thú hoang',
      petShop: 'Tiệm thú cưng',
      petCare: 'Chăm thú cưng',
      eggs: 'Đập trứng',
      fuse: 'Giếng Thần · Dung hợp',
      offer: 'Giếng Thần · Hiến tế',
      split: 'Giếng Thần · Phân rã',
      landmarks: 'Landmark khu phố',
      guide: 'Hướng dẫn chơi',
      petRace: 'Đường đua thú cưng',
      vet: 'Bác sĩ thú y',
      chief: 'Trưởng khu phố',budget:'Ngân sách khu phố', indoor:'Nội thất', outdoor:'Ngoại thất',decor:'Trang trí',
      news: 'Tin khu phố',
      police: 'Biên bản',
      mail: 'Bưu điện',
      loto: 'Lô tô',
      badges: 'Tủ huy chương',
      rings: 'Ném vòng',
      challenge: 'Nhớ nhanh',
      quiz: 'Đố vui',
      ranking: 'Bảng xếp hạng tuần',
      honours: 'Người đạt giải các tuần trước',
      diplomas: 'Bằng khen của tôi',
      desk: 'Sổ khu phố',
      home: 'Chỗ ở',
      bag: 'Nhân vật',
      toss: 'Chọn đồ để ném',
      detail: 'Thông tin vật phẩm',
      estate: 'Văn phòng nhà đất',
      market: 'Chợ cư dân',
      auction: 'Đấu giá vật phẩm',
      homes: 'Nhà đang rao',
      shop: 'Tiệm tạp hóa',
      fashion: 'Cửa hàng thời trang',
      flair: 'Xí xọn · Tên, danh hiệu, trò chuyện',
      townSign: 'Biển hiệu khu phố',
      antique: 'Mở hộp',
      unseal: 'Giám định phong ấn',
      appraisal: 'Mở hộp',
      lottery: 'Quầy vé số',
      people: 'Danh bạ cư dân',
      person: 'Hồ sơ cư dân',
      friends: 'Bạn bè',
      inbox: 'Hộp thư',
      family: 'Hộ tịch & lễ cưới',
      profile: 'Căn cước của tôi',
      board: 'Bầu cử',
      townStats: 'Chỉ số khu phố',
      party: 'Tiệc sinh nhật',
      meeting: 'Sân khấu · Họp khu phố',
      paper: 'Báo tường khu phố',
      album: 'Album khu phố',
      gm: 'Điều hành khu phố',
      gmPeople: 'Quản lý nhân vật',
      office: 'Ủy ban khu phố',
      money: 'Thùng công ích',
      record: 'Bảng vàng cư dân',
      film: 'Sân chiếu phim',
      play: 'Nhà hát',
      kick: 'Sút bóng',
      temple: 'Chùa',
      festival: 'Quảng trường lễ hội',
      garden: 'Vườn chung',
      park: 'Công viên',
      beach: 'Bãi biển',
      jobs: 'Việc chung',
      social: 'Nhà ở xã hội',
      terms: 'Các nhiệm kỳ',
      music: 'Nhạc khu phố',
    }
  const npcIn = (role) => R.npcInline(s.npc, role)
  const names = { resident: 'Có chỗ ở', shelter: 'Tạm trú tại TTBT', social: 'Nhà ở xã hội' }
  const fmt = (t) =>
    new Date(t).toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      dateStyle: 'short',
      timeStyle: 'short',
    })
  // Auctions, parties and effects run on real time. When the calendar runs apart from it, say how long is left.
  const until = (t) => {
    if (!s.clock) return fmt(t)
    const left = Math.max(0, t - Date.now() - offset)
    return left < 60000 ? Math.ceil(left / 1000) + ' giây nữa' : Math.ceil(left / 60000) + ' phút nữa'
  }
  let page,
    arg,
    busy = false,
    tab = 0,
    clock
  const el = (parent, tag, text, cls) => {
    const node = document.createElement(tag)
    if (text !== undefined) iconText(node, text)
    if (cls) node.className = cls
    parent.append(node)
    return node
  }
  function button(parent, label, click, cls) {
    const b = el(parent, 'button', label, cls)
    b.onclick = click
    return b
  }
  // The price stands with the words of the tile, or right above the button elsewhere.
  function setPrice(buy, price) {
    showStampAmount(buy.priceTag, price).append(stampIcon())
    buy.setAttribute('aria-label', buy.textContent + ' · ' + exactTem(price))
  }
  function buyButton(parent, price, click, cls, action = 'Mua') {
    const tag = document.createElement('small'),
      tile = parent.closest?.('.itemTile'),
      words = tile?.querySelector(':scope > .tileText')
    tag.className = 'priceTag'
    if (words) words.append(tag)
    else if (tile && tile !== parent) parent.before(tag)
    else parent.append(tag)
    const buy = button(parent, action, click, cls)
    buy.priceTag = tag
    setPrice(buy, price)
    return buy
  }
  // Opens a page in the current window. Only the town book leads the resident to its keeper.
  // Tools for the pages in places.js.
  const kit = () => ({ el, button, buyButton, card, line, row, link, select, send, show, askGame, visitNPC, errand, exactTem, name, bust, itemTile, buyMany, buyCount, askCount, countBadge, bagRoom, showing: (key) => panelOpen() && page === key && mode === 'live' && !s.forced, note: (text) => (note.textContent = text) })
  const link = (parent, key, id, label) =>
    button(parent, label || titles[key], () => {
      if (page !== 'desk' && page !== 'guide') return show(key, id)
      if (['rings', 'garage', 'repair', 'depot', 'tailor', 'salon', 'secondhand', 'petShop', 'eggs', 'antique', 'unseal', 'fuse', 'offer', 'split', 'zoo', 'boarding', 'event', 'eventSet', 'vet', 'indoor', 'outdoor', 'party', 'meeting', 'ranking'].includes(key))
        return visitNPC(key, id)
      if (!squareLife.route(key)) show(key, id)
    })
  // Business that belongs to one neighbour. At another neighbour it is only a note, never a walk.
  // A button says what it does. Prices, fees and rewards stand in the words beside it.
  function errand(parent, key, id, label) {
    if (squareLife.owns(key)) return button(parent, label, () => show(key, id))
    const keeper = squareLife.keeper(key)
    if (squareLife.atNPC()) return el(parent, 'small', label + ' ở chỗ ' + keeper, 'errand')
    const b = button(parent, label, () => visitNPC(key, id))
    b.title = 'Đến gặp ' + keeper
    return b
  }
  function smashButton(parent, k) {
    return button(parent, 'Đập trứng', () => {
      wonderUI.lay(k)
      if (squareLife.owns('eggs')) show('eggs')
      else visitNPC('eggs')
    }, 'kpMain')
  }
  function input(parent, label, value = '', type = 'text', min = 0, max = 1000000) {
    const row = el(parent, 'label', label, 'kpField')
    const field = el(row, 'input')
    field.type = type
    field.value = value
    if (type === 'number') {
      field.min = min
      field.max = max
      field.step = 'any'
    }
    return field
  }
  const num = (p, l, v, min, max) => input(p, l, v, 'number', min, max)
  function select(parent, label, options) {
    const row = el(parent, 'label', label, 'kpField'),
      field = el(row, 'select')
    for (const [key, text] of options) el(field, 'option', text).value = key
    return field
  }
  const row = (p) => el(p, 'div', undefined, 'kpRow')
  const line = (p, text) => el(p, 'p', text)
  function card(p, title, info) {
    const node = el(p, 'section', undefined, 'kpCard')
    if (title) el(node, 'h3', title)
    if (info) line(node, info)
    return node
  }
  const name = (id) => s.roster.find((v) => v.id === id)?.name || (id ? 'Cư dân cũ' : 'Ủy ban')
  const avatar = (o) => R.goods[o.k][1] + ' ' + (o.title || R.goods[o.k][0])
  const desc = (o) =>
    [
      R.gradeName(o),
      o.signed,
      o.broken,
      o.worn ? (o.off ? 'Đang đeo, đã ẩn' : 'Đang đeo') : '',
      o.curse ? 'Lời nguyền −' + o.curse : '',
      o.seal ? o.seal + ' dòng bị phong ấn' : '',
    ]
      .filter(Boolean)
      .join(' · ')
  const ownerBuffs = (p) =>
    p.bonuses
      .map((n, i) => (n ? R.stats[i] + ' +' + n : ''))
      .filter(Boolean)
      .join(' · ')
  const raceStats = (p) => R.petStats.map((name, i) => name + ' ' + p.stats[i]).join(' · ')
  function petSummary(parent, pet) {
    el(parent, 'small', 'Cộng cho chủ · ' + ownerBuffs(pet), 'petBonus')
    el(parent, 'small', raceStats(pet), 'petRaceStats')
    for (const k of pet.buffs || []) {
      const [label, unit] = R.buffs[k]
      el(parent, 'small', '✦ ' + label + ' ' + s.cfg[k] + unit, 'petSpecial')
    }
  }
  // The five super-rare items: which were found, their titles and powers.
  function relicCollection(parent) {
    const u = s.me,
      index = milestones.findIndex(([title]) => title === R.relicSetTitle),
      got = u.collections?.[index] || []
    const box = el(parent, 'section', undefined, 'relicSet')
    el(box, 'h3', 'Bộ siêu hiếm · ' + got.length + ' / ' + R.relics.length)
    const grid = el(box, 'div', undefined, 'relicGrid')
    for (const k of R.relics) {
      const has = got.includes(k),
        [key, label, effect] = R.relicPowers[k]
      const tile = el(grid, 'article', undefined, has ? 'found' : '')
      tile.append(itemIcon(k, 44))
      const info = el(tile, 'div')
      el(info, 'strong', R.goods[k][0])
      const honour = el(info, 'small', ' Danh hiệu “' + R.relicTitles[k] + '”', 'relicHonour')
      honour.prepend(itemIcon('medal', 22, 4, R.relicTitles[k]))
      el(info, 'small', '✦ ' + label + ' · ' + effect(s.cfg[key]))
    }
    line(
      box,
      'Mỗi món tìm được nâng danh hiệu “' + R.relicSetTitle + '” một hạng, đủ 5 món lên Kim cương. Món nào đạt 3 sao thì danh hiệu riêng cũng lên Kim cương. Đeo cả 5 món cùng lúc: +' +
        s.cfg.relicSet + ' mọi chỉ số và hào quang vàng.',
    )
  }
  function itemDetails(a, o) {
    const u = s.me,
      c = s.cfg,
      g = R.goods[o.k]
    if (R.relics.includes(o.k)) {
      const [key, label, effect] = R.relicPowers[o.k]
      el(a, 'p', '✦ ' + label + ' · ' + effect(c[key] + (o.star || 0)), 'relicPower')
      line(a, 'Chỉ có tác dụng khi đeo. Đeo đủ 5 món được +' + c.relicSet + ' mọi chỉ số và hào quang.')
      line(a, 'Siêu hiếm · Tìm trong hộp vàng trở lên, đào cát hoặc nhặt ở sân.')
    }
    if (R.suitOf[o.k]) {
      const [season] = R.suitOf[o.k], n = suitWorn(season)
      line(a, 'Bộ ' + R.suits[season][0] + ' · Đang dùng ' + n + '/' + R.suitSlots.length + ' món')
      suitLines(a, season, n)
      line(a, 'Mặc ở ô phụ, chồng lên đồ chính cùng chỗ. Cả hai đều cộng buff. Ẩn đi thì vẫn giữ buff.')
    }
    const vehicle = R.vehicleKeys.includes(o.k)
    if (R.prankNotes[o.k]) line(a, R.prankNotes[o.k] + (squarePlay.kinds[o.k] ? ' Mỗi lần ném bị 1 thẻ vàng.' : ''))
    if (R.flowers[o.k]) {
      line(a, 'Tặng hoa ở nhà hoặc hồ sơ hàng xóm: +' + R.flowers[o.k][3] + ' bông vào hồ sơ của người nhận.')
      line(a, 'Cách kiếm: ' + R.flowers[o.k][4])
      wrapButton(a)
    }
    if (o.k === 'lasso') line(a, 'Dùng ở công viên. Mỗi lần thu phục tốn 1 dây, kể cả khi bé né được.')
    if (R.pets.includes(o.k)) line(a, 'Tier '+ R.tierOf(o.k) + (R.festive[o.k] ? ' · Thú sự kiện ' + R.festiveNames[R.festive[o.k][3]] : R.wildlife[o.k] ? ' · Thú hoang' : ' · Thú nhà'))
    const price = R.suitOf[o.k] ? R.suitPrice(o.k, c) : vehicle ? R.vehicleValue(o) : o.k === 'thread' ? c.thread : o.k === 'lasso' ? c.lassoPrice : g[2]
    if (vehicle) {
      const hp = R.durability(o)
      line(a, 'Tốc độ di chuyển +' + R.vehicleSpeed(o) + '%' + (hp ? '' : R.mounts.includes(o.k) ? ' · Đang mệt' : ' · Đang hỏng'))
      line(
        a,
        rideWords(o.k)[0] +
          ' ' +
          hp +
          '/100' +
          (hp < 100 ? ' · Phí ' + rideWords(o.k)[1].toLowerCase() + ' ' + R.compactTem(townLandmark.off(R.repairFee(o, c), s.landmarks, 'repair')) + ' tem' : ''),
      )
    }
    line(
      a,
      'Giá gốc ' +
        (price ? R.compactTem(price) + ' tem' : '—') +
        ' · Chợ giao dịch gần nhất ' +
        (s.prices[o.k] ? R.compactTem(s.prices[o.k]) + ' tem' : '—'),
    )
    const resale = R.depotQuote(o, c)
    if (resale) line(a, 'Giá thu mua tại vựa · ' + R.compactTem(resale.offer) + ' tem')
    if (o.title === R.choreTitle && !o.broken)
      line(a, 'Sức mạnh +' + R.choreStrength[o.original === u.id ? 0 : 1][o.rank])
    if (g[4] && o.k !== 'ring' && !o.broken) line(a, 'Vị trí · ' + g[4])
    if (R.glows[o.k] && !o.broken) line(a, 'Phát sáng ban đêm' + (R.glows[o.k][4] ? ' · rọi về phía trước' : ''))
    if (o.expires) line(a, 'Hạn dùng · ' + fmt(o.expires))
    if (o.rank) line(a, rankName(o.title, o.rank) + ' · ' + o.issued)
    if (!R.pets.includes(o.k) && !o.broken && g[6])
      line(
        a,
        '+' +
          (o.k === 'ring' ? 2 : g[6] + o.grade + (o.plus || 0)) +
          ' ' +
          R.stats[g[5]] +
          (o.plus ? ' (có +' + o.plus + ' nhờ lên sao)' : '') +
          (o.k === 'ring' ? ' khi cả hai cùng đeo và online' : ''),
      )

    if (R.clovers[o.k]) line(a, 'Ném kèm khi dung hợp ở Giếng Thần: +' + R.clovers[o.k] + '% tỉ lệ thành công. Mỗi lần dùng một ngọn.')
    if (o.id && townWonder.graded(o.k) && townWonder.fusable({ ...o, worn: false })) line(a, 'Dung hợp cùng ' + (townWonder.need(o, c) - 1) + ' món cùng loại để lên ' + wonderUI.nextWord(o) + '.')
    if (R.eggs.includes(o.k)) {
      const tiers = townWonder.eggs[o.k].tiers.map((n, i) => n && 'T' + (i + 1) + ' ' + n + '%').filter(Boolean).join(' · ')
      line(a, 'Đập ở Tiệm thú cưng để nở ra một thú cưng ngẫu nhiên: ' + tiers + '.')
    }
    if (o.k === 'fishBone') line(a, 'Nguyên liệu ở Giếng Thần: thay một món kèm khi dung hợp đồ mặc, xe, thú cưng, hoặc ném vào khi hiến tế. Có khi phân rã đồ.')
    const stat = R.tonics.indexOf(o.k)
    if (stat >= 0) line(a, R.stats[stat] + ' +' + c.tonicBonus + ' · ' + c.tonicMinutes + ' phút')
    if (R.snacks[o.k]) line(a, 'Thưởng online ×2 · ' + R.snacks[o.k] + ' phút')
    const meal = R.petFood[o.k]
    if (meal) line(a, 'Thức ăn thú cưng · +' + meal.hp + ' sức khỏe · +' + meal.xp + ' KN')
    if (o.seal) el(a, 'p', '🔒 ' + o.seal + ' dòng bị phong ấn · Chưa có hiệu lực. Giải phong ấn ở tiệm Đồ cổ để biết là gì.', 'sealNote')
    for (const v of o.lines ? townAntique.lines(o) : []) el(a, 'p', '✦ ' + v, 'sealLine')
    if (o.lines?.some((l) => l.buff)) line(a, 'Có hiệu lực khi mặc. Dòng trùng với thú cưng hoặc món khác chỉ tính một lần.')
    if (R.boxKeys[o.k]) line(a, 'Mở bằng ' + R.goods[R.boxKeys[o.k]][0].toLowerCase() + ', hoặc giám định ở tiệm Đồ cổ: ' + exactTem(R.openFee(o.k, u.perks, c)) + '.')
    if (R.festBoxes[o.k]) line(a, 'Không cần chìa. Có thú cưng và đồ ' + R.festiveNames[R.festBoxes[o.k]] + ', đôi khi có trang phục mùa.')
    if (R.keyKinds.includes(o.k)) line(a, 'Mở ' + R.goods[Object.keys(R.boxKeys).find((k) => R.boxKeys[k] === o.k)][0].toLowerCase() + ' miễn phí. ' + 'Cách kiếm: ' + R.keySources)
    if (R.vows.includes(o.k)) line(a, 'Lễ vật dùng một lần khi đăng ký kết hôn.')
    if (o.k === 'scissors') line(a, 'Dùng một lần khi làm thủ tục ly hôn.')
    if (o.k === 'pearl' && !o.signed) line(a, 'Đồ sưu tầm · Có thể giao dịch hoặc tặng.')
    if (!o.id && o.k === 'scissors') line(a, 'Tìm ở chợ cư dân, mini game, hố cát hoặc hộp mù.')
  }

  let currentTip
  function hideTip() {
    if (!currentTip) return
    const { node, tile, observer } = currentTip
    clearInterval(currentTip.timer)
    currentTip = null
    observer.disconnect()
    tile.removeAttribute('aria-describedby')
    node.remove()
  }
  window.addEventListener('blur', hideTip)
  for (const event of ['resize', 'dragstart']) window.addEventListener(event, hideTip, true)
  window.addEventListener(
    'scroll',
    (e) => {
      if (currentTip && (e.target === document || e.target?.contains?.(currentTip.tile))) hideTip()
    },
    true,
  )
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (currentTip && !currentTip.tile.contains(e.target)) hideTip()
    },
    true,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (currentTip && e.key === 'Escape') {
        e.stopImmediatePropagation()
        e.preventDefault()
        hideTip()
      }
    },
    true,
  )
  function preview(tile, o, listing) {
    if (currentTip?.tile === tile) return
    hideTip()
    // Modal dialogs sit above the document. Anchor there, outside the scrolling grid.
    const host = tile.closest('dialog') || document.body
    const node = el(host, 'div', undefined, 'itemTip')
    node.id = 'itemTip'
    node.setAttribute('role', 'tooltip')
    node.style.setProperty('--quality', R.colors[o.grade])
    el(node, 'strong', avatar(o))
    el(node, 'div', desc(o), 'itemMeta')
    if (o.pet) {
      const pet = o.pet
      line(
        node,
        (pet.name || R.goods[o.k][0]) +
          ' · Cấp ' +
          pet.level +
          ' · ' +
          pet.hp +
          '/100 sức khỏe' +
          (pet.hp <= s.cfg.petWeak ? ' · Yếu' : ''),
      )
      line(
        node,
        'KN ' + pet.xp + '/' + R.petXP(pet.level) + ' · ' + pet.wins + ' thắng · ' + pet.losses + ' thua',
      )
      petSummary(node, pet)
    } else if (R.pets.includes(o.k)) line(node, R.stats[R.goods[o.k][5]] + ' +1–3 và một chỉ số phụ +1–3')
    itemDetails(node, o)
    let timer
    if (listing) {
      if (R.isSouvenir(o)) line(node, 'Kỷ vật · Không hết hạn tại vựa')
      else {
        const clock = el(node, 'div', undefined, 'depotClock')
        clock.setAttribute('role', 'timer')
        const tick = () => {
          const left = Math.max(0, Math.ceil((listing.expiresAt - Date.now() - offset) / 1000))
          clock.textContent = left
            ? 'Còn trên kệ · ' +
              [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
                .map((n) => String(n).padStart(2, '0'))
                .join(':')
            : 'Đã hết hạn tại vựa'
          if (!left) {
            clearInterval(timer)
            for (const b of tile.querySelectorAll('button')) b.disabled = true
          }
        }
        timer = setInterval(tick, 1000)
        tick()
      }
    }
    tile.setAttribute('aria-describedby', node.id)
    if (node.showPopover) {
      node.popover = 'manual'
      node.showPopover()
    }
    const rect = tile.getBoundingClientRect(),
      w = node.offsetWidth,
      h = node.offsetHeight
    const fit = (n, max) => Math.max(6, Math.min(n, max - 6))
    const x =
      rect.right + w + 14 <= innerWidth
        ? rect.right + 8
        : rect.left >= w + 14
          ? rect.left - w - 8
          : rect.left
    const y =
      x === rect.left
        ? rect.bottom + h + 14 <= innerHeight
          ? rect.bottom + 8
          : rect.top - h - 8
        : rect.top
    node.style.left = fit(x, innerWidth - w) + 'px'
    node.style.top = fit(y, innerHeight - h) + 'px'
    const observer = new MutationObserver(() => {
      if (
        !tile.isConnected ||
        !panelOpen() ||
        box.classList.contains('mini') ||
        $('streetService').classList.contains('mini')
      )
        hideTip()
    })
    observer.observe(content, { childList: true, subtree: true })
    for (const panel of [box, $('streetService')])
      observer.observe(panel, { attributes: true, attributeFilter: ['class', 'hidden', 'open'] })
    currentTip = { node, tile, observer, timer }
  }
  function sealBadge() {
    const seal = itemIcon('seal', 16)
    seal.classList.add('itemSeal')
    return seal
  }
  function itemTile(tile, o, mirror = false, listing) {
    tile.classList.add('itemTile')
    tile.style.setProperty('--quality', R.colors[o.grade])
    if (tile.tagName !== 'BUTTON') {
      tile.tabIndex = 0
      tile.classList.add('kpCard')
    }
    if (mirror && (outfits.includes(o.k) || gearArt.has(o.k) || R.suitOf[o.k])) {
      const doll = dressingMirror(s.me, o.k)
      doll.removeAttribute('title')
      tile.append(doll)
    } else if (items.includes(o.k) || R.tonics.includes(o.k)) tile.append(itemIcon(o.k, R.pets.includes(o.k) ? 40 : 32, o.grade, o.title))
    else el(tile, 'span', R.goods[o.k][1], 'kpIcon')
    el(tile, 'span', R.goods[o.k][0], 'itemType')
    el(tile, 'span', R.gradeName(o), 'itemGrade' + (o.grade ? '' : ' common'))
    if (o.star && tile.tagName === 'BUTTON') el(tile, 'b', '★'.repeat(o.star), 'itemStar')
    if (o.seal && tile.tagName === 'BUTTON') tile.append(sealBadge())
    if (tile.tagName === 'BUTTON') tile.setAttribute('aria-label', R.goods[o.k][0] + ' · ' + R.gradeName(o))
    let touch = false
    tile.onmouseenter = (e) => {
      if (!touch && !e.buttons && !e.sourceCapabilities?.firesTouchEvents) preview(tile, o, listing)
    }
    tile.onmouseleave = () => {
      if (!touch && currentTip?.tile === tile) hideTip()
    }
    tile.onfocus = (e) => {
      if (!touch && e.target.matches(':focus-visible')) preview(tile, o, listing)
    }
    tile.onblur = () => {
      if (currentTip?.tile === tile) hideTip()
    }
    tile.addEventListener('pointerdown', (e) => {
      touch = e.pointerType === 'touch'
    })
    tile.addEventListener(
      'click',
      (e) => {
        const tap = touch && e.detail !== 0
        touch = false
        if (
          tap &&
          currentTip?.tile !== tile &&
          (tile.tagName === 'BUTTON' || !e.target.closest('button,input'))
        ) {
          e.preventDefault()
          e.stopImmediatePropagation()
          preview(tile, o, listing)
        } else hideTip()
      },
      true,
    )
    return tile
  }
  // Every shelf of goods goes through here, so new goods stay compact and easy to find.
  const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
  // Lines up one tile as picture, words, buttons.
  function layTile(tile) {
    if (tile.querySelector(':scope > .tileText') || tile.matches('p,.emptyCell')) return
    const [icon, ...rest] = tile.children
    const text = document.createElement('div'),
      acts = document.createElement('div')
    text.className = 'tileText'
    acts.className = 'tileActs'
    for (const node of rest) {
      if (node.matches('.itemCount')) continue
      ;(node.matches('button,.kpRow,.kpField') ? acts : text).append(node)
    }
    icon.after(text)
    if (acts.children.length) text.after(acts)
    tile.classList.add('tileRow')
    tile.classList.toggle('tileForm', !!acts.querySelector('.kpField'))
  }
  const finds = {}
  // Tiles may carry `group` and `price`. Returns a function to call again after the grid is refilled.
  // Items that are exactly alike share one tile, and one place in the bag.
  function stacks(list, extra = () => '') {
    const groups = new Map()
    for (const o of list) {
      const key = R.stockKey(o) + '/' + extra(o)
      if (groups.has(key)) groups.get(key).count++
      else groups.set(key, { o, count: 1 })
    }
    return [...groups.values()]
  }
  const alikeCount = (o) => s.me.items.filter((x) => R.stockKey(x) === R.stockKey(o)).length
  function countBadge(tile, count) {
    tile.count = count
    if (count < 2) return
    el(tile, 'b', '×' + count, 'itemCount')
    if (tile.tagName === 'BUTTON') tile.setAttribute('aria-label', tile.getAttribute('aria-label') + ' · ' + count + ' món')
  }
  // first: the name of the order the tiles come in. more: further orders, [key, name, compare]. after(tiles) gets what is shown.
  function shelf(grid, key, { groups, priced, rows = true, first = 'Thứ tự gốc', more = [], after } = {}) {
    const state = (finds[key] ||= { term: '', group: '', sort: '' })
    if (!groups?.includes(state.group)) state.group = ''
    const bar = document.createElement('div')
    bar.className = 'shelfBar'
    grid.before(bar)
    const query = el(bar, 'input')
    query.type = 'search'
    query.placeholder = 'Tìm theo tên'
    query.setAttribute('aria-label', 'Tìm theo tên')
    query.value = state.term
    const pick = (label, field, options) => {
      const node = el(bar, 'select')
      node.setAttribute('aria-label', label)
      for (const [value, text] of options) el(node, 'option', text).value = value
      node.value = state[field]
      node.onchange = () => {
        state[field] = node.value
        apply()
      }
    }
    if (groups) pick('Lọc theo loại', 'group', [['', 'Tất cả loại'], ...groups.map((g) => [g, g])])
    pick('Sắp xếp', 'sort', [
      ['', first],
      ...more,
      ['name', 'Tên A–Z'],
      ...(priced ? [['cheap', 'Giá thấp trước'], ['dear', 'Giá cao trước']] : []),
    ])
    const total = el(bar, 'small')
    const none = document.createElement('p')
    none.textContent = 'Không có món phù hợp.'
    grid.after(none)
    function apply() {
      const tiles = [...grid.children].filter((v) => !v.matches('p,.emptyCell'))
      tiles.forEach((tile, i) => {
        tile.order ??= i
        if (rows) layTile(tile)
      })
      const title = (tile) => tile.querySelector('.itemType')?.textContent || ''
      const sorts = {
        name: (a, b) => title(a).localeCompare(title(b), 'vi'),
        cheap: (a, b) => (a.price ?? 0) - (b.price ?? 0),
        dear: (a, b) => (b.price ?? 0) - (a.price ?? 0),
        ...Object.fromEntries(more.map(([key, , compare]) => [key, compare])),
      }
      const words = (tile) => plain([...tile.querySelectorAll('.itemType,.itemGrade:not(.common),small')].map((v) => v.textContent).join(' '))
      const term = plain(state.term.trim())
      let seen = 0
      for (const tile of tiles.sort((a, b) => sorts[state.sort]?.(a, b) || a.order - b.order)) {
        tile.hidden = !!(term && !words(tile).includes(term)) || !!(state.group && ![tile.group].flat().includes(state.group))
        if (!tile.hidden) seen += tile.count || 1
        grid.append(tile)
      }
      for (const cell of grid.querySelectorAll('.emptyCell')) {
        cell.hidden = !!(term || state.group)
        grid.append(cell)
      }
      const all = tiles.reduce((n, tile) => n + (tile.count || 1), 0)
      total.textContent = (seen < all ? seen + '/' : '') + all + ' món'
      none.hidden = seen > 0 || !tiles.length
      bar.hidden = !tiles.length
      after?.(tiles.filter((tile) => !tile.hidden))
    }
    query.oninput = () => {
      state.term = query.value
      apply()
    }
    apply()
    return apply
  }
  // How full one part of the bag is, with the button that enlarges it, wherever something new may not fit.
  function bagRoom(parent, i) {
    const u = s.me, level = u.bagLevels[i], bar = row(parent), full = u.usage[i] / u.bagLimits[i]
    bar.classList.add('bagRoom')
    el(bar, 'strong', 'Ngăn ' + R.bags[i] + ' · ' + u.usage[i] + '/' + u.bagLimits[i])
    const gauge = el(bar, 'progress')
    gauge.max = u.bagLimits[i]
    gauge.value = u.usage[i]
    gauge.classList.toggle('isFull', full >= 0.9)
    const more = R.bagMore(level, i, s.cfg)
    if (!more) return
    const cost = R.bagPrice(level, s.cfg)
    const grow = button(bar, 'Nới túi', () =>
      askGame('Nới túi', 'Nới ngăn ' + R.bags[i] + ' thêm ' + more + ' chỗ với giá ' + exactTem(cost) + '? Chỗ mới giữ mãi mãi.', () => send('bagGrow', { bag: i, price: cost })))
    grow.disabled = u.coins < cost
    grow.title = 'Thêm ' + more + ' ô · ' + exactTem(cost)
  }
  // Whatever can be bought again and again asks how many.
  function buyMany(tile, k, price) {
    return buyButton(row(tile), price, () => buyCount({ k, grade: 0 }, price, (count) => send('buy', { key: k, price, count })))
  }
  function choose(p, label = 'Cư dân', filter = () => true) {
    return select(
      p,
      label,
      s.roster.filter((v) => v.id !== s.me.id && filter(v)).map((v) => [v.id, v.name]),
    )
  }
  async function send(a, data = {}, next = page, id = arg) {
    if (busy) return
    busy = true
    const previous = page
    const result = await api(a, data)
    busy = false
    // Shown in the same window, so the back button returns to where the box was opened.
    if (a === 'open' && result?.appraisal && !s.forced) return show('appraisal', result.appraisal)
    if (!result || !panelOpen() || page !== previous || mode !== 'live') return
    if (result.forced) return
    show(next, id)
    note.textContent = result.feedback || 'Đã cập nhật.'
  }
  const confirmation = $('gameConfirm')
  function cancelConfirmation() {
    $('confirmAccept').onclick = null
    if (confirmation.open) confirmation.close()
    $('confirmCount').hidden = true
    $('confirmCount').replaceChildren()
    $('confirmAccept').disabled = false
  }
  $('confirmCancel').onclick = cancelConfirmation
  confirmation.oncancel = (e) => {
    e.preventDefault()
    cancelConfirmation()
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (!confirmation.open) return
      e.stopImmediatePropagation()
      if (e.key === 'Escape') {
        e.preventDefault()
        cancelConfirmation()
      }
      // The field itself never hears the key, see above.
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        e.preventDefault()
        if (!$('confirmAccept').disabled) $('confirmAccept').click()
      }
    },
    true,
  )
  function askGame(action, message, accept) {
    if (busy || confirmation.open) return
    hideTip()
    held.clear()
    $('confirmTitle').textContent = action
    $('confirmMessage').textContent = message
    $('confirmAccept').textContent = action
    $('confirmAccept').onclick = () => {
      cancelConfirmation()
      return accept()
    }
    confirmation.showModal()
    $('confirmCancel').focus()
  }
  // The same small window, asking how many. total(n) says what that many costs or does.
  function askCount(action, o, { most, line: about, total = () => '', start = 1 }, accept) {
    if (busy || confirmation.open) return
    let n = Math.min(start, most)
    askGame(action, '', () => accept(n))
    const box = $('confirmCount'), go = $('confirmAccept')
    box.hidden = false
    const head = el(box, 'div', undefined, 'countHead')
    if (items.includes(o.k) || R.tonics.includes(o.k) || R.supplies[o.k]) head.append(itemIcon(o.k, 44, o.grade, o.title))
    else el(head, 'span', R.goods[o.k][1], 'kpIcon')
    const words = el(head, 'div')
    el(words, 'strong', (o.title || R.supplies[o.k]?.[0] || R.goods[o.k][0]) + (R.goods[o.k]?.[4] ? ' · ' + R.gradeName(o) : ''))
    if (about) el(words, 'small', about)
    const bar = el(box, 'div', undefined, 'countBar')
    const less = button(bar, '−', () => set(n - 1))
    less.setAttribute('aria-label', 'Bớt một')
    const field = el(bar, 'input')
    field.type = 'number'
    field.inputMode = 'numeric'
    field.min = field.step = 1
    field.max = most
    field.setAttribute('aria-label', 'Số lượng')
    const more = button(bar, '+', () => set(n + 1))
    more.setAttribute('aria-label', 'Thêm một')
    const quick = el(box, 'div', undefined, 'countQuick')
    const picks = [...[1, 5, 10, 20, 50].filter((v) => v < most), most].map((v) => [v, button(quick, v === most ? 'Tối đa ' + v : v, () => set(v))])
    if (most < 2) quick.hidden = true
    function set(v, typing) {
      const ok = Number.isInteger(v) && v >= 1 && v <= most
      n = ok ? v : Math.max(1, Math.min(most, Math.floor(v) || 1))
      if (!typing) field.value = n
      go.disabled = typing && !ok
      less.disabled = n <= 1
      more.disabled = n >= most
      for (const [value, b] of picks) b.setAttribute('aria-pressed', String(value === n && !go.disabled))
      $('confirmMessage').textContent = go.disabled ? 'Chọn từ 1 đến ' + most + '.' : total(n)
    }
    field.oninput = () => set(field.value === '' ? NaN : +field.value, true)
    field.onblur = () => set(n)
    set(n)
    // A phone would cover the window with its keyboard.
    if (matchMedia('(pointer: fine)').matches) { field.focus(); field.select() }
    else go.focus()
  }
  // How many more of a thing the bag can take.
  function bagSpace(o) {
    const i = R.goods[o.k][3] || 0, free = Math.max(0, s.me.bagLimits[i] - s.me.usage[i])
    if (R.stockKey(o)[0] === '#') return free
    const n = alikeCount(o)
    return free * R.pileMax + (Math.ceil(n / R.pileMax) * R.pileMax - n)
  }
  // Asks how many to buy, up to what the purse and the bag allow.
  function buyCount(o, price, accept, { most = 100, action = 'Mua', purse = s.me.coins, room = bagSpace(o), have = s.me.items.filter((x) => x.k === o.k).length } = {}) {
    const afford = Math.floor(purse / price)
    if (afford < 1) return void (note.textContent = 'Còn thiếu ' + exactTem(price - purse) + '.')
    if (room < 1) return void (note.textContent = 'Ngăn ' + R.bags[R.goods[o.k][3] || 0] + ' đã đầy.')
    askCount(action, o, {
      most: Math.min(most, afford, room),
      line: 'Giá ' + exactTem(price) + ' mỗi món' + (have ? ' · Đang có ' + have : ''),
      total: (n) => 'Tổng ' + exactTem(price * n) + ' · Còn lại ' + exactTem(purse - price * n) + '.',
    }, accept)
  }
  // Animals are looked after, machines are repaired.
  const rideWords = (k) => (R.mounts.includes(k) ? ['Sức', 'Chăm sóc'] : ['Độ bền', 'Sửa'])
  const wearWord = (o) => (R.vehicleKeys.includes(o.k) ? (o.worn ? 'Cất' : 'Dùng') : o.worn ? 'Tháo' : 'Mặc')
  function canWear(o) {
    return R.goods[o.k][4] && !o.broken && (!R.vehicleKeys.includes(o.k) || R.durability(o) > 0)
  }
  function toggleGear(o) {
    const equip = () => send('equip', { id: o.id, confirm: true })
    if (o.curse && !o.worn) return askGame('Mặc', avatar(o) + ' có lời nguyền. Bạn vẫn muốn mặc?', equip)
    return equip()
  }
  function itemDetail(p, id) {
    const u = s.me,
      c = s.cfg

    const o = u.items.find((x) => x.id === id)
    if (!o) {
      line(p, 'Món đồ đã chuyển đi.')
      return
    }
    const a = el(p, 'section', undefined, 'kpCard itemSheet')
    a.style.setProperty('--quality', R.colors[o.grade])
    const top = el(a, 'div', undefined, 'itemHead')
    if (outfits.includes(o.k) || gearArt.has(o.k) || R.suitOf[o.k]) top.append(dressingMirror(u, o.k))
    else if (items.includes(o.k) || R.tonics.includes(o.k)) top.append(itemIcon(o.k, 52, o.grade, o.title))
    else el(top, 'span', R.goods[o.k][1], 'kpIcon')
    const label = el(top, 'div')
    el(label, 'h3', o.title || R.goods[o.k][0])
    el(label, 'span', R.gradeName(o), 'itemGrade')
    const more = desc(o).split(' · ').slice(1).join(' · ')
    if (more) line(label, more)
    const most = o.worn || o.placed != null ? 1 : alikeCount(o)
    if (most > 1) line(label, 'Đang có ' + most)
    // One of a kind is only confirmed, a pile asks how many.
    const several = (action, total, accept, limit = most) =>
      most > 1
        ? askCount(action, o, { most: Math.min(most, limit), line: 'Đang có ' + most, total: (n) => total((n > 1 ? n + ' × ' : '') + avatar(o), n) }, accept)
        : askGame(action, total(avatar(o), 1), () => accept(1))
    const act=row(a)
    const facts = el(a, 'div', undefined, 'itemFacts')
    itemDetails(facts, o)
 if(R.supplies[o.k]){
 button(act,'Trang trí nhà',()=>show('decor',{selected:o.id}))
 if(o.placed!=null)return line(a,'Cất vật tư trước khi chuyển đi.')
 }
 if (R.vehicleKeys.includes(o.k) && R.durability(o) < 100) errand(act, 'repair', o.id, rideWords(o.k)[1])
    if (canWear(o)) button(act, wearWord(o), () => toggleGear(o), 'kpMain')
    if (R.suitOf[o.k] && o.worn) button(act, o.off ? 'Hiển thị' : 'Ẩn', () => send('look', { id: o.id, on: !!o.off })).title = 'Chỉ đổi dáng vẻ. Buff vẫn giữ nguyên.'
    if (o.pet) petCard(a, o, 'detail')
    if (R.petFood[o.k]) {
      const active = u.items.find((v) => v.pet && v.worn)
      if (active)
        button(act, 'Cho bé ăn', () => send('petFeed', { id: active.id, food: o.id }, 'petCare')).disabled =
          active.pet.hp <= c.petWeak
    }
    if (o.worn) return
    const quote = R.depotQuote(o, c)
    if (quote) errand(act, 'depot', id, 'Bán')
    if (R.snacks[o.k])
    {
      const eat = (count) => send('eat', { id, count }, 'bag')
      button(act, 'Ăn', () => (most > 1 ? several('Ăn', (_, n) => 'Thưởng online ×2 trong ' + n * R.snacks[o.k] + ' phút.', eat) : eat(1)))
    }
    if (R.tonics.includes(o.k))
      button(act, 'Uống', () =>
        send('eat', { id }, 'bag'),
      )
    if (R.boxes.includes(o.k) || R.festBoxes[o.k]) townAntique.openers(act, kit(), o, true)
    if (R.eggs.includes(o.k)) smashButton(act, o.k)
    if (o.seal) errand(act, 'unseal', null, 'Giải phong ấn')
    if (townWonder.below(o)) errand(act, 'split', o.id, 'Phân rã')
    if (area === 9) button(act, R.pranks.includes(o.k) ? 'Thả xuống sân' : 'Ném', () => toss(o, 'ground'))
    if (!o.broken)
      button(
        act,
        R.isSouvenir(o) ? 'Vô hiệu hoá kỷ vật' : 'Bỏ',
        () =>
          several(
            R.isSouvenir(o) ? 'Vô hiệu hoá kỷ vật' : 'Bỏ vật phẩm',
            (what) => (R.isSouvenir(o) ? 'Kỷ vật sẽ mất vĩnh viễn mọi hiệu ứng và ghi tên bạn.' : 'Bỏ ' + what + '? Món đồ sẽ bị xoá vĩnh viễn.'),
            (count) => send('destroy', { id, confirm: true, count }, 'bag'),
          ),
        'kpDanger',
      )
    if (R.isSouvenir(o) && o.original === u.id)
      button(
        act,
        'Tiêu huỷ vĩnh viễn',
        () =>
          askGame(
            'Tiêu huỷ vĩnh viễn',
            'Xoá vĩnh viễn ' + avatar(o) + ' khỏi trò chơi? Không thể khôi phục kỷ vật này.',
            () => send('eraseSouvenir', { id, confirm: true }, 'bag'),
          ),
        'kpDanger',
      )
    const giving = el(p, 'details', undefined, 'kpCard')
    el(giving, 'summary', 'Chuyển cho cư dân')
    line(giving, 'Chuyển ngay cho người nhận, giao dịch không thể thu hồi.')
    const tr = giving
    const dest = choose(tr),
      gift = num(tr, 'Tem gửi kèm', 0)
    button(tr, 'Chuyển vật phẩm', () => {
      const data = { id, to: +dest.value, amount: +gift.value }
      several(
        'Chuyển vật phẩm',
        (what) => 'Gửi ' + what + (data.amount ? ' và ' + exactTem(data.amount) : '') + ' cho ' + name(data.to) + '?',
        (count) => send('send', { ...data, count }, 'bag'),
      )
    }).disabled = !dest.value
    const selling = el(p, 'details', undefined, 'kpCard')
    el(selling, 'summary', 'Đăng bán hoặc đấu giá')
    saleForm(selling, id, false)
    selling.querySelector('h3').remove()
  }
  // The centre of this 5 × 5 frame is reserved for the rotating character.
  // Short enough to fit under the picture of an empty place.
  const slotLabels = { 'Bông tai': 'Tai', 'Dây chuyền': 'Cổ', 'Đồng hồ': 'Đ.hồ', 'Vòng tay': 'Cổ tay', 'Điện thoại': 'ĐT', 'Sau lưng': 'Lưng', 'Cầm tay': 'Tay', 'Máy nghe nhạc': 'Nhạc', 'Thú cưng': 'Thú' }
  const slotKeys = [
    'ear',
    'specs',
    'hat',
    'chain',
    'watch',
    'shirt',
    'bracelet',
    'pants',
    'gem',
    'shoes',
    'phone',
    'pack',
    'purse',
    'player',
    'dog',
    'bike',
  ]
  const inBag = (o, view) => (R.goods[o.k][3] || 0) === tab && (!view?.slot || (R.goods[o.k][4] === view.slot && !R.suitOf[o.k] === !view.skin))
  function inspectGear(o) {
    tab = R.goods[o.k][3] || 0
    show('bag', { item: o.id })
  }
  function characterState() {
    const u = s.me
    return JSON.stringify([
      u.stats,
      u.base,
      u.title,
      u.titleRank,
      u.awards,
      u.usage,
      u.pending?.length,
      u.items.map((o) => [o.id, o.worn, o.off, o.placed]),
      u.partner,
      u.workCount,
      u.snack > s.now,
      s.level,
      s.cfg.homeRate,
      s.lots.filter((l) => l.owner === u.id || l.stay).map((l) => [l.id, l.version, l.occupied.length]),
      s.listings.filter((e) => e.lot && e.seller === u.id).map((e) => [e.id, e.price, e.bidder]),
    ])
  }
  function characterSheet(root, view, place) {
    const u = s.me
    characterSheet.state = characterState()
    const sheet = el(root, 'div', undefined, 'characterSheet')
    const left = el(sheet, 'section', undefined, 'characterLeft')
    const top = el(left, 'div', undefined, 'characterName')
    dressText(el(top, 'strong', u.name), u.look?.name)
    const balance = el(top, 'b')
    showStampAmount(el(balance, 'span'), u.coins)
    balance.append(stampIcon())
    const title = button(
      left,
      u.title ? titleText(u.title, u.awards, u.titleRank) : 'Chọn danh hiệu',
      () => show('bag', 'titles'),
      'characterTitle',
    )
    title.prepend(itemIcon('medal', 22, (u.titleRank || u.awards[u.title] || 1) - 1, u.title))
    const frame = el(left, 'div', undefined, 'gearFrame')
    const portrait = el(frame, 'div', undefined, 'characterPortrait')
    portrait.append(dressingMirror(u))
    const pet = u.items.find((o) => o.worn && o.pet)
    if (pet) {
      const friend = button(portrait, '', () => inspectGear(pet), 'portraitPet')
      friend.append(itemIcon(pet.k, 40))
      friend.title = (pet.pet.name || R.goods[pet.k][0]) + ' · Cấp ' + pet.pet.level
      friend.setAttribute('aria-label', friend.title)
    }
    el(portrait, 'small', '↻').setAttribute('aria-hidden', 'true')
    const worn = new Map(u.items.filter((o) => o.worn && !R.suitOf[o.k]).map((o) => [R.goods[o.k][4], o]))
    // The tailor's pieces have a small place of their own in the corner of the main one.
    const skins = new Map(u.items.filter((o) => o.worn && R.suitOf[o.k]).map((o) => [R.goods[o.k][4], o]))
    const dropHere = (b, slot, skin) => {
      b.dataset.slot = slot
      b.ondragover = (e) => {
        if (b.classList.contains('readyToWear')) e.preventDefault()
      }
      b.ondrop = (e) => {
        e.preventDefault()
        if (!b.classList.contains('readyToWear')) return
        b.classList.remove('readyToWear')
        const item = u.items.find((v) => v.id === +e.dataTransfer.getData('text/plain'))
        if (item && !item.worn && R.goods[item.k][4] === slot && !R.suitOf[item.k] === !skin && canWear(item)) toggleGear(item)
      }
    }
    for (const k of slotKeys) {
      const slot = R.goods[k][4]
      const o = worn.get(slot)
      const cell = el(frame, 'div', undefined, 'gearCell')
      const b = button(
        cell,
        '',
        () => {
          if (o) return inspectGear(o)
          tab = R.goods[k][3]
          show('bag', { slot })
        },
        'gearSlot',
      )
      dropHere(b, slot)
      b.setAttribute(
        'aria-label',
        slot + (o ? ' · ' + R.goods[o.k][0] + ' · ' + R.gradeName(o) : ' · Trống'),
      )
      if (o) {
        itemTile(b, o)
        b.classList.toggle('selected', view?.item === o.id)
      } else {
        b.title = 'Chọn ' + slot.toLowerCase()
        b.classList.toggle('selected', view?.slot === slot && !view.skin)
        b.append(itemIcon(k, 26))
        el(b, 'span', slotLabels[slot] || slot)
      }
      const place = R.suitSlots.indexOf(slot)
      if (place < 0) continue
      const skin = skins.get(slot)
      const small = button(cell, '', () => {
        if (skin) return inspectGear(skin)
        tab = R.goods[k][3]
        show('bag', { slot, skin: true })
      }, 'gearSlot skinSlot')
      dropHere(small, slot, true)
      if (skin) {
        itemTile(small, skin)
        small.classList.toggle('isOff', !!skin.off)
        small.classList.toggle('selected', view?.item === skin.id)
      } else {
        small.append(itemIcon(R.suitKeys.find((v) => R.suitOf[v][0] === s.suitSeason && R.suitOf[v][1] === place), 16))
        small.title = 'Ô phụ · ' + slot + ' của tiệm may'
        small.classList.toggle('selected', !!view?.skin && view.slot === slot)
      }
      small.setAttribute('aria-label', 'Ô phụ ' + slot + (skin ? ' · ' + R.goods[skin.k][0] + (skin.off ? ' · Đang ẩn' : '') : ' · Trống'))
    }
    const gauges = el(left, 'div', undefined, 'characterStats')
    const notes = R.statNotes(u.stats, s.cfg)
    R.stats.forEach((label, i) => {
      const total = u.stats[i],
        bonus = total - u.base[i]
      const stat = el(gauges, 'div')
      el(stat, 'span', label).prepend(characterIcon('stat', i))
      const track = el(stat, 'i')
      el(track, 'i').style.width = total + '%'
      el(stat, 'b', total)
      const delta = el(stat, 'small', bonus ? (bonus > 0 ? '+' : '') + bonus : '')
      if (bonus < 0) delta.className = 'negative'
      stat.title = label + ' gốc · ' + u.base[i] + ' · ' + notes[i]
    })
    const right = el(sheet, 'section', undefined, 'characterRight')
    const nav = el(right, 'div', undefined, 'characterNav')
    for (const [key, label] of [
      ['bag', 'Hành trang'],
      ['bio', 'Hồ sơ'],
      ['titles', 'Danh hiệu'],
    ]) {
      const active = (typeof view === 'string' ? view : 'bag') === key
      button(nav, label, () => show('bag', key), active ? 'kpMain' : '').setAttribute(
        'aria-pressed',
        String(active),
      )
    }
    const split = el(right, 'div', undefined, 'bagSplit')
    const body = el(split, 'div', undefined, 'characterBody')
    if (view === 'bio') {
      body.classList.add('bioPage')
      const score = s.roster.find((v) => v.id === u.id).score
      const profile = el(body, 'dl', undefined, 'residentFacts')
      for (const [label, value] of [
        ['Cư dân', u.name + ' · #' + u.id],
        ['Giới tính', u.hair === 1 ? 'Nữ' : 'Nam'],
        ['Tuổi', u.age],
        ['Nơi ở', place?.name || names[s.level]],
        ['Hôn nhân', u.partner ? 'Kết hôn với ' + name(u.partner) : 'Độc thân'],
        ['Điểm công dân', score.total],
        ['Lượt công ích', u.workCount],
        [
          'Thú cưng',
          pet ? (pet.pet.name || R.goods[pet.k][0]) + ' · Cấp ' + pet.pet.level : 'Chưa dẫn theo',
        ],
      ]) {
        el(profile, 'dt', label)
        el(profile, 'dd', value)
      }
      const stats = el(body, 'table', undefined, 'statTable')
      for (const cells of [
        ['Chỉ số', 'Gốc', 'Hiệu ứng', 'Tổng'],
        ...R.stats.map((label, i) => {
          const diff = u.stats[i] - u.base[i]
          return [label, u.base[i], (diff > 0 ? '+' : '') + diff, u.stats[i]]
        }),
      ]) {
        const tr = el(stats, 'tr')
        for (const value of cells) el(tr, cells[0] === 'Chỉ số' ? 'th' : 'td', value)
      }
      const uses = el(body, 'dl', undefined, 'statUses')
      R.statNotes(u.stats, s.cfg).forEach((note, i) => {
        el(uses, 'dt', R.stats[i])
        el(uses, 'dd', note + '.')
      })
      return
    }
    if (view === 'titles') {
      body.classList.add('titlesPage')
      const owned = Object.keys(u.awards), state = (finds.titles ||= { group: '', sort: '' })
      const sizes = { ...Object.fromEntries(Object.entries(titleGroups).map(([k, list]) => [k, list.length])), [hiddenGroup]: mysteries.length }
      el(body, 'h3', 'Danh hiệu đã đạt · ' + owned.length)
      const filters = el(body, 'div', undefined, 'titleGroups')
      const bar = el(body, 'div', undefined, 'shelfBar')
      const sort = el(bar, 'select')
      sort.setAttribute('aria-label', 'Sắp xếp')
      for (const [value, text] of [['', 'Hạng cao trước'], ['low', 'Hạng thấp trước'], ['name', 'Tên A–Z']]) el(sort, 'option', text).value = value
      sort.value = state.sort
      sort.onchange = () => {
        state.sort = sort.value
        paint()
      }
      const page = el(body, 'div', undefined, 'titleShelves')
      const chips = ['', ...titleGroupKeys].map((key) => {
        const got = owned.filter((t) => !key || titleGroup(t) === key).length
        const chip = button(filters, (key || 'Tất cả') + ' · ' + got + (sizes[key] ? '/' + sizes[key] : ''), () => {
          state.group = key
          paint()
        })
        chip.key = key
        return chip
      })
      const byRank = (a, b) => u.awards[b] - u.awards[a], byName = (a, b) => a.localeCompare(b, 'vi')
      const order = (a, b) => (state.sort === 'name' ? 0 : state.sort ? byRank(b, a) : byRank(a, b)) || byName(a, b)
      function entry(list, label, rank) {
        const active = u.title === label && rank === (u.titleRank || u.awards[label])
        const row = el(list, 'div', undefined, 'titleEntry' + (active ? ' isWorn' : ''))
        row.append(itemIcon('medal', 36, rank - 1, label))
        const info = el(row, 'div')
        el(info, 'strong', titleText(label, u.awards, rank))
        el(info, 'small', (ladders[label] ? label + ' · ' : '') + rankName(label, rank))
        button(
          row,
          active ? 'Gỡ' : 'Đeo',
          () =>
            send('title', {
              title: active ? '' : label,
              rank: !active && ladders[label] ? rank : undefined,
            }),
          active ? '' : 'kpMain',
        )
      }
      function paint() {
        page.replaceChildren()
        for (const chip of chips) {
          chip.classList.toggle('kpMain', chip.key === state.group)
          chip.setAttribute('aria-pressed', chip.key === state.group)
        }
        const shelf = (name, labels) => {
          if (!labels.length) return
          if (name) el(page, 'h4', name)
          const list = el(page, 'div', undefined, 'titleList')
          // Some titles read differently at every rank, and any rank reached can be worn.
          for (const label of labels) for (let rank = u.awards[label], last = ladders[label] ? 1 : rank; rank >= last; rank--) entry(list, label, rank)
        }
        if (!owned.length) line(page, 'Bạn chưa có danh hiệu. Hoàn thành 5 lượt công ích để nhận huy chương Kế hoạch nhỏ.')
        for (const key of state.group ? [state.group] : titleGroupKeys) shelf(state.group ? '' : key, owned.filter((t) => titleGroup(t) === key).sort(order))
        if (state.group && owned.length && !owned.some((t) => titleGroup(t) === state.group)) line(page, 'Bạn chưa có danh hiệu nào trong nhóm này.')
        if (!state.group || state.group === rareGroup) relicCollection(page)
        if (!state.group || titleGroups[state.group]) {
          const own = state.group ? titleGroups[state.group] : milestones.map(([t]) => t)
          const details = el(page, 'details')
          details.open = !owned.length || !!state.group
          el(details, 'summary', 'Bộ sưu tập huy chương · ' + own.filter((t) => u.awards[t]).length + ' / ' + own.length)
          medalAlbum(details, state.group)
        }
        if (!state.group || state.group === hiddenGroup) {
          const secret = el(page, 'details')
          secret.open = state.group === hiddenGroup
          el(secret, 'summary', 'Danh hiệu ẩn · ' + mysteries.filter((t) => u.awards[t]).length + ' / ' + mysteries.length)
          mysteryList(secret)
        }
      }
      paint()
      return
    }
    // The chosen item opens beside the grid, so the next one is a single click away.
    const picked = view?.item && u.items.some((o) => o.id === view.item)
    if (tab !== 6 || picked) {
      split.classList.add('hasDetail')
      const side = el(split, 'aside', undefined, 'bagDetail')
      // Nothing chosen yet: the first item stands in, so the column is never blank.
      const first = !picked && stacks(u.items.filter((o) => inBag(o, view)))[0]?.o
      side.classList.toggle('isGuess', !picked)
      if (picked) itemDetail(side, view.item)
      else if (first) itemDetail(side, first.id)
      else {
        side.classList.add('isEmpty')
        line(side, 'Ngăn này đang trống. Món đồ bạn chọn sẽ hiện ở đây.')
      }
    }
    return body
  }
  // Pages visited inside the open window, for the back button in its header.
  const trail = []
  const transient = ['appraisal', 'detail', 'toss']
  let retracing = false
  function back() {
    const last = trail.pop()
    if (!last) return
    retracing = true
    tab = last.tab
    show(last.page, last.arg)
    retracing = false
  }
  function heading(key, id) {
    if (key === 'person') return name(id)
    if (key === 'decor' && id?.lot) {
      const l = s.lots.find((x) => x.id === id.lot)
      if (l && l.owner !== s.me.id) return l.name
    }
    if (key === 'estate' && id) return id === 'flat' ? 'Căn hộ chung cư' : id === 'flats' ? 'Các căn hộ' : s.lots.find((l) => l.id === id)?.name || titles.estate
    return titles[key]
  }
  function remember(key, id, open) {
    if (!open || (id == null && squareLife.root(key))) trail.length = 0
    else if (page === 'bag' && key === 'bag') return
    else if (!retracing && page && !transient.includes(page) && (page !== key || (id != null && arg !== id))) {
      const last = trail.at(-1)
      if (last?.page === key && last.arg === id) trail.pop()
      else trail.push({ page, arg, tab })
      if (trail.length > 12) trail.shift()
    }
  }
  // The name button in the corner opens the resident's own papers. New characters are made only on first entry.
  function identity() {
    if (page === 'profile' && squareLife.isOpen() && mode === 'live') squareLife.clear()
    else {
      if (squareLife.atNPC()) squareLife.clear()
      show('profile')
    }
  }
  // Community work, on the page of a resident's home and wherever the town gives it out.
  // The bed a resident is planting, from fresh soil to flowers.
  let bedSheet
  function growBed(canvas, done) {
    bedSheet ||= scenery('assets/retro/camp-flowers.png')
    canvas.width = 168
    canvas.height = 32
    const g = canvas.getContext('2d')
    g.imageSmoothingEnabled = false
    if (bedSheet.naturalWidth) for (let i = 0; i < 7; i++) g.drawImage(bedSheet, Math.max(0, Math.min(4, Math.floor(done * 5 - i * 0.1))) * 24, 0, 24, 32, i * 24, 0, 24, 32)
  }
  function jobsCard(p) {
    const u = s.me, c = s.cfg
    const jobs = card(
      p,
      R.npcName(s.npc, 'daily') + ' · Việc chung',
      'Tưới cây ' +
        c.seconds +
        ' giây nhận ' +
        R.compactTem(c.work) +
        ' tem. Hôm nay còn ' + s.turns.work + ' lượt. Đủ 5 lượt nhận huy chương Kế hoạch nhỏ. Trồng hoa nhận nửa số tem và một bông hoa. Chuyển bàn ghế cần 40 sức mạnh, nhận ' + R.compactTem(c.work * 2) + ' tem.',
    )
    const bar = row(jobs)
    workMates(jobs)
    const work = button(bar, u.planting ? 'Trồng hoa' : 'Tưới cây', () => send('work'))
    if (!u.work) button(bar, 'Trồng hoa', () => send('work', { plant: true }))
    if (s.level !== 'shelter') {
      const exercise = button(bar, '', () => send('exercise'))
      exercise.dataset.exercise = 'true'
      exerciseLabel(exercise)
    }
    if (!u.work)
      button(bar, 'Chuyển bàn ghế', () =>
        send('work', { heavy: true }),
      ).disabled = u.stats[1] < 40
    const bed = u.work && u.planting && el(jobs, 'canvas', undefined, 'flowerBed')
    if (u.work) {
      const tick = () => {
        if (!panelOpen()) {
          clearInterval(clock)
          return
        }
        const left = Math.ceil((u.work - Date.now() - offset) / 1000)
        work.disabled = left > 0
        work.textContent =
          left > 0 ? (u.planting ? 'Đang trồng · ' : 'Đang tưới · ') + left + 's' : u.planting ? 'Hái hoa, nhận tem' : 'Nhận tem'
        if (bed) growBed(bed, left > 0 ? (Date.now() + offset - u.workFrom) / (u.work - u.workFrom) : 1)
      }
      tick()
      clock = setInterval(tick, 500)
    }
    line(jobs, 'Đã làm ' + u.workCount + ' lượt công ích.')
  }
  function show(key, id) {
    hideTip()
    if (!s?.live || (s.me.rehab && !s.forced)) return
    if (s.forced) key = 'board'
    box.classList.toggle('mandatory', !!s.forced)
    const wasOpen = panelOpen() && mode === 'live'
    // Another page in a folded window opens it again, a refresh of the same page leaves it folded.
    if (box.open && box.classList.contains('mini') && (s.forced || key !== page || id !== arg)) dialogWindow.expand()
    if (s.forced) squareLife.clear()
    else if (
      (squareLife.enabled() || squareLife.indoors()) &&
      !box.open &&
      ((squareLife.indoors() && !squareLife.isOpen()) || ['desk', 'bag', 'badges', 'record', 'office', 'gm', 'inbox', 'friends', 'quests', 'guide'].includes(key) ||
        (!squareLife.isOpen() && ['person', 'profile', 'people', 'estate', 'album', 'townStats', 'family', 'budget'].includes(key)))
    ) {
      squareLife.tray(key, heading(key, id))
    }
    remember(key, id, wasOpen)
    if (!['depot', 'secondhand'].includes(key)) delete content.dataset.depotPage
    if (squareLife.isOpen()) squareLife.mark(key, heading(key, id), id)
    box.dataset.page = key
    for (const [node, on] of [[$('serviceBack'), true], [$('dialogBack'), !s.forced]]) {
      node.hidden = !on || !trail.length
      node.onclick = back
    }
    clearInterval(clock)
    // What is being tried on belongs to the visit.
    if (key !== 'salon') salonTry = null
    if (key !== 'fashion') fitting = []
    const sameView = page === key && arg === id && mode === 'live'
    if (key !== 'inbox' || !sameView || !wasOpen) inboxPage.open = key === 'inbox' && sameView && wasOpen
    // Picking another item keeps the window and the grid where they were, changing the category starts the grid from the top.
    const sameBag = page === 'bag' && key === 'bag' && mode === 'live'
    const top = sameView || sameBag ? content.scrollTop : 0
    const bagScroll = ['.characterBody', '.characterBody .kpItems']
    const innerTops = sameBag && show.tab === tab ? bagScroll.map((q) => content.querySelector(q)?.scrollTop) : []
    show.tab = tab
    page = key
    arg = id
    mode = 'live'
    note.textContent = ''
    $('title').textContent = heading(key, id)
    for (const grip of ['dialogGrip', 'serviceGrip']) gripIcon($(grip), key)
    let p = el(document.createDocumentFragment(), 'div', undefined, 'kpPanel')
    content.replaceChildren(p)
    if (!panelOpen()) box.showModal()
    const u = s.me,
      c = s.cfg
    if (squareLife.isOpen() && key === 'detail') link(p, 'bag', null, '‹ Nhân vật')
    if (!squareLife.isOpen() && !s.forced && !['desk', 'appraisal'].includes(key)) {
      const nav = row(p)
      link(nav, 'desk', null, 'Sổ phố')
      if (key !== 'home') link(nav, 'home')
      if (key !== 'bag') link(nav, 'bag', null, 'Nhân vật')
      button(nav, '↻', () => show(key, id)).title = 'Làm mới'
    }
    const place = s.lots.find((l) => l.stay || (l.owner === u.id && l.kind !== 'hotel'))
    switch (key) {
      case 'desk':
        deskPage(p, place)
        break
      case 'home': {
        const welcome = card(
          p,
          place?.name || names[s.level],
          place?.stay
            ? 'Đã trả ' + R.compactTem(place.stay.total) + ' tem · đến ' + fmt(place.stay.until)
            : s.level === 'shelter'
              ? 'Tìm phòng để mở các hoạt động. Nhà trọ khu phố có phòng từ 5 tem/ngày.'
              : 'Bạn có thể xem hợp đồng và giấy tờ trong túi.',
        )
        const stats = el(welcome, 'div', undefined, 'kpStats')
        R.stats.forEach((v, i) => {
          const cell = el(stats, 'div')
          el(cell, 'small', v)
          el(cell, 'span', u.stats[i])
        })
        if (s.level === 'shelter')
          button(
            welcome,
            'Thuê 1 ngày',
            () => send('rent', { id: 6, version: s.lots.find((l) => l.id === 6).version, days: 1, room: 0 }),
            'kpMain',
          )
        else if (s.level === 'resident' && !squareLife.enabled())
          button(
            welcome,
            'Ghé sân khu phố',
            () => {
              box.close()
              if (!district) leaveArea()
              enterArea(9)
            },
            'kpMain',
          )
        if (!squareLife.atNPC()) {
          const r = row(welcome)
          link(r, 'estate')
          link(r, 'homes')
        }
        if (s.level === 'shelter') {
          line(
            welcome,
            'NOXH dành cho người chưa có chỗ ở và có dưới ' +
              R.compactTem(c.social) +
              ' tem. Giới hạn hoạt động kinh doanh, xổ số và giải trí. Phí đăng ký ' + R.compactTem(s.policy.social) + ' tem.',
          )
          button(welcome, 'Đăng ký NOXH', () =>
            send('social'),
          ).disabled = u.coins >= c.social
        }
        if (!squareLife.atNPC()) link(row(welcome), 'jobs')
        if (place?.stay && place.rates[place.stay.room]) {
          const renew = row(welcome)
          renew.classList.add('renewRow')
          const days = num(renew, 'Số ngày · ' + R.compactTem(place.rates[place.stay.room]) + ' tem/ngày', 1, 1)
          button(renew, 'Gia hạn', () =>
            send('extend', { id: place.id, version: place.version, days: +days.value }),
          )
          renewSwitch(row(welcome))
        }
        if (u.social || place?.stay)
          button(row(welcome), 'Trả chỗ ở', () =>
            askGame('Trả chỗ ở', 'Trả chỗ ở hiện tại?', () => send('leave')),
          )
        break
      }
      case 'estate':
        estatePage(p, id)
        break
      case 'bag':
      case 'toss': {
        if (key === 'bag') {
          if (id?.lot) tab = 6
          p = characterSheet(p, id, place)
          if (!p) break
          for (const effect of u.tonics || [])
            if (effect.end > s.now)
              line(p, R.stats[effect.stat] + ' +' + effect.points + ' · đến ' + until(effect.end))
          if (u.snack > s.now) line(p, 'Thưởng online ×2 đến ' + until(u.snack))
          if (u.pending?.length) {
            const waiting = el(p, 'div', undefined, 'itemGrid')
            for (const o of u.pending)
            {
              const a = itemTile(el(waiting, 'article'), o)
              button(a, 'Nhận đồ chờ', () => send('collect', { id: o.id }))
              layTile(a)
            }
          }
          const tabs = el(p, 'div', undefined, 'bagCategories')
          R.bags.forEach((v, i) => {
            const b = button(
              tabs,
              '',
              () => {
                tab = i
                show('bag')
              },
              i === tab ? 'kpMain' : '',
            )
            b.append(characterIcon('category', i, 22))
            el(b, 'span', v)
            if (i < 6 && u.usage[i]) el(b, 'small', u.usage[i])
            b.setAttribute('aria-pressed', String(i === tab))
          })
          if (tab === 3 && u.pet) button(row(p), 'Chăm sóc', () => show('petCare'))
          if(tab===5){
 const bar=row(p)
 button(bar,'Trang trí nhà',()=>show('decor',{}))
 button(bar,'Trang trí sân',()=>show('decor',{outside:true}))
 }
 if(tab===6){
            propertyBag(p, id)
            break
          }
        }
        let grip
        if (key === 'bag') {
          const bar = row(p)
          bar.classList.add('bagRoom')
          const most = u.bagLimits[tab]
          el(bar, 'strong', u.usage[tab] + '/' + most + ' ô')
          const gauge = el(bar, 'progress')
          gauge.max = most
          gauge.value = u.usage[tab]
          gauge.classList.toggle('isFull', u.usage[tab] >= most * 0.9)
          const more = R.bagMore(u.bagLevels[tab], tab, c)
          if (more) {
            const cost = R.bagPrice(u.bagLevels[tab], c)
            const grow = button(bar, 'Nới túi', () =>
              askGame('Nới túi', 'Nới ngăn ' + R.bags[tab] + ' thêm ' + more + ' chỗ với giá ' + exactTem(cost) + '? Chỗ mới giữ mãi mãi.', () =>
                send('bagGrow', { bag: tab, price: cost }, 'bag'),
              ),
            )
            grow.disabled = u.coins < cost
            grow.title = 'Thêm ' + more + ' ô · ' + exactTem(cost) + (grow.disabled ? ' · còn thiếu ' + exactTem(cost - u.coins) : '')
          }
          if (id?.slot) button(bar, id.slot + (id.skin ? ' tiệm may' : '') + ' ×', () => show('bag'))
          grip = [1, 3, 4].includes(tab) ? 'Kéo vào ô sáng để mặc, lên món khác để đổi chỗ.' : 'Kéo hai món lên nhau để đổi chỗ.'
        }
        const grid = el(p, 'div', undefined, key === 'bag' ? 'kpItems' : 'itemGrid')
        const list = u.items.filter((o) =>
          key === 'toss'
            ? !o.worn&&o.placed==null
            : inBag(o, id),
        )
        if (!list.length) line(p, 'Chưa có vật phẩm ở đây.')
        const piles = stacks(list)
        const shown = id?.item && list.some((o) => o.id === id.item) ? id.item : piles[0]?.o.id
        for (const { o, count } of piles) {
          const b = button(grid, '', () =>
            key === 'toss' ? toss(o, id) : key === 'bag' ? inspectGear(o) : show('detail', o.id),
          )
          if (key === 'bag') {
            if (o.worn||o.placed!=null) b.classList.add('isWorn')
            b.setAttribute('aria-pressed', String(shown === o.id))
            b.draggable = true
            b.ondragstart = (e) => {
              e.dataTransfer.setData('text/plain', String(o.id))
              if (o.worn || !canWear(o)) return
              const slot = content.querySelector('.gearSlot' + (R.suitOf[o.k] ? '.skinSlot' : ':not(.skinSlot)') + '[data-slot="' + R.goods[o.k][4] + '"]')
              slot?.classList.add('readyToWear')
              b.ondragend = () => slot?.classList.remove('readyToWear')
            }
            b.ondragover = (e) => e.preventDefault()
            b.ondrop = (e) => {
              e.preventDefault()
              send('swap', { id: +e.dataTransfer.getData('text/plain'), target: o.id })
            }
          }
          itemTile(b, o)
          countBadge(b, count)
        }
        if (key === 'bag' && !id?.slot) {
          const free = u.bagLimits[tab] - u.usage[tab]
          // One full page of places is drawn, then whole rows as the bag fills up.
          const empty = Math.min(Math.max(48, Math.ceil(piles.length / 8) * 8) - piles.length, free)
          for (let i = 0; i < empty; i++)
            el(grid, 'span', undefined, 'emptyCell').setAttribute('aria-hidden', 'true')
        }
        if (list.length) shelf(grid, key === 'bag' ? 'bag' + tab : key, { rows: key !== 'bag' })
        if (grip && list.length > 1) el(p, 'small', grip, 'bagHint')
        break
      }
      case 'appraisal': {
        const o = u.items.find((item) => item.id === id.id)
        if (!o) {
          line(p, 'Vật phẩm đã được chuyển đi.')
          link(p, 'bag')
          break
        }
        tab = R.goods[o.k][3] || 0
        const result = el(p, 'section', undefined, 'appraisalResult')
        result.style.setProperty('--quality', R.colors[o.grade])
        el(result, 'small', R.goods[id.box][0] + (id.key ? ' · Mở bằng ' + R.goods[id.key][0].toLowerCase() : id.fee ? ' · Phí mở hộ ' + R.compactTem(id.fee) + ' tem' : ''))
        const icon = button(result, '', () => show('detail', o.id), 'prizeIcon')
        icon.setAttribute('aria-label', 'Xem ' + R.goods[o.k][0])
        icon.append(itemIcon(o.k, 68, o.grade, o.title))
        el(result, 'h3', 'Bạn nhận được ' + R.goods[o.k][0])
        el(result, 'span', R.gradeName(o), 'itemGrade')
        if (o.curse)
          el(
            result,
            'p',
            'Có lời nguyền · −' + o.curse + ' ' + R.stats[R.goods[o.k][5]] + ' khi mặc',
            'prizeCurse',
          )
        const facts = el(result, 'div', undefined, 'prizeDetails')
        itemDetails(facts, o)
        line(result, 'Đã cất vào Nhân vật → ' + R.bags[tab])
        const bar = row(result)
        const from = trail.length > 0
        button(bar, from ? 'Quay lại' : 'Đã rõ', () => (from ? back() : show('bag')))
        const egg = R.eggs.includes(o.k) && smashButton(bar, o.k)
        const see = button(bar, 'Xem vật phẩm', () => show('detail', o.id), egg ? '' : 'kpMain')
        ;(egg || see).focus()
        break
      }
      case 'detail':
        itemDetail(p, id)
        break
      case 'market':
      case 'auction':
      case 'homes': {
        if (!squareLife.isOpen() && key !== 'homes') {
          const r = row(p)
          for (const k of ['market', 'auction']) link(r, k).disabled = k === key
        }
        const entries = s.listings.filter((e) =>
          key === 'homes' ? e.lot : !e.lot && (key === 'market' ? !e.end : e.end),
        )
        if (!entries.length) line(p, key === 'homes' ? 'Chưa có nhà nào được rao hoặc đấu giá.' : 'Chưa có tin. Chọn món trong túi để đăng bán.')
        if (key === 'homes') for (const l of s.lots) if (l.kind === 'hotel' && !l.listing) line(p, '🏨 ' + l.name + ' · Phiên tới: ' + (l.owner ? fmt(l.end) : l.retry ? fmt(l.retry) : 'sắp mở'))
        const grid = el(p, 'div', undefined, 'itemGrid tradingGrid')
        const groups = new Map()
        for (const entry of entries) {
          const group = R.marketKey(entry)
          if (!groups.has(group)) groups.set(group, { e: entry, count: 0 })
          groups.get(group).count++
        }
        for (const { e, count } of groups.values()) {
          const info = name(e.seller) + (e.end ? ' · Đấu giá, chốt ' + until(e.end) : '')
          const a = e.o
            ? itemTile(el(grid, 'article'), e.o, true)
            : card(p, e.name + ' · ' + R.compactTem(e.price) + ' tem', info)
          if (e.o) {
            a.price = e.price
            a.group = R.bags[R.goods[e.o.k][3] || 0]
            showStampAmount(el(a, 'strong'), e.price).append(count > 1 ? ' tem/món · Còn ' + count : ' tem')
            el(a, 'small', info)
          }
          if(e.end) el(a,'small','Bước giá · '+exactTem(e.step))
          if (e.bidder) line(a, 'Dẫn đầu · ' + name(e.bidder))
          if (e.seller === u.id)
            button(a, count > 1 ? 'Rút 1 món' : 'Rút tin', () =>
              send('trade', { id: e.id, action: 'cancel' }),
            ).disabled = !!e.bidder
          else if (e.end) {
            const min=e.price+(e.bidder?e.step:0)
            const price = num(a, 'Giá trả', min,min,Number.MAX_SAFE_INTEGER)
            price.step=e.step
            button(a,'Thêm 1 bước',()=>price.value=+price.value+e.step).disabled=e.bidder===u.id
            button(a, 'Đặt giá', () =>
              send('trade', { id: e.id, price: +price.value, action: 'bid' }),
            ).disabled = e.bidder === u.id
          } else
            button(a, 'Mua', () => {
              const buy = (n) => send('trade', { id: e.id, action: 'buy', price: e.price, count: n })
              if (count === 1) return buy(1)
              buyCount(e.o, e.price, buy, { most: Math.min(count, 500) })
            })
        }
        if (key !== 'homes') shelf(grid, key, { groups: R.bags.slice(0, 6), priced: true })
        break
      }
      case 'garage':
      case 'repair':
        garagePage(p, key, id)
        break
      case 'tailor':
        tailorPage(p)
        break
      case 'salon':
        salonPage(p)
        break
      case 'depot':
      case 'secondhand':
        depotPage(p, key, id)
        break
      case 'capture':
        capturePage(p, id)
        break
      case 'zoo':
      case 'boarding':
        zooPage(p, key)
        break
      case 'event':
      case 'eventSet':
        eventPage(p, key)
        break
      case 'petShop':
      case 'petCare':
      case 'petRace':
      case 'vet':
        petPage(p, key)
        break
      case 'flair':
        flairPage(p)
        break
      case 'shop':
      case 'fashion': {
        if (!squareLife.isOpen()) link(row(p), 'flair')
        const groups =
          key === 'shop' ? ['Đồ ăn', 'Nước tăng lực', 'Cỏ may mắn', 'Đồ nghịch', 'Lễ vật', 'Bắt thú', 'Chìa khoá'] : ['Áo', 'Mũ', 'Kính', 'Sau lưng', 'Cầm tay', 'Phụ kiện']
        const trial = key === 'fashion' && fittingStage(p, () => ({ gear: tried() }))
        const grid = el(trial ? trial.shelf : p, 'div', undefined, 'itemGrid kpStore')
        for (const [k, [, , cost, category, slot]] of Object.entries(R.goods)) {
          if (R.petFood[k] || R.pets.includes(k) || R.vehicleKeys.includes(k) || R.eggs.includes(k)) continue
          const keyed = R.keyKinds.includes(k)
          if ((!cost && k !== 'scissors' && !keyed) || !!category !== (key === 'fashion')) continue
          const price = R.discounted(k === 'thread' ? c.thread : k === 'lasso' ? c.lassoPrice : cost || 0, u.perks, 'bargain', c)
          const drink = R.tonics.includes(k)
          const group = keyed ? 'Chìa khoá' : k === 'lasso' ? 'Bắt thú' : R.clovers[k] ? 'Cỏ may mắn' : R.pranks.includes(k) ? 'Đồ nghịch' : category
            ? groups.includes(slot)
              ? slot
              : 'Phụ kiện'
            : drink
              ? 'Nước tăng lực'
              : R.snacks[k]
                ? 'Đồ ăn'
                : 'Lễ vật'
          const a = itemTile(el(grid, 'article'), { k, grade: 0 }, true)
          a.group = group
          a.price = price
          if (cost) buyMany(a, k, price)
          else {
            if (keyed) el(a, 'small', 'Có ' + u.items.filter((o) => o.k === k).length + ' chìa', 'keyOwned')
            button(a, keyed ? 'Không bán' : 'Ngưng bán').disabled = true
          }
          if (trial) tryOn(a, k, trial)
        }
        if (trial) trial.refresh()
        shelf(grid, key, { groups, priced: true })
        break
      }
      case 'lottery': {
        lotteryPage(p)
        break
      }
      default:
        community(p, key, id)
    }
    content.scrollTop = top
    innerTops.forEach((n, i) => {
      const part = n && content.querySelector(bagScroll[i])
      if (part) part.scrollTop = n
    })
    if (key === 'bag' && !sameView && !sameBag && id && content.clientWidth < 680) {
      const right = content.querySelector('.characterRight')
      content.scrollTop += right.getBoundingClientRect().top - content.getBoundingClientRect().top
    }
  }
  // The ticket being filled in survives a purchase and a refresh of the page.
  const ticket = { digits: [0, 0, 0], count: 1 }
  const lotoCall = { number: 0, last: null }
  function balls(parent, number, cls = '') {
    const line = el(parent, 'span', undefined, 'lotBalls ' + cls)
    for (const d of String(number)) el(line, 'b', d)
    return line
  }
  function lotteryPage(p) {
    const q = s.lottery
    const price = s.cfg.ticket
    const stall = el(p, 'section', undefined, 'lotStall')
    const board = el(stall, 'div', undefined, 'lotBoard')
    el(board, 'small', 'Giải hôm nay · kỳ ' + q.date.split('-').reverse().join('/'))
    const pot = showStampAmount(el(board, 'strong'), q.sales + q.fund)
    pot.append(stampIcon())
    const clockText = el(board, 'span', '', 'lotClock')
    const split = el(board, 'small')

    // One paper ticket with three wheels.
    const paper = el(stall, 'div', undefined, 'lotPaper')
    el(paper, 'em', 'Chọn 3 số từ 1 đến 9')
    const wheels = el(paper, 'div', undefined, 'lotWheels')
    const faces = ticket.digits.map((_, i) => {
      const wheel = el(wheels, 'div', undefined, 'lotWheel')
      const up = button(wheel, '▲', () => turn(1))
      const face = el(wheel, 'output')
      const down = button(wheel, '▼', () => turn(-1))
      up.setAttribute('aria-label', 'Tăng số thứ ' + (i + 1))
      down.setAttribute('aria-label', 'Giảm số thứ ' + (i + 1))
      function turn(step) {
        const now = ticket.digits[i]
        ticket.digits[i] = now ? ((now + step + 8) % 9) + 1 : step > 0 ? 1 : 9
        refresh()
      }
      wheel.onwheel = (e) => {
        e.preventDefault()
        turn(e.deltaY < 0 ? 1 : -1)
      }
      return face
    })
    let rolling = false
    button(paper, '🎲 Bốc ngẫu nhiên', () => {
      if (rolling) return
      rolling = true
      let left = motionPreference?.matches ? 1 : 12
      const spin = setInterval(() => {
        ticket.digits = ticket.digits.map(() => 1 + Math.floor(Math.random() * 9))
        if (!--left || !paper.isConnected) {
          clearInterval(spin)
          rolling = false
        }
        refresh()
      }, 55)
    })
    const amount = el(paper, 'div', undefined, 'lotCount')
    const less = button(amount, '−', () => setCount(ticket.count - 1))
    less.setAttribute('aria-label', 'Bớt một vé')
    const count = el(amount, 'input')
    count.type = 'number'
    count.min = 1
    count.setAttribute('aria-label', 'Số vé')
    count.oninput = () => setCount(+count.value, true)
    count.onblur = () => setCount(ticket.count)
    const more = button(amount, '+', () => setCount(ticket.count + 1))
    more.setAttribute('aria-label', 'Thêm một vé')
    for (const n of [5, 10]) button(amount, n + ' vé', () => setCount(n))
    function setCount(n, typing) {
      ticket.count = Math.max(1, Math.min(1000000, Math.floor(n) || 1))
      if (!typing) count.value = ticket.count
      refresh()
    }
    const buy = buyButton(
      paper,
      price,
      () => send('lotto', { number: ticket.digits.join(''), price, count: ticket.count }),
      'kpMain',
    )
    const hint = el(paper, 'small')
    function refresh() {
      faces.forEach((face, i) => (face.textContent = ticket.digits[i] || '?'))
      const cost = price * ticket.count
      const ready = ticket.digits.every(Boolean)
      buy.disabled = rolling || !ready || cost > s.me.coins
      setPrice(buy, cost)
      const sunday = !s.cfg.lottoSunday
        ? ''
        : R.isSunday(q.date)
          ? ' Kỳ này là chủ nhật: đủ ' + s.cfg.lottoBuyers + ' người mua thì số quay lấy từ các vé đã bán, chắc chắn có người trúng giải lớn! Hiện có ' + q.buyers + ' người mua.'
          : ' Kỳ chủ nhật đủ ' + s.cfg.lottoBuyers + ' người mua là chắc chắn có người trúng giải lớn.'
      hint.textContent = (!ready
        ? 'Chọn đủ 3 số hoặc bốc ngẫu nhiên.'
        : cost > s.me.coins
          ? 'Bạn còn thiếu ' + R.compactTem(cost - s.me.coins) + ' tem.'
          : 'Đúng cả 3 số chia giải lớn (1/729).' +
            (s.cfg.lottoSmall ? ' Đúng 2 số đúng vị trí nhận tới ' + s.cfg.lottoSmall + ' tem mỗi vé (1/30).' : '')) + sunday
    }
    setCount(ticket.count)

    const mine = el(p, 'section', undefined, 'lotMine')
    el(mine, 'h3', 'Vé của bạn')
    const held = new Map()
    for (const x of q.tickets) held.set(x.number, (held.get(x.number) || 0) + x.count)
    const stubs = el(mine, 'div', undefined, 'lotStubs')
    for (const [number, n] of held) {
      const stub = button(stubs, '', () => {
        ticket.digits = [...number].map(Number)
        refresh()
        content.scrollTop = 0
      })
      stub.title = 'Chọn lại số này'
      balls(stub, number)
      el(stub, 'small', '× ' + n.toLocaleString('vi-VN') + ' vé')
    }
    if (!held.size) line(mine, 'Chưa có vé cho kỳ này.')

    const past = el(p, 'section', undefined, 'lotPast')
    el(past, 'h3', 'Kết quả các kỳ trước')
    q.results.forEach((x, i) => {
      const r = el(past, 'div', undefined, 'lotResult' + (i ? '' : ' newest'))
      el(r, 'small', x.date.split('-').reverse().slice(0, 2).join('/'))
      balls(r, x.number)
      el(r, 'span', x.count ? x.count + ' vé trúng · mỗi vé ' + R.compactTem(x.each) + ' tem' : 'Không ai trúng giải lớn, dồn sang kỳ sau')
      if (x.near) el(r, 'small', 'Giải nhì · ' + x.near + ' vé · mỗi vé ' + R.compactTem(x.nearEach) + ' tem', 'lotNear')
    })
    if (!q.results.length) line(past, 'Kỳ đầu tiên quay lúc 17:00.')

    const opened = q.date
    const end = Date.parse(q.date + 'T17:00:00+07:00')
    clearInterval(clock)
    const tick = () => {
      if (!board.isConnected) return clearInterval(clock)
      const now = s.lottery
      // The draw happened while the window was open: show the new result.
      if (now.date !== opened) {
        clearInterval(clock)
        return show('lottery')
      }
      const left = Math.max(0, Math.ceil(townSky.wait(s.clock, end, Date.now() + offset) / 1000))
      const part = (n) => String(n).padStart(2, '0')
      clockText.textContent = left
        ? 'Quay sau ' + part(Math.floor(left / 3600)) + ':' + part(Math.floor(left / 60) % 60) + ':' + part(left % 60)
        : 'Đang quay số…'
      showStampAmount(pot, now.sales + now.fund)
      pot.append(stampIcon())
      split.textContent = 'Tiền vé ' + R.compactTem(now.sales) + ' + quỹ ' + R.compactTem(now.fund)
    }
    clock = setInterval(tick, 1000)
    tick()
  }
  function lotoPage(p) {
    const stall = el(p, 'section', undefined, 'lotStall')
    const board = el(stall, 'div', undefined, 'lotBoard')
    el(board, 'small', 'Lô tô đầu ngõ')
    el(board, 'strong', 'Trúng 15').append(stampIcon())
    el(board, 'span', 'Chọn một số, người gọi bốc ngay', 'lotClock')
    const paper = el(stall, 'div', undefined, 'lotPaper')
    const grid = el(paper, 'div', undefined, 'lotoGrid')
    const cells = Array.from({ length: 9 }, (_, i) =>
      button(grid, String(i + 1), () => {
        lotoCall.number = i + 1
        refresh()
      }),
    )
    const play = buyButton(
      paper,
      2,
      async () => {
        play.disabled = true
        const v = await api('loto', { number: lotoCall.number })
        if (!grid.isConnected) return
        const called = v?.feedback?.match(/gọi số (\d)/)
        if (called) {
          lotoCall.last = +called[1]
          refresh()
          note.textContent = v.feedback
        }
      },
      'kpMain',
      'Chơi',
    )
    const hint = el(paper, 'small')
    function refresh() {
      const wait = Math.max(0, Math.ceil(((s.me.nextLoto || 0) - Date.now() - offset) / 1000))
      cells.forEach((b, i) => {
        b.className = (i + 1 === lotoCall.number ? 'picked' : '') + (i + 1 === lotoCall.last ? ' called' : '')
        b.setAttribute('aria-pressed', String(i + 1 === lotoCall.number))
      })
      play.disabled = !lotoCall.number || wait > 0 || s.me.coins < 2
      hint.textContent = wait
        ? 'Lượt sau còn ' + wait + ' giây.' + (lotoCall.last ? ' Vừa gọi số ' + lotoCall.last + '.' : '')
        : lotoCall.number
          ? 'Cơ hội trúng 1/9.'
          : 'Chọn một số từ 1 đến 9.'
    }
    clearInterval(clock)
    clock = setInterval(() => (grid.isConnected ? refresh() : clearInterval(clock)), 500)
    refresh()
  }
  async function visitNPC(key, id) {
    if (s.level !== 'resident') {
      show('home')
      return
    }
    if (box.open) box.close()
    squareLife.clear()
    if (!squareLife.enabled()) {
      if (!district) leaveArea()
      await enterArea(9)
    }
    if (!squareLife.route(key, id) && squareLife.enabled()) show(key, id)
  }
  // The same effects as floatText, for names written in windows.
  function dressText(node, look = []) {
    if (!look.length) return node
    const pick = (group) => R.flair[look.find((k) => R.flair[k][1] === group)]?.[3]
    const paint = pick('color'),
      edge = pick('edge')
    const css = node.style
    if (look.includes('bold')) css.fontWeight = 900
    if (look.includes('italic')) css.fontStyle = 'italic'
    css.textDecorationLine = ['underline', 'strike'].filter((k) => look.includes(k)).map((k) => (k === 'strike' ? 'line-through' : k)).join(' ')
    // A gradient needs its own box so the outline can sit behind it.
    if (paint) css.color = paint === 'rainbow' ? '#ffb3e6' : paint[Math.floor(paint.length / 2)]
    const shadows = []
    if (edge) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) shadows.push(x + 'px ' + y + 'px 0 ' + edge)
    if (look.includes('shadow')) shadows.push('2px 3px 1px #000a')
    if (look.includes('glow')) shadows.push('0 0 8px currentColor')
    css.textShadow = shadows.join(', ')
    return node
  }
  // Chat text with a resident's own effects. It never gets a background, that is kept for the town's messages.
  // Faces are ordinary emoji in the message and are painted from emoji.png wherever it is shown.
  const faces = new RegExp('(' + [...R.emoji].map((x) => x.replace('\uFE0F', '\uFE0F?')).join('|') + ')', 'u')
  const hasFace = (text) => faces.test(text)
  function faceIcon(ch) {
    const i = document.createElement('i'), n = R.emoji.findIndex((x) => x.replace('\uFE0F', '') === ch.replace('\uFE0F', ''))
    i.className = 'face'
    i.style.cssText = '--x:' + (n % 8) + ';--y:' + Math.floor(n / 8)
    i.setAttribute('role', 'img')
    i.setAttribute('aria-label', ch)
    return i
  }
  function chatText(node, text, look = []) {
    const has = (k) => look.includes(k)
    const paint = R.chatInks[look.find((k) => R.chatInks[k])]
    const css = node.style
    node.className = 'chatText'
    css.cssText = ''
    if (has('bold')) css.fontWeight = 800
    if (has('italic')) css.fontStyle = 'italic'
    css.textDecorationLine = [has('underline') && 'underline', has('strike') && 'line-through'].filter(Boolean).join(' ')
    if (paint) css.color = paint[0]
    if (has('shadow')) css.textShadow = '1px 2px 1px #0003'
    if (has('glow')) css.textShadow = '0 0 6px ' + (paint?.[1] || paint?.[0] || '#d59a1c') + '99'
    node.replaceChildren()
    const chars = [...text]
    // Letters are coloured one by one, so gradients survive line breaks and the wave.
    if (!has('wave') && !(paint?.length > 1)) {
      if (!hasFace(text)) node.textContent = text
      else for (const part of text.split(faces)) if (part) node.append(hasFace(part) ? faceIcon(part) : part)
      // One to three faces alone are shown large.
      const rest = text.split(faces).filter((_, i) => !(i % 2)).join('').trim()
      node.classList.toggle('onlyFaces', !rest && node.childElementCount > 0 && node.childElementCount < 4)
      return node
    }
    node.classList.toggle('wave', has('wave'))
    node.classList.toggle('rainbow', has('rainbow'))
    let i = 0
    for (const part of text.split(faces).flatMap((x, j) => (j % 2 ? [x] : x.split(/(\s+)/))).filter(Boolean)) {
      if (hasFace(part)) {
        node.append(faceIcon(part))
        i++
        continue
      }
      if (!part.trim()) {
        node.append(part)
        i += [...part].length
        continue
      }
      const word = el(node, 'span', part)
      const at = i / Math.max(1, chars.length - 1)
      if (paint?.length > 1) word.style.color = paint[Math.min(paint.length - 1, Math.round(at * (paint.length - 1)))]
      word.style.animationDelay = -(i % 24) * 90 + 'ms'
      i += [...part].length
    }
    return node
  }
  // The small line under a name tells who is talking.
  function chatRole(m) {
    if (m.note) return m.note
    if (m.kind === 'npc') return R.npcs[m.role]?.[1] === m.name ? 'Nhân vật' : R.npcs[m.role]?.[1] || 'Nhân vật'
    if (m.kind === 'loa') return m.sender ? 'Loa cư dân' : 'Loa phát thanh'
    if (m.kind === 'town') return m.as ? R.officeShort(m.as) + ' · Thông báo' : m.sender ? 'Thông báo' : 'Tin khu phố'
    // The highest office held right now, then the title worn right now.
    const who = s.roster.find((v) => v.id === m.sender)
    if (who?.office) return R.officeShort(who.office)
    return who?.title ? titleText(who.title, who.awards, who.titleRank) : 'Cư dân'
  }
  function chatLine(m) {
    // Lines saved before kinds existed.
    if (!m.kind) {
      const role = m.sender ? undefined : Object.keys(R.npcs).find((k) => R.npcName(s.npc, k) === m.name)
      m = { ...m, role, kind: m.sender ? 'resident' : role ? 'npc' : /^(📢|Loa phường)/u.test(m.name) ? 'loa' : 'town' }
    }
    const row = document.createElement('p')
    row.className = 'chatLine ' + m.kind + (m.sender === s.me.id ? ' mine' : '')
    const who = el(row, 'span', undefined, 'chatWho')
    // The background already marks a loudspeaker, so its icon gives way to the name.
    const full = m.name.replace(/^📢 /u, ''), letters = [...full]
    el(who, 'strong', letters.length > 10 ? letters.slice(0, 10).join('').trimEnd() + '…' : full).title = full
    const role = el(who, 'small', chatRole(m))
    // The full office name shows on hover.
    const office = m.kind === 'town' ? m.as : m.kind === 'resident' && s.roster.find((v) => v.id === m.sender)?.office
    role.title = office ? R.offices[office] : role.textContent
    // Residents talk in bubbles, one's own on the right. The town's lines stay full-width strips.
    const talk = m.kind === 'resident'
    chatText(el(talk ? el(row, 'span', undefined, 'chatBubble') : row, 'span'), m.msg, talk ? m.look : [])
    return row
  }
  let flairTarget = 'name'
  let flairTry = null
  // Small canvases that share one repaint loop while their page is open.
  function boards() {
    const painters = []
    return {
      board(parent, w, h, paint, cls) {
        const view = el(parent, 'canvas', undefined, cls)
        const ratio = Math.max(2, Math.ceil(window.devicePixelRatio || 1))
        view.width = w * ratio
        view.height = h * ratio
        const g = view.getContext('2d')
        painters.push(() => {
          g.setTransform(ratio, 0, 0, ratio, 0, 0)
          g.clearRect(0, 0, w, h)
          paint(g)
        })
        return view
      },
      repaint: () => painters.forEach((run) => run()),
      animate(stage) {
        if (motionPreference?.matches) return
        const timer = setInterval(() => {
          if (!stage.isConnected) return clearInterval(timer)
          painters.forEach((run) => run())
        }, 90)
      },
    }
  }
  // Town property is sold back at the depot's rate and the budget keeps the money.
  const sellTown = (what, offer, action, data) => () =>
    askGame('Bán', 'Bán ' + what + '? Ngân sách khu phố nhận ' + exactTem(offer) + '.', () => send(action, { ...data, price: offer }))
  let signTarget = 'name'
  let signTry = null
  function townSignPage(p) {
    const town = s.town,
      chief = s.me.id === s.chief
    if (!chief) signTry = null
    let draft = town.slogan
    const { board, repaint, animate } = boards()
    const shown = () => {
      const look = { ...town, slogan: draft }
      if (signTry) look[signTarget + '_look'] = R.flairWith(town[signTarget + '_look'], signTry, true)
      if (signTry && signTarget === 'slogan' && !draft) look.slogan = 'Biểu ngữ của khu phố'
      return look
    }
    const stage = board(p, 360, 76, (g) => paintTownSign(g, shown(), 180, 10), 'signStage')
    stage.setAttribute('role', 'img')
    stage.setAttribute('aria-label', R.townTitle(town) + (town.slogan ? ' · ' + town.slogan : ''))
    if (!chief) {
      line(p, s.chief ? 'Khu phố trưởng ' + name(s.chief) + ' phụ trách biểu ngữ và hiệu ứng.' : 'Khi có khu phố trưởng, người đó sẽ phụ trách biểu ngữ và hiệu ứng.')
      for (const [target, text] of Object.entries(R.townTargets))
        line(p, text + ' · ' + (town.owned[target].map((k) => R.flair[k][0]).join(', ') || 'chưa có hiệu ứng'))
      return
    }
    const banner = card(p, 'Biểu ngữ', 'Miễn phí, tối đa ' + R.sloganMax + ' ký tự. Để trống để gỡ.')
    const text = input(banner, 'Nội dung biểu ngữ', draft)
    text.maxLength = R.sloganMax
    text.oninput = () => {
      draft = text.value.replace(/\s+/g, ' ').trim()
      repaint()
    }
    button(banner, 'Treo biểu ngữ', () => send('townSlogan', { text: text.value }), 'kpMain')

    const shop = el(p, 'section', undefined, 'signShop')
    el(shop, 'h3', 'Hiệu ứng chữ · Ngân sách ' + exactTem(s.tax))
    const nav = row(shop)
    for (const [key, label] of Object.entries(R.townTargets))
      button(nav, label, () => {
        signTarget = key
        signTry = null
        show('townSign')
      }, key === signTarget ? 'kpMain' : '').setAttribute('aria-pressed', key === signTarget)
    const hint = el(shop, 'p', undefined, 'flairHint')
    const tiles = []
    const refresh = () => {
      hint.textContent = signTry
        ? 'Đang thử ' + R.flair[signTry][0] + '. Chỉ mình bạn thấy.'
        : 'Bấm vào chữ mẫu để thử. Hiệu ứng thuộc về khu phố, khu phố trưởng sau vẫn dùng được. Tắt hiệu ứng để bán lại.'
      for (const [key, view] of tiles) view.setAttribute('aria-pressed', key === signTry)
      repaint()
    }
    const sample = signTarget === 'name' ? R.townTitle(town) : 'Biểu ngữ'
    for (const [group, title] of Object.entries(R.flairGroups)) {
      el(shop, 'h4', title + (group === 'style' ? ' · Dùng nhiều kiểu cùng lúc' : ' · Chọn một'))
      const grid = el(shop, 'div', undefined, 'flairGrid')
      for (const [key, [label, kind]] of Object.entries(R.flair)) {
        if (kind !== group) continue
        const a = el(grid, 'article', undefined, 'kpCard flairTile')
        const view = button(a, '', () => {
          signTry = signTry === key ? null : key
          refresh()
        }, 'flairSample')
        view.setAttribute('aria-label', 'Thử ' + label)
        board(view, 130, 34, (g) => floatText(g, sample, 65, 22, { size: 15, look: [key], max: 118 }))
        tiles.push([key, view])
        el(a, 'strong', label)
        const price = R.flairPrice(key, null, s.cfg),
          on = town[signTarget + '_look'].includes(key),
          data = { target: signTarget, key }
        const act = (action, extra) => () => {
          signTry = null
          return send(action, { ...data, ...extra })
        }
        if (town.owned[signTarget].includes(key)) {
          button(a, on ? '✓ Đang dùng' : 'Dùng', act('townFlairSet', { on: !on }), on ? 'kpMain' : '').setAttribute('aria-pressed', on)
          if (!on) {
            const offer = R.townResale(price, s.cfg)
            el(a, 'small', 'Bán lại ' + exactTem(offer))
            button(a, 'Bán', sellTown(label + ' cho ' + R.townTargets[signTarget].toLowerCase(), offer, 'townFlairSell', data))
          }
        } else {
          const buy = buyButton(a, price, act('townFlairBuy', { price }))
          buy.disabled = s.tax < price
          if (s.tax < price) el(a, 'small', 'Ngân sách thiếu ' + exactTem(price - s.tax))
        }
      }
    }
    refresh()
    animate(stage)
  }
  function townNameForm(p) {
    const a = card(p, 'Biển hiệu khu phố', 'Hiện trên bảng hiệu ở sân và trên bản đồ. Khu phố trưởng cũng sửa được biểu ngữ.')
    const bar = row(a)
    const field = input(bar, 'Khu phố …', s.town.name)
    field.maxLength = R.townNameMax + 8
    const banner = input(bar, 'Biểu ngữ', s.town.slogan)
    banner.maxLength = R.sloganMax
    button(bar, 'Lưu biển hiệu', () => send('townName', { name: field.value, slogan: banner.value }), 'kpMain')
  }
  function appointForm(p) {
    const a = card(
      p,
      'Khu phố trưởng · ' + (s.chief ? name(s.chief) : 'chưa có'),
      'Người được chỉ định nhận chức ngay và giữ đến hết tháng, theo cam kết chính sách của họ. Người thôi chức nhận lương theo số ngày đã làm.',
    )
    const people = s.roster.filter((v) => v.id !== s.chief && v.management?.housed && !v.management.test)
    const bar = row(a)
    if (people.length) {
      const who = select(bar, 'Cư dân', people.map((v) => [v.id, v.name]))
      button(bar, 'Chỉ định', () => {
        const id = +who.value
        askGame('Chỉ định', 'Để ' + name(id) + ' làm khu phố trưởng' + (s.chief ? ' thay ' + name(s.chief) : '') + '? Kết quả khảo sát bắt đầu lại.', () => send('appoint', { id }))
      }, 'kpMain')
    } else line(a, 'Chưa có cư dân nào khác đang có chỗ ở.')
    if (s.chief)
      button(bar, 'Miễn nhiệm', () =>
        askGame('Miễn nhiệm', name(s.chief) + ' thôi làm khu phố trưởng? Ủy ban tạm quản khu phố đến kỳ bầu cử tới.', () => send('appoint', { id: 0 })))
  }
  const starText = (n) => n.toLocaleString('vi-VN') + '★'
  // Kept outside the page, which redraws when the town changes.
  let surveyDraft = {}
  function chiefOpinion(p) {
    const o = s.opinion
    if (!o) return
    const c = s.cfg,
      keys = Object.keys(R.survey)
    if (s.chief !== s.me.id) {
      const used = s.me.reviews?.length || 0,
        left = Math.max(0, c.chiefReviews - used)
      const a = card(p, 'Phiếu khảo sát · còn ' + left + ' / ' + c.chiefReviews + ' lượt', left ? 'Bạn thấy ' + name(s.chief) + ' làm việc thế nào? Phiếu không ghi tên bạn.' : 'Bạn đã góp ý đủ trong nhiệm kỳ này. Cảm ơn bạn!')
      if (left) {
        if (surveyDraft.id !== s.chief) surveyDraft = { id: s.chief, stars: keys.map(() => 0) }
        const { stars } = surveyDraft
        let submit
        keys.forEach((key, i) => {
          const line = el(a, 'div', undefined, 'surveyRow')
          el(line, 'span', R.survey[key])
          const group = el(line, 'div', undefined, 'surveyStars')
          const paint = () =>
            [...group.children].forEach((b, n) => {
              b.textContent = n < stars[i] ? '★' : '☆'
              b.setAttribute('aria-pressed', n + 1 === stars[i])
            })
          for (let n = 1; n <= 5; n++)
            button(group, '☆', () => {
              stars[i] = n
              paint()
              submit.disabled = stars.includes(0)
            }).setAttribute('aria-label', R.survey[key] + ' · ' + n + ' sao')
          paint()
        })
        submit = button(a, 'Gửi khảo sát', () => {
          const sent = [...stars]
          surveyDraft = {}
          return send('rateChief', { id: s.chief, stars: sent })
        }, 'kpMain')
        submit.disabled = stars.includes(0)
      }
    }
    const b = card(
      p,
      'Độ hài lòng · ' + (o.percent === null ? 'chưa đủ phiếu' : o.percent.toLocaleString('vi-VN') + '%'),
      o.raters + ' cư dân đã góp ý' + (o.percent === null ? ', cần ít nhất ' + c.chiefRaters + '. Khi chưa đủ, lương tính ở mức ' + R.chiefTiers[1] + '.' : '. Mỗi người tính một phần bằng nhau.'),
    )
    if (o.stars) keys.forEach((key, i) => line(b, R.survey[key] + ' · ' + starText(o.stars[i])))
    const steps = el(b, 'div', undefined, 'payTiers')
    R.chiefTiers.forEach((label, n) => {
      const cell = el(steps, 'div', undefined, n === o.tier ? 'now' : '')
      el(cell, 'small', n ? 'Từ ' + c['chiefMark' + n] + '%' : 'Dưới ' + c.chiefMark1 + '%')
      el(cell, 'strong', label)
      el(cell, 'span', exactTem(c['chiefPay' + n]))
    })
    line(b, 'Lương trả cuối nhiệm kỳ từ ngân sách, theo số ngày tại nhiệm. Ngân sách thiếu thì chỉ trả phần còn lại.')
  }
  function flairPage(p) {
    const u = s.me
    const mine = {
      name: [], title: [], chat: [], ...u.flair,
      owned: { name: [], title: [], chat: [], ...u.flair?.owned },
    }
    const chatting = flairTarget === 'chat'
    const label = u.title ? titleText(u.title, u.awards, u.titleRank) : ''
    const words = { name: u.name, title: label || 'Danh hiệu của bạn' }
    const colors = { name: '#fff', title: rankColors[u.titleRank || u.awards[u.title] || 0] }
    const looks = () => ({
      name: mine.name,
      title: mine.title,
      chat: mine.chat,
      ...(flairTry && { [flairTarget]: R.flairWith(mine[flairTarget], flairTry, true) }),
    })
    const { board, repaint, animate } = boards()
    // The preview stays in view on the left while the shelf scrolls on the right.
    const room = el(el(p, 'div', undefined, 'flairRoom'), 'div', undefined, 'flairLayout')
    const side = el(room, 'div', undefined, 'flairSide')
    const shelf = el(room, 'div', undefined, 'flairShelf')
    const stage = board(side, 200, 200, (g) => {
      figure(g, { ...u, hat: false, snack: false, facing: 5 }, 100, 188, 96)
      const look = looks()
      floatText(g, u.name, 100, 64, { size: 18, look: look.name, max: 184 })
      if (label || flairTarget === 'title') {
        const rank = u.title ? u.titleRank || u.awards[u.title] || 0 : 0
        const half = floatText(g, words.title, rank ? 109 : 100, 34, { size: 15, color: colors.title, look: look.title, max: rank ? 160 : 184 })
        paintRank(g, u.title, rank, 109, 19, half, { still: true })
      }
    }, 'flairStage')
    stage.setAttribute('role', 'img')
    stage.setAttribute('aria-label', 'Xem trước tên và danh hiệu')
    // Chat is tried on a scrap of the chat window instead of over the head.
    const talk = chatting && el(side, 'div', undefined, 'chatDemo')
    stage.hidden = chatting
    const tools = el(side, 'div', undefined, 'flairTools')
    const nav = row(tools)
    const hint = el(tools, 'p', undefined, 'flairHint')
    for (const [key, text] of Object.entries(R.flairTargets))
      button(nav, text, () => {
        flairTarget = key
        flairTry = null
        show('flair')
      }, key === flairTarget ? 'kpMain' : '').setAttribute('aria-pressed', key === flairTarget)
    if (flairTarget === 'title' && !label) {
      line(shelf, 'Bạn chưa đeo danh hiệu. Hiệu ứng mua ở đây sẽ hiện khi bạn đeo.')
      button(shelf, 'Chọn danh hiệu', () => show('bag', 'titles'))
    }
    const tiles = []
    const refresh = () => {
      hint.textContent = flairTry
        ? 'Đang thử ' + R.flair[flairTry][0] + '. Chỉ mình bạn thấy.'
        : 'Bấm vào chữ mẫu để thử. Mua một lần dùng mãi, bật tắt miễn phí.'
      for (const [key, view] of tiles) view.setAttribute('aria-pressed', key === flairTry)
      if (talk)
        talk.replaceChildren(
          chatLine({ kind: 'npc', role: 'shop', name: R.npcName(s.npc, 'shop'), msg: 'Chữ này hợp với bạn đó!' }),
          chatLine({ kind: 'resident', sender: u.id, name: u.name, look: looks().chat, msg: 'Chào cả phố, tối nay ra sân chơi nhé!' }),
        )
      repaint()
    }
    if (chatting) line(shelf, 'Áp dụng cho tin bạn nhắn từ lúc bật. Màu nền được dành riêng cho tin của khu phố.')
    for (const [group, title] of Object.entries(R.flairGroups)) {
      if (chatting && group === 'edge') continue
      el(shelf, 'h4', title + (group === 'style' ? ' · Dùng nhiều kiểu cùng lúc' : ' · Chọn một'))
      const grid = el(shelf, 'div', undefined, 'flairGrid')
      for (const [key, [text, kind]] of Object.entries(R.flair)) {
        if (kind !== group) continue
        const a = el(grid, 'article', undefined, 'kpCard flairTile')
        const sample = button(a, '', () => {
          flairTry = flairTry === key ? null : key
          refresh()
        }, 'flairSample')
        sample.setAttribute('aria-label', 'Thử ' + text)
        if (chatting) {
          sample.classList.add('paper')
          chatText(el(sample, 'span'), 'Chào cả phố', [key])
        } else board(sample, 130, 34, (g) => floatText(g, words[flairTarget], 65, 22, { size: 15, color: colors[flairTarget], look: [key], max: 118 }))
        tiles.push([key, sample])
        el(a, 'strong', text)
        const owned = mine.owned[flairTarget].includes(key)
        const on = mine[flairTarget].includes(key)
        const price = R.flairPrice(key, u.perks, s.cfg)
        const act = (action, data) => () => {
          flairTry = null
          return send(action, { target: flairTarget, key, ...data }, 'flair')
        }
        if (owned) button(a, on ? '✓ Đang dùng' : 'Dùng', act('flairSet', { on: !on }), on ? 'kpMain' : '').setAttribute('aria-pressed', on)
        else {
          const buy = buyButton(a, price, act('flairBuy', { price }))
          buy.disabled = u.coins < price
          if (buy.disabled) el(a, 'small', 'Thiếu ' + exactTem(price - u.coins))
        }
      }
    }
    refresh()
    animate(stage)
  }
  // The resident in large on the left, what is for sale on the right. A click on the picture turns them around.
  function fittingStage(p, dressed) {
    const { board, repaint } = boards()
    const room = el(el(p, 'div', undefined, 'flairRoom'), 'div', undefined, 'flairLayout')
    const side = el(room, 'div', undefined, 'flairSide'), shelf = el(room, 'div', undefined, 'flairShelf')
    let facing = 5
    const stage = board(side, 200, 200, (g) => figure(g, { ...s.me, hat: false, snack: false, ...dressed(), facing }, 100, 184, 144), 'flairStage canTurn')
    stage.tabIndex = 0
    stage.title = 'Bấm để xoay người'
    stage.setAttribute('role', 'button')
    stage.setAttribute('aria-label', 'Xem trước nhân vật. Bấm để xoay người')
    const face = (n) => { facing = n; repaint() }
    stage.onclick = () => face(turned.next[facing])
    stage.onkeydown = (e) => {
      if (!['Enter', ' '].includes(e.key)) return
      e.preventDefault()
      stage.onclick()
    }
    return { shelf, repaint, face, tools: el(side, 'div', undefined, 'flairTools') }
  }
  // Clothes tried on in the shop, one for each place on the body.
  let fitting = []
  const tried = () => (s.me.gear || []).filter((k) => !fitting.some((f) => R.goods[f][4] === R.goods[k][4])).concat(fitting)
  function tryOn(tile, k, trial) {
    const doll = tile.querySelector('.kpMirror')
    const mark = () => {
      tile.classList.toggle('isTrying', fitting.includes(k))
      doll?.setAttribute('aria-pressed', String(fitting.includes(k)))
    }
    if (!trial.refresh) {
      trial.marks = []
      const hint = el(trial.tools, 'p', undefined, 'flairHint')
      const off = button(row(trial.tools), 'Bỏ thử', () => { fitting = []; trial.refresh() })
      trial.refresh = () => {
        for (const paint of trial.marks) paint()
        off.hidden = !fitting.length
        hint.textContent = fitting.length
          ? 'Đang thử ' + fitting.map((v) => R.goods[v][0]).join(', ') + '. Chỉ mình bạn thấy.'
          : 'Bấm vào món đồ để mặc thử, thử được nhiều món cùng lúc. Mua xong, mở Nhân vật và chọn Mặc.'
        trial.repaint()
      }
    }
    // A ring or a phone is too small to be seen on anybody. Trousers and shoes show on a look of one's own.
    if (!doll && !(['pants', 'shoes'].includes(k) && s.me.body)) return
    trial.marks.push(mark)
    const toggle = () => {
      const on = !fitting.includes(k)
      fitting = fitting.filter((v) => R.goods[v][4] !== R.goods[k][4])
      if (on) fitting.push(k)
      trial.face(on && R.goods[k][4] === 'Sau lưng' ? 7 : 5)
      trial.refresh()
    }
    const spot = doll || tile
    spot.title = 'Mặc thử'
    spot.setAttribute('aria-label', 'Mặc thử ' + R.goods[k][0])
    spot.onclick = null
    spot.onkeydown = (e) => {
      if (e.target !== spot || !['Enter', ' '].includes(e.key)) return
      e.preventDefault()
      toggle()
    }
    tile.classList.add('canTry')
    tile.onclick = (e) => { if (!e.target.closest('button')) toggle() }
  }
  // The make-up artist: skin, hair, eyes and swimwear, tried on first and paid together.
  let salonTry = null
  function salonPage(p) {
    const u = s.me, c = s.cfg, gender = u.hair ? 1 : 0, now = u.body || R.body.plain[gender]
    if (salonTry?.gender !== gender) salonTry = { gender, body: now.slice() }
    const look = salonTry
    let bare = false
    const trial = fittingStage(p, () => ({ skin: look.body, ...(bare && { gear: [] }) }))
    const hint = el(trial.tools, 'p', undefined, 'flairHint')
    const nav = row(trial.tools)
    const buy = button(nav, 'Đổi', () => {
      const price = R.makeupPrice(u, look.body, u.perks, c), go = () => send('makeup', { body: look.body, price }, 'salon')
      if (u.body) return go()
      askGame('Đổi ngoại hình', 'Dùng dáng tự chọn thay cho hình hiện tại? Lần đầu miễn phí, nhưng không quay lại hình cũ được.', go)
    }, 'kpMain')
    const reset = button(nav, 'Bỏ thử', () => {
      look.body = now.slice()
      picker.sync()
      refresh()
    })
    const strip = button(nav, 'Ẩn quần áo', () => {
      bare = !bare
      strip.textContent = bare ? 'Hiện quần áo' : 'Ẩn quần áo'
      trial.repaint()
    })
    const picker = bodyPicker(trial.shelf, look, () => refresh(), {
      shop: true,
      price: (i) => exactTem(R.discounted(c[R.body.parts[i][1]], u.perks, 'bargain', c)),
      has: (i, n) => R.makeupHas(u, i, n),
    })
    const refresh = () => {
      const changed = String(look.body) !== String(u.body), price = R.makeupPrice(u, look.body, u.perks, c)
      const parts = R.body.parts.filter((v, i) => u.body && look.body[i] !== u.body[i]).map(([name], i) => (i ? name.toLowerCase() : name))
      hint.textContent = !u.body
        ? 'Dáng tự chọn lần đầu miễn phí. Râu và hình vẽ trên mặt tính tem riêng.' + (price ? ' · ' + exactTem(price) : '')
        : !changed
          ? 'Chọn để thử, ưng rồi mới trả tem. Màu và kiểu có dấu chấm xanh là của bạn, đổi lại miễn phí.'
          : parts.join(', ') + ' · ' + (price ? exactTem(price) + (price > u.coins ? ' · Thiếu ' + exactTem(price - u.coins) : '') : 'Miễn phí')
      buy.disabled = !changed || price > u.coins
      reset.hidden = String(look.body) === String(now)
      trial.repaint()
    }
    refresh()
  }
  let garageGrade = 0
  const rideKinds = ['Xe', 'Thú cưỡi', 'Biết bay']
  const rideKind = (k) => rideKinds[R.flyers.includes(k) ? 2 : R.mounts.includes(k) ? 1 : 0]
  function garageState() {
    return JSON.stringify([
      s.me.coins,
      s.cfg.repairPercent,
      s.cfg.bargain,
      s.me.perks?.buffs,
      s.me.items.filter((o) => R.vehicleKeys.includes(o.k)).map((o) => [o.id, o.worn, R.durability(o)]),
    ])
  }
  function garagePage(p, key, focus) {
    garagePage.state = garageState()
    const u = s.me
    if (key === 'garage') {
      const field = select(
        p,
        'Phẩm',
        R.grades.map((g, i) => [i, g]),
      )
      field.value = garageGrade
      field.onchange = () => {
        garageGrade = +field.value
        show('garage')
      }
      line(p, 'Mua xong, vào Nhân vật → Phương tiện để đi. Mỗi lần dùng một phương tiện. Phẩm càng cao đi càng nhanh.')
      const grid = el(p, 'div', undefined, 'itemGrid')
      for (const k of R.vehicleKeys) {
        // The rides of the seasonal sets are sold at the tailor's.
        if (R.suitOf[k]) continue
        const o = { k, grade: garageGrade }
        const a = itemTile(el(grid, 'article'), o)
        const price = R.discounted(R.vehicleValue(o), u.perks, 'bargain', s.cfg)
        a.price = price
        a.group = rideKind(k)
        buyButton(a, price, () => buyCount(o, price, (count) => send('buy', { key: k, grade: o.grade, price, count }))).disabled = u.coins < price
      }
      shelf(grid, 'garage', { priced: true, groups: rideKinds })
      return
    }
    const rides = u.items
      .filter((o) => R.vehicleKeys.includes(o.k))
      .sort((a, b) => Number(b.id === focus) - Number(a.id === focus) || R.durability(a) - R.durability(b))
    if (!rides.length) return line(p, 'Bạn chưa có phương tiện nào. Ghé mục Mua để chọn.')
    line(p, 'Xe hỏng hoặc thú mệt sẽ tự cất vào túi. Sửa hoặc chăm sóc xong là đi tiếp được.')
    const worn = rides.filter((o) => R.durability(o) < 100).length
    const all = worn && button(row(p), 'Sửa toàn bộ', () => {
      const { ids, price } = all
      askGame('Sửa toàn bộ', 'Sửa và chăm sóc ' + ids.length + ' phương tiện với giá ' + exactTem(price) + '?', () => send('repair', { ids, price }))
    }, 'kpMain')
    const grid = el(p, 'div', undefined, 'itemGrid repairGrid')
    for (const o of rides) {
      const a = itemTile(el(grid, 'article'), o)
      const hp = R.durability(o),
        price = townLandmark.off(R.repairFee(o, s.cfg), s.landmarks, 'repair')
      el(a, 'small', rideWords(o.k)[0] + ' ' + hp + '/100')
      const bar = el(a, 'progress')
      bar.max = 100
      bar.value = hp
      bar.setAttribute('aria-label', rideWords(o.k)[0] + ' ' + R.goods[o.k][0])
      if (price) {
        el(a, 'small', 'Phí ' + R.compactTem(price) + ' tem')
        button(a, rideWords(o.k)[1], () => send('repair', { id: o.id, price })).disabled = u.coins < price
      } else button(a, wearWord(o), () => send('equip', { id: o.id }))
      Object.assign(a, { price, hp, ride: o, group: [rideKind(o.k), ...(price ? ['Cần sửa'] : []), ...(o.worn ? ['Đang dùng'] : [])] })
    }
    const has = (group) => [...grid.children].some((a) => a.group.includes(group))
    shelf(grid, 'repair', {
      groups: ['Cần sửa', 'Đang dùng', ...rideKinds].filter(has),
      first: 'Hỏng nặng trước',
      more: [['strong', 'Còn bền trước', (a, b) => b.hp - a.hp], ['grade', 'Phẩm cao trước', (a, b) => (b.ride.grade || 0) - (a.ride.grade || 0)]],
      priced: true,
      // The button takes care of what the filter shows.
      after(tiles) {
        if (!all) return
        const broken = tiles.filter((a) => a.price)
        all.ids = broken.map((a) => a.ride.id)
        all.price = broken.reduce((n, a) => n + a.price, 0)
        all.textContent = 'Sửa toàn bộ' + (broken.length ? ' · ' + broken.length + ' món · ' + exactTem(all.price) : '')
        all.disabled = !broken.length || u.coins < all.price
        all.title = u.coins < all.price ? 'Thiếu ' + exactTem(all.price - u.coins) : ''
      },
    })
  }
  // What the set gives, one line a step. The steps already reached are marked.
  function suitLines(parent, season, count) {
    const list = el(parent, 'ol', undefined, 'suitSteps')
    R.suitSteps.forEach((_, i) => {
      const [stat, points] = R.suitStep(season, i, s.cfg)
      const li = el(list, 'li', undefined, i < count ? 'on' : '')
      el(li, 'span', i + 1 + ' món')
      el(li, 'span', '+' + points + ' ' + (stat === null ? 'mọi chỉ số' : R.stats[stat]) + (i === R.suitSteps.length - 1 ? ' · mở nút Slay' : ''))
    })
  }
  const suitWorn = (season) => R.suitCount(s.me.items.filter((o) => o.worn && !o.broken).map((o) => o.k), season)
  let tryAll = true
  function tailorPage(p) {
    const u = s.me, season = s.suitSeason, [title] = R.suits[season], pieces = R.suitKeys.filter((k) => R.suitOf[k][0] === season)
    const total = pieces.reduce((n, k) => n + R.discounted(R.suitPrice(k, s.cfg), u.perks, 'bargain', s.cfg), 0)
    const top = card(p, 'Bộ ' + title + ' · Mùa ' + townSky.seasons[season].name.toLowerCase(), 'Chỉ bán hết mùa này. Đủ ' + pieces.length + ' món giá ' + exactTem(total) + '. Đồ đã mua mặc được quanh năm, ở ô phụ chồng lên đồ chính.')
    top.classList.add('suitCard')
    // The whole outfit on the resident, turning by itself.
    const doll = document.createElement('canvas')
    doll.className = 'suitDoll'
    doll.width = 288; doll.height = 288
    top.prepend(doll)
    const g = doll.getContext('2d')
    const paint = () => {
      if (!doll.isConnected) return clearInterval(timer)
      const turn = motionPreference?.matches ? 0 : Math.floor(Date.now() / 900) % 6, facing = [5, 1, 7, 2][turn], ride = tryAll && turn > 3 && pieces.find((k) => R.vehicleKeys.includes(k))
      g.clearRect(0, 0, 288, 288)
      const gear = tryAll ? (u.gear || []).filter((k) => !R.suitSlots.includes(R.goods[k][4]) && !R.vehicleKeys.includes(k)).concat(pieces) : (u.gear || []).filter((k) => !R.vehicleKeys.includes(k))
      // On foot all the way round, then on the ride to both sides.
      if (ride) drawRider(g, { ...u, gear, stride: 0 }, ride, 144, 250, 160, turn === 5 ? 4 : 5, Math.floor(Date.now() / 300) % 2 + 1)
      else figure(g, { ...u, gear, facing: facing ?? 5, stride: 0 }, 144, 264, 192)
    }
    const timer = setInterval(paint, 300)
    setTimeout(paint)
    const has = suitWorn(season)
    suitLines(top, season, has)
    line(top, 'Bạn đang dùng ' + has + '/' + pieces.length + ' món của bộ này. Buff cộng dồn, tính cả món đang ẩn.')
    const swap = button(row(top), tryAll ? 'Xem đồ đang mặc' : 'Mặc thử cả bộ', () => { tryAll = !tryAll; show('tailor') })
    swap.setAttribute('aria-pressed', String(tryAll))
    bagRoom(p, 1)
    const grid = el(p, 'div', undefined, 'itemGrid kpStore')
    for (const k of pieces) {
      const a = itemTile(el(grid, 'article'), { k, grade: 0 }, true), g = R.goods[k]
      const price = R.discounted(R.suitPrice(k, s.cfg), u.perks, 'bargain', s.cfg)
      el(a, 'small', (R.vehicleKeys.includes(k) ? 'Tốc độ +' + R.vehicleSpeed({ k, grade: 0 }) + '%' : R.stats[g[5]] + ' +' + g[6]) + (u.items.some((o) => o.k === k) ? ' · Đã có' : ''))
      buyButton(a, price, () => buyCount({ k, grade: 0 }, price, (count) => send('suit', { key: k, price, count }))).disabled = u.coins < price
    }
    const { dress, pet } = R.beauty(u.items)
    line(p, 'Điểm Hoa Khôi của bạn: ' + (dress + pet) + ' (trang phục ' + dress + ', thú cưng ' + pet + ').')
  }
  function depotState() {
    return JSON.stringify([
      s.depot.map((e) => e.id),
      s.me.items.map((o) => [o.id, o.worn,o.placed]),
      s.me.coins,
      s.cfg.bargain,
      s.cfg.depotRate,
      s.cfg.depotBonus,
      s.cfg.depotMargin,
      s.cfg.thread,
    ])
  }
  function depotPage(p, key, focus) {
    const buying = key === 'secondhand',
      u = s.me,
      c = s.cfg
    const previous = content.dataset.depotPage === key ? content.dataset.depotFilter : null
    content.dataset.depotPage = key
    depotPage.state = depotState()
    const stock = buying
      ? s.depot
      : u.items
          .map((o) => ({ id: o.id, o }))
          .sort((a, b) => Number(b.id === focus) - Number(a.id === focus))
    const header = row(p)
    showStampAmount(el(header, 'b'), u.coins).append(stampIcon())
    const filter = select(header, 'Lọc', [
      ['all', 'Tất cả'],
      ['signed', 'Kỷ vật'],
      ...R.bags.slice(0, 6).map((k, i) => [i, k]),
    ])
    filter.value = previous && !focus ? previous : 'all'
    content.dataset.depotFilter = filter.value
    line(p, 'Vựa giữ đồ 24 giờ kể từ khi bán. Kỷ vật được giữ vô thời hạn.')
    const info = el(p, 'details')
    el(info, 'summary', 'Bảng giá của ' + npcIn('depot'))
    line(
      info,
      'Giá thu mua thường bằng ' +
        c.depotRate +
        '% giá gốc, làm tròn xuống, tối thiểu 1 tem. Đồ không bán ở tiệm có giá tham chiếu riêng.',
    )
    line(info, R.grades.map((g, i) => g + ' ×' + R.rarityRates[i] / 100).join(' · '))
    line(
      info,
      'Mỗi bậc tăng ít nhất 1 tem. Kỷ vật cộng ' +
        c.depotBonus +
        '%. Vựa bán lại cao hơn ' +
        c.depotMargin +
        '%, làm tròn lên. Giá trên kệ được giữ đến khi bán.',
    )
    const list = el(p, 'div', undefined, 'itemGrid depotList')
    function render() {
      list.replaceChildren()
      const piles = new Map()
      for (const entry of stock) {
        const pile = R.stockKey(entry.o) + '/' + (buying ? entry.price : '')
        if (piles.has(pile)) piles.get(pile).count++
        else piles.set(pile, { entry, count: 1 })
      }
      for (const { entry, count } of piles.values()) {
        const o = entry.o,
          g = R.goods[o.k],
          quote = R.depotQuote(o, c)
        if (!quote) continue
        if (
          filter.value === 'signed'
            ? !quote.souvenir
            : filter.value !== 'all' && Number(filter.value) !== (g[3] || 0)
        )
          continue
        const amount = buying ? R.depotPrice(entry, u.perks, c) : quote.offer
        const a = itemTile(el(list, 'article', undefined, 'depotItem'), o, false, buying ? entry : null)
        a.price = amount
        countBadge(a, count)
        const earn = !buying && o.placed == null && !o.worn ? el(a, 'small', 'Thu mua ' + exactTem(amount)) : null
        const actions = row(a)
        if(o.placed!=null){button(actions,'Cất trong nhà',()=>show('decor',{selected:o.id}));continue}
 if (o.worn) {
          link(actions, 'detail', o.id, 'Tháo trong túi')
          continue
        }
        if (buying) {
          const action = buyButton(actions, amount, () => {
            const buy = (n) => send('depotBuy', { id: entry.id, price: amount, count: n })
            return count > 1 ? buyCount(o, amount, buy, { most: Math.min(count, 500) }) : buy(1)
          })
          if (u.coins < amount) {
            action.disabled = true
            el(a, 'small', 'Thiếu ' + R.compactTem(amount - u.coins) + ' tem')
          }
          continue
        }
        button(actions, 'Bán', () => {
          const sell = (n) => send('depotSell', { id: entry.id, price: amount, confirm: true, count: n })
          const total = (n) => 'Bán ' + (n > 1 ? n + ' × ' : '') + avatar(o) + ', bạn nhận ' + exactTem(n * amount) + '.'
          if (count < 2) return askGame('Bán', total(1), () => sell(1))
          askCount('Bán', o, { most: Math.min(count, 500), start: count, line: 'Thu mua ' + exactTem(amount) + ' mỗi món · Đang có ' + count, total }, sell)
        })
      }
      if (!list.children.length)
        line(
          list,
          stock.length
            ? 'Không có món phù hợp.'
            : buying
              ? 'Kệ đang trống. Món cư dân bán cho ' + npcIn('depot') + ' sẽ xuất hiện ở đây.'
              : 'Trong túi chưa có vật phẩm để bán.',
        )
      refit?.()
    }
    let refit
    filter.onchange = () => {
      content.dataset.depotFilter = filter.value
      render()
    }
    render()
    refit = shelf(list, key, { priced: true })
  }
  function capturePage(p, id) {
    const a = s.park?.animals.find((a) => a.id === id)
    if (!a) return line(p, 'Bé đã rời đi. Hãy quay lại công viên để tìm bé khác.')
    const odds = R.catchOdds(a.k, s.me.perks, s.cfg, s.me.stats[4], townLandmark.bonus(s.landmarks, 'tamer'))
    const ropes = s.me.items.filter((o) => o.k === 'lasso' && !o.broken).length
    const box = card(p, R.goods[a.k][0] + ' · T' + R.tierOf(a.k) + ' · ' + R.grades[a.grade])
    const bar = row(box)
    const icon = itemIcon(a.k, 86)
    bar.append(icon)
    const details = el(bar, 'div')
    el(details, 'strong', 'Cơ hội thu phục ' + odds + '%')
    line(details, 'Mỗi lượt dùng 1 dây thừng · Còn ' + ropes).prepend(parkIcon('lasso'))
    line(details, 'Số buff đặc biệt · ' + R.buffCount(a.grade, a.k))
    bagRoom(box, 3)
    if (a.grade && ['fox', 'dinoLeaf'].includes(a.k))
      line(details, 'Khi dẫn theo, bé giúp tăng tỉ lệ thu phục.')
    if (!ropes) {
      const price = R.discounted(s.cfg.lassoPrice, s.me.perks, 'bargain', s.cfg)
      line(box, 'Bạn chưa có dây thừng.')
      buyButton(box, price, () => buyCount({ k: 'lasso', grade: 0 }, price, (count) => send('buy', { key: 'lasso', price, count })), 'kpMain')
    }
    const countdown = el(box, 'small')
    const go = button(
      box,
      'Thả dây',
      async () => {
        if (busy) return
        busy = true
        go.disabled = true
        const before = new Set(s.me.items.map((o) => o.id))
        const animation = motionPreference?.matches
          ? null
          : icon.animate?.(
              [
                { transform: 'translateY(0)' },
                { transform: 'translateY(-18px) rotate(-9deg)' },
                { transform: 'translateY(0)' },
              ],
              { duration: 500 },
            )
        const result = await api('capture', { id, odds })
        await animation?.finished?.catch(() => {})
        busy = false
        if (!go.isConnected || !panelOpen() || page !== 'capture' || s.forced) return
        if (!result) {
          go.disabled = false
              return
        }
        const got = result.me.items.find((o) => !before.has(o.id) && o.k === a.k && o.pet)
        if (got) {
          clearInterval(clock)
          box.replaceChildren()
          el(box, 'h3', result.feedback)
          petCard(box, got, 'capture')
          button(box, 'Dẫn theo', () => send('equip', { id: got.id }, 'petCare', null), 'kpMain')
        } else {
          show('capture', id)
          note.textContent = result.feedback
        }
      },
      'kpMain',
    )
    go.disabled = !ropes || s.level !== 'resident'
    const tick = () => {
      if (!go.isConnected) {
        clearInterval(clock)
        return
      }
      const seconds = Math.max(0, Math.ceil((s.park.end - Date.now() - offset) / 1000))
      const gone = !seconds || !s.park.animals.some((o) => o.id === id)
      countdown.textContent = gone ? 'Bé đã rời công viên.' : 'Đàn mới sau ' + seconds + ' giây'
      if (gone) {
        go.disabled = true
        clearInterval(clock)
      }
    }
    clock = setInterval(tick, 500)
    tick()
  }
  function circus(canvas, animals) {
    const g = canvas.getContext('2d')
    const block = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(Math.round(x), Math.round(y), w, h)
    }
    const disc = (x, y, r, c) => {
      for (let j = -r; j <= r; j++) {
        const w = Math.round(Math.sqrt(r * r - j * j))
        block(x - w, y + j, w * 2 + 1, 1, c)
      }
    }
    function frame() {
      if (!canvas.isConnected || page !== 'zoo' || !panelOpen()) return
      const t = motionPreference?.matches ? 850 : Date.now() + offset
      const act = Math.floor(t / 4600) % animals.length
      const phase = (t % 4600) / 4600
      const a = animals[act]
      block(0, 0, 320, 122, '#25305a')
      for (let i = 0; i < 35; i++) {
        const x = ((i * 73) % 272) + 24,
          y = ((i * 43) % 60) + 10
        block(x, y, 2, 2, i % 3 === act % 3 ? '#ffd58b' : '#756595')
      }
      for (let y = 0; y < 91; y++) block(146 - y * 0.71, y, 28 + Math.floor(y * 1.42), 1, '#ffeda129')
      for (let i = 0; i < 10; i++) {
        disc(16 + 32 * i, 0, 15, '#ffbc51')
        disc(16 + 32 * i, -3, 15, i % 2 ? '#bd3554' : '#df4952')
        disc(16 + 32 * i, 14, 2, (i + Math.floor(t / 320)) % 2 ? '#fff6b6' : '#fc9f4e')
      }
      for (const side of [0, 1])
        for (let j = 0; j < 6; j++) {
          const x = side ? 314 - j * 5 : j * 5
          block(x, 0, 6, 93 - j * 7, j % 2 ? '#d44351' : '#972b53')
          block(x, 51, 6, 5, '#ffc756')
        }
      block(0, 91, 320, 31, '#713849')
      for (let i = 0; i < 16; i++) block(i * 20, 92, 19, 9, '#cb6d4c')
      block(0, 100, 320, 3, '#ffca69')
      const x = 160 - 93 * Math.cos(phase * Math.PI * 2)
      const y = 88 - Math.abs(Math.sin(phase * Math.PI * 4)) * 45
      const left = phase > 0.5
      const hoop = (side) => {
        for (let i = 0; i <= 36; i++) {
          const angle = (i * Math.PI) / 36
          block(
            158 + side * 10 * Math.sin(angle),
            42 + 25 * Math.cos(angle),
            4,
            4,
            i % 6 < 3 ? '#ffad45' : '#fffbad',
          )
        }
      }
      hoop(-1)
      block(x - 16, 92, 32, 3, '#633247')
      if (petSheet?.naturalWidth) {
        g.imageSmoothingEnabled = false
        const sprite = [0, 1, 2, 1][Math.floor(t / 105) % 4]
        g.drawImage(
          petSheet,
          96 * R.pets.indexOf(a.k) + sprite * 32,
          left ? 32 : 64,
          32,
          32,
          Math.round(x) - 20,
          Math.round(y) - 35,
          40,
          40,
        )
      }
      hoop(1)
      g.fillStyle = '#fff1c7'
      g.font = 'bold 10px system-ui'
      g.textAlign = 'center'
      g.fillText(a.label, 160, 116, 308)
      if (!motionPreference?.matches) requestAnimationFrame(frame)
    }
    frame()
  }
  function eventPage(p, key) {
    const host = townEvents.host(gameNow(), s.show)
    if (!host || !s.turns || s.turns.event === undefined) return line(p, 'Khách mời sự kiện đang trên đường tới phố.')
    const c = s.cfg
    const mine = s.me.event?.id === host.id ? s.me.event : { have: {} }
    const total = host.pieces.length
    const found = host.pieces.filter((_, i) => mine.have[i]).length
    const max = host.stages.length * 3
    const got = s.eventResult?.got || []
    const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)
    const act = (a, data) => send(a, data)
    const top = el(p, 'div', undefined, 'eventTop')
    top.append(eventArt.portrait(host, !!got.length))
    const side = el(top, 'div')
    const last = new Date(host.last * 86400000)
    line(side, (host.last === null ? 'Khách đặc biệt, ở lại tới khi GM khép sự kiện' : 'Ở lại phố đến hết ' + last.getUTCDate() + '/' + (last.getUTCMonth() + 1)) + ' · Sưu tập ' + found + '/' + total)
    if (key === 'eventSet') {
      const spare = townEvents.spare(mine.have)
      line(side, 'Có ' + spare + ' món dư. Đổi ' + c.eventSwap + ' món dư lấy 1 món còn thiếu.')
      line(side, 'Đủ bộ nhận ' + exactTem(c.eventSet) + ', ' + R.goods[host.prize][0] + ', một bé thú sự kiện phẩm Sử thi và huy chương “' + host.title + '”.').prepend(itemIcon('medal', 26, 3, host.title))
      if (mine.done) line(side, 'Đã nhận thưởng đủ bộ ✓')
      else button(row(side), 'Nhận thưởng đủ bộ', () => act('eventReward'), 'kpMain').disabled = found < total
      const grid = el(p, 'div', undefined, 'eventSet')
      host.pieces.forEach(([label], i) => {
        const n = mine.have[i] || 0
        const a = el(grid, 'article', undefined, n ? 'got' : 'missing')
        if (got.includes(i)) a.classList.add('fresh')
        a.append(eventArt.icon(host, i, 32))
        el(a, 'span', label)
        if (n) el(a, 'small', n > 1 ? '×' + n : 'Đã có')
        else if (spare >= c.eventSwap) button(a, 'Đổi', () => act('eventSwap', { piece: i }))
        else el(a, 'small', 'Chưa có')
      })
      return
    }
    const gifted = mine.gift === s.date
    if (!gifted) el(side, 'small', 'Quà hôm nay · ' + exactTem(c.eventGift) + ' và 1 món')
    button(row(side), gifted ? 'Đã nhận quà hôm nay ✓' : 'Nhận quà', () => act('eventGift'), 'kpMain').disabled = gifted
    if (got.length) {
      const prize = el(side, 'div', undefined, 'eventGot')
      for (const i of got) {
        prize.append(eventArt.icon(host, i, 32))
        el(prize, 'span', host.pieces[i][0])
      }
    }
    const round = mine.round
    const trip = card(p, host.trip, 'Chơi ' + host.stages.length + ' chặng liên tiếp. Mỗi sao ' + exactTem(c.eventStar) + ', từ ' + Math.ceil(max * 0.45) + ' sao tặng 1 món, từ ' + Math.ceil(max * 0.75) + ' sao tặng 2 món.')
    const steps = el(trip, 'ol', undefined, 'eventSteps')
    host.stages.forEach((k, i) => {
      const past = round && i < round.stage, game = townEvents.game(host, k)
      const li = el(steps, 'li', undefined, round && i === round.stage ? 'now' : past ? 'past' : '')
      li.append(tripArt.preview(host, k))
      el(li, 'strong', i + 1 + '. ' + game.name)
      if (past) el(li, 'span', starText(round.stars[i]), 'eventStars')
      el(li, 'small', game.tip)
    })
    // The whole trip runs in one picture: a stage, its stars, then the next stage.
    const here = () => page === 'event' && panelOpen()
    const go = async () => {
      if (!mine.round) {
        const reply = await api('eventStart')
        if (!reply || !here()) return
      }
      p.replaceChildren()
      note.textContent = ''
      const title = el(p, 'h3'), canvas = el(p, 'canvas', undefined, 'eventStage'), tip = line(p, ''), foot = row(p)
      const mute = button(foot, '', () => { localStorage.kpTripSound = tripArt.loud() ? '0' : '1'; hush() })
      const hush = () => { mute.textContent = tripArt.loud() ? 'Tắt âm trò chơi' : 'Bật âm trò chơi' }
      hush()
      for (;;) {
        const now = s.me.event?.round
        if (!now) return show('event')
        const { stage } = now, game = townEvents.game(host, host.stages[stage])
        title.textContent = 'Chặng ' + (stage + 1) + '/' + host.stages.length + ' · ' + game.name
        canvas.setAttribute('aria-label', game.tip)
        canvas.dataset.round = ''
        note.textContent = ''
        tip.textContent = game.tip
        content.scrollTop = 0
        const log = await tripArt.play(canvas, host, now)
        if (!log || !here()) return
        let reply
        // A dropped connection should not cost the stage, so the same moves are sent again.
        for (let n = 0; n < 3 && !reply; n++) {
          if (n) await new Promise((next) => window.setTimeout(next, 900))
          reply = await api('eventStage', { id: now.id, stage, log })
        }
        if (!here()) return
        if (!reply) return show('event')
        const { stars, sum } = reply.eventResult, next = host.stages[stage + 1]
        tripArt.finish(canvas, host, now, log, {
          stars,
          title: next ? game.name : host.trip + ' · Về đích!',
          words: next ? ['Chặng sau gỡ lại nhé!', 'Khởi đầu tốt!', 'Giỏi quá!', 'Tuyệt đỉnh!'][stars] : 'Cả chuyến ' + sum + '/' + max + ' sao',
        })
        tip.textContent = ''
        await new Promise((ready) => {
          const on = button(foot, next ? 'Chặng ' + (stage + 2) + ' · ' + townEvents.game(host, next).name : 'Xem quà', () => { on.remove(); ready() }, 'kpMain')
          foot.prepend(on)
          on.focus({ preventScroll: true })
        })
        if (!here() || !canvas.isConnected) return
        if (!next) return show('event')
      }
    }
    const left = s.turns.event
    if (!round) line(trip, left ? 'Còn ' + left + ' chuyến hôm nay.' : 'Hết chuyến hôm nay. Mai quay lại nhé!')
    const start = button(row(trip), round ? 'Chơi tiếp chặng ' + (round.stage + 1) : 'Bắt đầu chuyến', go, 'kpMain')
    start.disabled = !round && !left
  }
  function zooPage(p, key) {
    if (!s.zoo) return line(p, 'Máy chủ cần nạp lại bản cập nhật Sở thú.')
    const u = s.me,
      c = s.cfg
    const mine = s.zoo.filter((e) => e.owner === u.id)
    const title = (o) => (o.pet.name || R.goods[o.k][0]) + ' · T' + R.tierOf(o.k) + ' · ' + R.gradeName(o)
    const snapshot = el(p, 'div')
    snapshot.dataset.zoo = s.zoo.map((e) => e.id).join(',')
    if (key === 'boarding') {
      const box = card(
        p,
        'Đang ký gửi ' + mine.length + ' / ' + c.zooLimit,
        'Thú ký gửi giữ một ô trong túi và tự về khi hết hạn. Hãy tháo bé đang đồng hành trước khi gửi.',
      )
      box.querySelector('h3').prepend(parkIcon('kennel'))
      for (const e of mine) {
        const r = row(box)
        r.append(itemIcon(e.o.k, 40, e.o.grade, e.o.title))
        line(r, title(e.o) + ' · Về lúc ' + until(e.end) + ' · Đã nhận ' + exactTem(e.tips))
      }
      if (mine.length >= c.zooLimit) return
      const pets = u.items.filter((o) => o.pet && !o.worn && !o.broken)
      if (!pets.length)
        return line(p, 'Chưa có bé nào đang nghỉ. Bạn có thể mua thú ở tiệm hoặc đến công viên bắt thú.')
      const minutes = num(p, 'Thời gian ký gửi (phút)', Math.min(30, c.zooMinutes), 1, c.zooMinutes)
      const shortcuts = row(p)
      shortcuts.append(parkIcon('clock'))
      for (const m of new Set([5, 30, 60, 1440, c.zooMinutes]))
        if (m <= c.zooMinutes)
          button(shortcuts, m === 1440 ? '24 giờ' : m + ' phút', () => {
            minutes.value = m
            quote()
          })
      const total = line(p, '')
      const grid = el(p, 'div', undefined, 'itemGrid')
      const buttons = []
      let price
      for (const o of pets) {
        const tile = itemTile(el(grid, 'article'), o)
        el(tile, 'small', o.pet.name || 'T' + R.tierOf(o.k))
        buttons.push(
          button(tile, 'Ký gửi', () =>
            send('zooBoard', { id: o.id, minutes: +minutes.value, price }, 'boarding'),
          ),
        )
        layTile(tile)
      }
      function quote() {
        const m = +minutes.value,
          valid = Number.isInteger(m) && m >= 1 && m <= c.zooMinutes
        price = R.zooPrice(m, c)
        total.textContent = valid
          ? 'Phí ký gửi ' +
            exactTem(price) +
            ' · ' +
            exactTem(c.zooFee) +
            ' mỗi 15 phút, làm tròn lên' +
            (price > u.coins ? ' · Thiếu tem' : '')
          : 'Chọn từ 1 đến ' + c.zooMinutes + ' phút.'
        for (const b of buttons) b.disabled = !valid || price > u.coins
      }
      minutes.oninput = quote
      quote()
      return
    }
    el(p, 'h3', 'Xiếc thú · Nhảy qua vòng').prepend(parkIcon('ticket'))
    const stage = el(p, 'canvas', undefined, 'zooStage')
    stage.width = 320
    stage.height = 122
    stage.setAttribute('aria-label', 'Xiếc thú nhảy qua vòng')
    const cast = s.zoo.map((e) => ({ k: e.o.k, label: title(e.o) + ' · ' + name(e.owner) }))
    circus(
      stage,
      cast.length
        ? cast
        : [
            { k: 'fox', label: 'Cáo lửa · Suất diễn chào sân' },
            { k: 'dinoLeaf', label: 'Khủng long lá · Suất diễn chào sân' },
          ],
    )
    const amount = num(p, 'Số tem ủng hộ', 5, 1, 1000000)
    const donate = (node, label, id) =>
      button(node, label, () => send('zooDonate', { id, amount: +amount.value }))
    donate(p, 'Ủng hộ sở thú · Vào ngân sách', 'zoo')
    if (!s.zoo.length) return line(p, 'Chưa có bé nào được ký gửi. Mở thẻ Ký gửi để đưa bé lên sân khấu.')
    el(p, 'h3', 'Tặng riêng · Chủ của bé nhận toàn bộ tem').prepend(parkIcon('heart'))
    for (const e of s.zoo) {
      const r = row(card(p))
      r.append(itemIcon(e.o.k, 40, e.o.grade, e.o.title))
      const info = el(r, 'div')
      el(info, 'strong', title(e.o))
      el(info, 'small', name(e.owner) + ' · Đến ' + until(e.end) + ' · ' + exactTem(e.tips))
      if (e.owner !== u.id) donate(r, 'Tặng bé', e.id)
    }
  }
  function petPage(p, key) {
    const u = s.me,
      active = u.items.find((o) => o.pet && o.worn)
    const animals = u.items.filter((o) => o.pet)
    if (key === 'petShop') {
      const ways = row(p)
      button(ways, 'Đập trứng', () => show('eggs'), 'kpMain')
      if (animals.length) button(ways, 'Chăm thú cưng của tôi', () => show('petCare'))
      bagRoom(p, 3)
      el(p, 'h3', 'Đồ ăn cho bé').prepend(parkIcon('bowl'))
      const food = el(p, 'div', undefined, 'itemGrid')
      for (const k of Object.keys(R.petFood)) {
        const r = itemTile(el(food, 'article'), { k, grade: 0 })
        const price = R.discounted(R.goods[k][2], u.perks, 'bargain', s.cfg)
        buyMany(r, k, price)
        layTile(r)
      }
      el(p, 'h3', 'Đón thú cưng')
      line(
        p,
        'Tiệm bán phẩm Thường. Thú cưng Huyền thoại có một buff đặc biệt, Thần thoại có hai. Tìm các bé ở sự kiện Mưa thú cưng hoặc mua lại từ cư dân.',
      )
      line(p, 'Mỗi bé có hai điểm cộng cho chủ và bộ chỉ số thi đấu riêng. Xem chỉ số sau khi đón bé.')
      const grid = el(p, 'div', undefined, 'itemGrid kpStore')
      for (const k of [...R.pets].reverse()) {
        if (R.wildlife[k] || R.festive[k]) continue
        const price = R.discounted(R.goods[k][2], u.perks, 'bargain', s.cfg)
        const a = itemTile(el(grid, 'article'), { k, grade: 0 })
        buyButton(a, price, () => buyCount({ k, grade: 0 }, price, (count) => send('buy', { key: k, price, count }, 'petCare'), { action: 'Đón' }), undefined, 'Đón')
        a.price = price
      }
      shelf(grid, 'petShop', { priced: true })
      el(p, 'h3', 'Sổ tay thú hoang · Công viên').prepend(parkIcon('paw'))
      line(p, 'Mua dây thừng tại tạp hóa, rồi chạm vào thú trong công viên để thu phục. Thú hoang có 0–5 buff theo phẩm. Cáo lửa và Khủng long lá từ phẩm Tốt luôn có buff thu phục.')
      const guide = el(p,'div',undefined,'itemGrid')
      for (const k of Object.keys(R.wildlife).sort((a,b)=>R.tierOf(a)-R.tierOf(b))) {
        const cell = el(guide, 'article', undefined, 'itemTile kpCard')
        cell.append(itemIcon(k, 32))
        el(cell, 'span', R.goods[k][0], 'itemType')
        el(cell, 'small', 'T' + R.tierOf(k) + ' · Bắt ' + R.catchOdds(k, u.perks, s.cfg, u.stats[4], townLandmark.bonus(s.landmarks, 'tamer')) + '%')
        layTile(cell)
      }
      el(p, 'h3', 'Sổ tay thú sự kiện').prepend(parkIcon('paw'))
      line(p, 'Mỗi dịp lễ có một nhóm thú riêng ghé công viên, bắt bằng dây thừng như thú hoang. Sưu tập đủ bộ của khách mời thì được tặng một bé. Hết lễ các bé rời phố, bé đã về nhà bạn thì ở lại mãi.')
      const here = townEvents.petDays(gameNow(), s.show), years = Object.keys(R.festive).filter((k) => R.festive[k][3] === 'tet')
      for (const day of Object.keys(R.festiveNames).sort((a, b) => here.includes(b) - here.includes(a))) {
        const kin = Object.keys(R.festive).filter((k) => R.festive[k][3] === day), mine = kin.filter((k) => u.items.some((o) => o.k === k))
        el(p, 'h4', R.festiveNames[day] + ' · Đang có ' + mine.length + '/' + kin.length + (here.includes(day) ? ' · Đang ghé phố' : ''))
        const box = el(p, 'div', undefined, 'itemGrid')
        for (const k of kin) {
          const cell = el(box, 'article', undefined, 'itemTile kpCard')
          cell.append(itemIcon(k, 40))
          el(cell, 'span', R.goods[k][0], 'itemType')
          el(cell, 'small', 'T' + R.tierOf(k) + ' · Bắt ' + R.catchOdds(k, u.perks, s.cfg, u.stats[4], townLandmark.bonus(s.landmarks, 'tamer')) + '%' + (mine.includes(k) ? ' · Đã có' : k === years[townEvents.zodiac(gameNow())] ? ' · Con giáp năm nay' : ''))
          layTile(cell)
        }
      }
      return
    }
    if (active && key === 'petCare' && !squareLife.owns('petRace'))
      button(row(p), 'Thi đấu', () => show('petRace'))
    if (active) petCard(p, active, key)
    else line(p, animals.length ? 'Chọn một bé để cùng đi nhé.' : 'Bạn chưa có thú cưng.')
    if (!animals.length) errand(p, 'petShop', null, 'Đón thú cưng')
    const pets = el(p, 'div', undefined, 'itemGrid')
    for (const o of animals.filter((o) => !o.worn)) {
      const r = itemTile(el(pets, 'article'), o)
      button(r, 'Dẫn theo', () => send('equip', { id: o.id }))
      layTile(r)
    }
  }
  function petCard(parent, o, key) {
    const p = o.pet,
      id = o.id,
      c = s.cfg,
      weak = p.hp <= c.petWeak
    const box = el(parent, 'section', undefined, 'petProfile')
    const top = row(box)
    top.append(itemIcon(o.k, 56, o.grade, o.title))
    const title = el(top, 'div')
    el(title, 'h3', (p.name || R.goods[o.k][0]) + ' · Cấp ' + p.level)
    el(title, 'small', 'T' + R.tierOf(o.k) + ' · ' + R.gradeName(o) + (o.worn ? ' · Đang đồng hành' : ' · Chưa đồng hành'))
    el(title, 'small', p.wins + ' thắng · ' + p.losses + ' thua')
    for (const [name, v, max] of [
      ['Sức khỏe', p.hp, 100],
      ['Kinh nghiệm', p.xp, R.petXP(p.level)],
    ]) {
      const label = el(box, 'label', name + ' · ' + v + '/' + max)
      const bar = el(label, 'progress')
      bar.max = max
      bar.value = v
      if (name === 'Sức khỏe') bar.className = weak ? 'weak' : 'healthy'
    }
    petSummary(box, p)
    if (weak) el(box, 'p', 'Bé đang yếu, cần khám thú y trước khi ăn hoặc thi đấu.', 'petWarning')
    if (!o.worn) return
    if (key === 'vet') {
      line(box, 'Khám và hồi đầy 100 sức khỏe. Phí ' + exactTem(townLandmark.off(c.vetFee, s.landmarks, 'vet')) + '.')
      button(
        box,
        'Chữa trị',
        () => send('petHeal', { id, fee: townLandmark.off(c.vetFee, s.landmarks, 'vet') }),
        'kpMain',
      ).disabled = p.hp === 100
      return
    }
    if (key === 'petRace') {
      racePanel(box, o)
      if (!squareLife.owns('petCare'))
        button(box, 'Chăm sóc', () => show('petCare'))
    } else {
      const r = row(box)
      const field = input(r, 'Tên bé', p.name)
      field.maxLength = 16
      field.placeholder = 'Ví dụ Bông'
      button(r, 'Lưu tên', () => send('petName', { id, name: field.value }))
      const mealBox = el(box, 'div', undefined, 'petMeals')
      for (const [k, meal] of Object.entries(R.petFood)) {
        const stock = s.me.items.filter((food) => food.k === k)
        const btn = button(
          mealBox,
          R.goods[k][0] + ' ×' + stock.length + ' · +' + meal.hp + ' sức khỏe · +' + meal.xp + ' KN',
          () => send('petFeed', { id, food: stock[0].id }),
        )
        btn.prepend(itemIcon(k, 26))
        btn.disabled = weak || !stock.length
      }
      const bar = row(box)
      errand(bar, 'petShop', null, 'Mua thức ăn')
      if (key === 'petCare') button(bar, 'Tháo', () => send('equip', { id }))
      if (key === 'detail') button(bar, 'Thi đấu', () => show('petRace'))
    }
    if (p.hp < 100) errand(box, 'vet', null, 'Khám cho bé')
    if (key === 'petCare') line(box, 'Bấm vào bé trên sân để mở lại phần chăm sóc.')
  }
  function racePanel(parent, o) {
    const p = o.pet,
      c = s.cfg,
      last = p.last
    if (last) {
      const recent = Date.now() + offset - last.at < 3000
      const track = el(parent, 'div', undefined, 'petTrack')
      for (const [k, won] of [
        [o.k, last.won],
        [o.k === 'dog' ? 'cat' : 'dog', !last.won],
      ]) {
        const lane = el(track, 'div', undefined, 'petLane')
        const runner = el(lane, 'div', undefined, 'petRunner')
        runner.style.setProperty('--pet', R.pets.indexOf(k))
        runner.style.setProperty('--pets', R.pets.length)
        if (recent) runner.classList.add('running')
        if (!won) runner.classList.add('behind')
      }
      line(parent, 'Lượt gần nhất · ' + (last.won ? 'Thắng' : 'Thua') + ' · −' + last.cost + ' sức khỏe')
    }
    line(
      parent,
      'Bé đua với thú cưng của tiệm. Thắng mất ' +
        R.raceCost(p, true, c) +
        ', thua mất ' +
        R.raceCost(p, false, c) +
        ' sức khỏe. Từ ' +
        c.petWeak +
        ' trở xuống cần bác sĩ.',
    )
    const r = row(parent)
    for (const [i, label] of ['Chạy nhanh', 'Chạy bền', 'Vượt rào'].entries()) {
      const b = button(r, label + ' · ' + R.petOdds(p, i) + '%', () =>
        send('petRace', { id: o.id, stat: i }),
      )
      b.title = 'Cơ hội thắng theo ' + R.petStats[i].toLowerCase() + ' và sức khỏe'
      b.disabled = p.hp <= c.petWeak
      const wait = last?.at + 3000 - Date.now() - offset
      if (!b.disabled && wait > 0) {
        b.disabled = true
        setTimeout(() => (b.disabled = false), wait + 30)
      }
    }
  }
  function toss(o, place) {
    const drop = (count = 1) =>
      send('drop', { id: o.id, place, confirm: true, count }, place === 'ground' ? 'bag' : 'toss', place)
    const have = alikeCount(o)
    if (have > 1)
      return askCount('Ném', o, {
        most: Math.min(have, R.throwMax),
        line: 'Đang có ' + have + ' · Mỗi lần ném tối đa ' + R.throwMax,
        total: (n) => 'Ném ' + (n > 1 ? n + ' × ' : '') + avatar(o) + '? Người khác có thể nhặt được.',
      }, drop)
    if (o.grade + 1 >= s.cfg.rainConfirm)
      return askGame('Ném vật phẩm', 'Ném ' + avatar(o) + '? Người khác có thể nhặt được.', () => drop())
    return drop()
  }
  function saleForm(p, id, home, version) {
    const a = card(p, 'Đăng bán hoặc đấu giá')
    const source = !home && s.me.items.find((o) => o.id === id)
    const available = source ? s.me.items.filter((o) => R.stockKey(o) === R.stockKey(source)).length : 1
    const price = num(a, available > 1 ? 'Giá mỗi món (tem)' : 'Giá (tem)', 10, 1)
    const minutes = select(a,'Hình thức',[
      [0,home?'Rao bán giá cố định':'Bán ở chợ'],[5,'Đấu giá 5 phút'],[15,'Đấu giá 15 phút'],[30,'Đấu giá 30 phút'],[60,'Đấu giá 1 giờ'],[1440,'Đấu giá 24 giờ'],[-1,'Đấu giá · Tự nhập thời gian'],
    ])
    const custom=num(a,'Thời gian (phút)',5,1,1440)
    const step=num(a,'Bước giá (tem)',s.cfg.bidStep,s.cfg.bidStep)
    for(const field of [step,custom,price]) field.step=1
    const quote=el(a,'p',undefined,'auctionCost')
    const duration=()=> +minutes.value===-1 ? +custom.value : +minutes.value
    const submit=button(a,'Đăng tin',()=>{
      const time=duration()
      const post=count=>send(home?'listHome':'sell',{ id,version,price:+price.value, minutes:time,fee:townLandmark.listingFee(R.listingFee(time,s.cfg),s.landmarks),
        step:time?+step.value:undefined,count },
        home&&page==='bag'?'bag':home?'homes':time?'auction':'market',home&&page==='bag'?null:undefined)
      if(available<2||time||!(+price.value>=1)) return post(1)
      askCount('Đăng tin',source,{ most:Math.min(available,500), line:'Giá '+exactTem(+price.value)+' mỗi món · Đang có '+available, total:n=>'Bán hết nhận '+exactTem(+price.value*n)+'.' },post)
    },'kpMain')
    function refresh(){
      const auction=+minutes.value!==0,time=duration()
      custom.parentElement.hidden=+minutes.value!==-1
      step.parentElement.hidden=!auction
      const cost=townLandmark.listingFee(R.listingFee(time,s.cfg),s.landmarks)
      const valid=Number.isInteger(time)&&time>=1&&time<=1440
      const stepOK=Number.isInteger(+step.value)&&+step.value>=s.cfg.bidStep&&+step.value<=1000000
      quote.textContent=!auction?(home?'Rao bán miễn phí.':'Đăng bán ở chợ miễn phí.'):!valid?'Chọn từ 1 đến 1.440 phút.':!stepOK?'Bước giá tối thiểu '+exactTem(s.cfg.bidStep)+'.':
        'Phí đăng '+exactTem(cost)+' · '+exactTem(s.cfg.auctionFee)+'/15 phút, làm tròn lên'+(townLandmark.bonus(s.landmarks,'listing')?', đã giảm nhờ landmark.':'.')+' Không hoàn phí khi rút tin.'+(cost>s.me.coins?' Không đủ tem.':'')
      submit.disabled=auction&&(!valid||!stepOK||cost>s.me.coins)
    }
    minutes.onchange=custom.oninput=step.oninput=refresh
    refresh()
  }
  const genderText = (v) => (v.hair ? 'Nữ' : 'Nam')
  // The portrait card shared by the resident's own papers and other people's profiles.
  function portrait(face, size) {
    const node = document.createElement('span')
    node.className = 'portrait'
    const at = face - 1
    node.style.cssText = '--face:' + size + 'px;--col:' + (at % 4) + ';--row:' + Math.floor(at / 4)
    node.setAttribute('aria-hidden', 'true')
    return node
  }
  function avatarPicker(p) {
    const now = s.me.face || 0
    const box = el(p, 'details', undefined, 'facePicker')
    box.open = avatarPicker.open ?? !now
    box.ontoggle = () => (avatarPicker.open = box.open)
    el(box, 'summary', 'Ảnh đại diện · Miễn phí')
    line(box, 'Bấm để chọn. Ảnh hiện trên căn cước, danh bạ và nút tên của bạn. Nhân vật trên sân giữ nguyên.')
    const grid = el(box, 'div', undefined, 'faceGrid')
    for (let face = 1; face <= R.faces; face++) {
      const b = button(grid, '', () => face !== (s.me.face || 0) && send('avatar', { face }))
      b.append(portrait(face, 48))
      b.setAttribute('aria-label', 'Ảnh đại diện ' + face)
      b.setAttribute('aria-pressed', face === now)
    }
    if (now) button(box, 'Dùng hình nhân vật', () => send('avatar', { face: 0 }))
  }
  function idCard(p, v, facts) {
    const sheet = el(p, 'section', undefined, 'idCard')
    const face = el(sheet, 'div', undefined, 'idFace')
    // The portrait leads, with the dressed character beside it.
    const pair = el(face, 'div', undefined, v.face ? 'idPair' : undefined)
    if (v.face) pair.append(portrait(v.face, 96))
    pair.append(dressingMirror(v))
    dressText(el(face, 'strong', v.name), v.look?.name)
    if (v.title) dressText(el(face, 'span', titleText(v.title, v.awards, v.titleRank), 'idTitle'), v.look?.title)
    const info = el(sheet, 'div', undefined, 'idInfo')
    const list = el(info, 'dl', undefined, 'deedFacts')
    for (const [label, value] of facts) {
      el(list, 'dt', label)
      el(list, 'dd', value)
    }
    return info
  }
  const inReach = (v) => {
    const target = s.online.find((x) => x.id === v.id)
    if (district || area !== 9 || target?.area !== 9 || target.hidden || v.rehab) return null
    return Math.hypot(target.x - pos.x, target.y - pos.y) <= 60
  }
  function personState(id) {
    const v = s.roster.find((x) => x.id === id)
    if (!v) return ''
    return JSON.stringify([v.online, v.name, v.face, v.hair, v.skin, v.age, v.partner, v.awards, v.title, v.strikes, v.convictions, !!v.rehab, v.gear, v.score, v.birthday, inReach(v), s.me.partner, s.level, s.me.offer === id, s.me.remind === s.date, v.office, v.pet?.level, s.lots.find((l) => l.owner === id && l.kind !== 'hotel')?.name, friendState(id), prankBag(), s.keepsakes?.[id]])
  }
  // What the friends window shows, or only the part about one resident.
  const friendState = (id) => {
    const f = s.friends
    return JSON.stringify(id ? [f.list.find((x) => x.id === id), f.asks.includes(id), f.waiting.includes(id)] : [f, f.list.map((x) => !!s.roster.find((v) => v.id === x.id)?.online)])
  }
  const heartLevel = (f) => townFriends.levels[townFriends.level(f.hearts)][1]
  function heartButton(parent, f) {
    button(parent, f.sent ? '❤ Đã thả hôm nay' : '♡ Thả tim', () => send('heart', { id: f.id }), f.sent ? '' : 'kpMain').disabled = f.sent
  }
  function heartGauge(parent, f) {
    const at = townFriends.level(f.hearts)
    const from = townFriends.levels[at][0]
    const to = townFriends.next(f.hearts)
    const bar = el(parent, 'progress', undefined, 'heartGauge')
    bar.max = to ? to - from : 1
    bar.value = to ? f.hearts - from : 1
    const text = to ? 'Còn ' + (to - f.hearts) + ' tim để thành ' + townFriends.levels[at + 1][1] : 'Đã đạt bậc cao nhất'
    bar.setAttribute('aria-label', text)
    bar.title = text
    return text
  }
  function answerButtons(parent, id) {
    button(parent, 'Đồng ý', () => send('friendAnswer', { id, yes: true }), 'kpMain')
    button(parent, 'Từ chối', () => send('friendAnswer', { id, yes: false }))
  }
  function friendsPage(p) {
    const f = s.friends
    friendsPage.state = friendState()
    const person = (id) => s.roster.find((v) => v.id === id)
    if (f.asks.length) {
      const a = card(p, 'Lời mời kết bạn · ' + f.asks.length)
      for (const id of f.asks) {
        const r = row(a)
        link(r, 'person', id, name(id))
        answerButtons(r, id)
      }
    }
    const mine = card(p, 'Bạn của tôi · ' + f.list.length)
    if (!f.list.length) line(mine, 'Chưa có bạn nào. Mở Danh bạ, chọn một người rồi bấm Kết bạn.')
    else {
      const left = f.list.filter((x) => !x.sent).length
      button(mine, left ? '♡ Thả tim cho tất cả · ' + left : '❤ Đã thả tim cho mọi người', () => send('heartAll'), left ? 'kpMain' : '').disabled = !left
      const list = el(mine, 'div', undefined, 'friendList')
      for (const x of f.list.slice().sort((a, b) => b.hearts - a.hearts)) {
        const v = person(x.id)
        const item = el(list, 'div', undefined, 'friendRow')
        if (v?.face) item.append(portrait(v.face, 34))
        const info = el(item, 'div', undefined, 'friendInfo')
        link(info, 'person', x.id, name(x.id)).classList.add(v?.online ? 'isOn' : 'isOff')
        el(info, 'small', heartLevel(x) + ' · ' + x.hearts + ' ❤ · tuần này ' + x.week)
        heartGauge(info, x)
        if (x.got) el(info, 'small', name(x.id) + ' đã thả tim cho bạn hôm nay', 'friendGot')
        heartButton(item, x)
      }
    }
    if (f.waiting.length) line(mine, 'Đang chờ trả lời: ' + f.waiting.map(name).join(', '))
    link(row(mine), 'people')

    const race = card(p, '💞 ' + townFriends.title, 'Đôi bạn nhiều tim nhất tuần nhận danh hiệu và huy chương. Tuần này tính đến hết ' + f.ends.split('-').reverse().slice(0, 2).join('/') + ', cần ít nhất ' + s.cfg.duoMin + ' tim.')
    if (!f.top.length) line(race, 'Tuần này chưa đôi nào có tim.')
    else {
      const list = el(race, 'ol', undefined, 'duoList')
      for (const x of f.top) el(list, 'li', x.ids.map(name).join(' & ') + ' · ' + x.hearts + ' ❤', x.ids.includes(s.me.id) ? 'mine' : '')
    }
    const ways = card(p, 'Cách tăng tim', 'Mỗi người thả 1 tim mỗi ngày cho từng người bạn. Chơi chung được thêm tối đa ' + s.cfg.friendShared + ' tim mỗi ngày cho cả đôi.')
    const list = el(ways, 'ul', undefined, 'duoList')
    for (const [text, hearts] of Object.values(townFriends.kinds)) el(list, 'li', text + ' · +' + hearts + ' ❤')
    line(ways, 'Trò của khách mời và tập thể dục không cần chơi cùng lúc, chỉ cần trong cùng ngày.')
    if (f.duos.length) {
      const past = card(p, 'Các tuần trước')
      for (const d of f.duos) line(past, d.from.slice(5).split('-').reverse().join('/') + ' – ' + d.to.slice(5).split('-').reverse().join('/') + ' · ' + d.pairs.map((x) => x.names).join(', ') + ' · ' + d.hearts + ' ❤')
    }
  }
  // Letters come from the post, other news from the inbox. Requests stay on top until answered.
  const letters = () => (s.me.mail || []).filter((m) => m.to === s.me.id)
  const news = () => [
    ...(s.me.inbox || []),
    ...letters().map((m) => ({ at: m.at, on: m.on ?? m.at, kind: 'letter', from: m.from, text: m.text })),
  ].sort((a, b) => b.at - a.at)
  const unreadNews = () => {
    const seen = s.me.inboxSeen || 0
    return s.friends.asks.length + !!s.me.offer + news().filter((x) => x.at > seen).length
  }
  const inboxState = () => JSON.stringify([s.friends.asks, s.me.offer, news()[0], news().length])
  const inboxKinds = { all: 'Tất cả', letter: 'Thư', friend: 'Bạn bè', gift: 'Quà', trade: 'Mua bán', home: 'Nhà cửa', gm: 'Từ GM' }
  const inboxIcons = { letter: '✉️', friend: '🤝', gift: '🎁', trade: '🧾', home: '🏠', gm: '📌' }
  function inboxPage(p) {
    // News stays marked as new for as long as the window is open.
    if (!inboxPage.open || inboxPage.me !== s.me.id) {
      inboxPage.since = s.me.inboxSeen || 0
      inboxPage.kind = 'all'
      inboxPage.me = s.me.id
      inboxPage.open = true
    }
    inboxPage.state = inboxState()
    const all = news()
    const { asks } = s.friends
    if (asks.length || s.me.offer) {
      const a = card(p, 'Chờ bạn trả lời')
      if (s.me.offer) {
        line(a, '💍 ' + name(s.me.offer) + ' đã ngỏ lời với bạn.')
        const r = row(a)
        button(r, 'Đồng ý', () => send('accept', { id: s.me.offer, yes: true }), 'kpMain')
        button(r, 'Từ chối', () => send('accept', { id: s.me.offer, yes: false }))
        link(r, 'person', s.me.offer, 'Xem hồ sơ')
      }
      for (const id of asks) {
        line(a, '🤝 ' + name(id) + ' muốn kết bạn với bạn.')
        const r = row(a)
        answerButtons(r, id)
        link(r, 'person', id, 'Xem hồ sơ')
      }
    }
    const a = card(p, 'Tin của tôi')
    const bar = row(a)
    for (const [key, label] of Object.entries(inboxKinds)) {
      const count = key === 'all' ? all.length : all.filter((x) => x.kind === key).length
      if (key !== 'all' && !count) continue
      const b = button(bar, label + ' · ' + count, () => {
        inboxPage.kind = key
        show('inbox')
      }, inboxPage.kind === key ? 'kpMain' : '')
      b.setAttribute('aria-pressed', inboxPage.kind === key)
    }
    link(bar, 'mail', null, '✍️ Viết thư')
    const shown = all.filter((x) => inboxPage.kind === 'all' || x.kind === inboxPage.kind)
    if (!shown.length) line(a, 'Chưa có tin nào.')
    const list = el(a, 'div', undefined, 'inboxList')
    for (const x of shown.slice(0, 80)) {
      const item = el(list, 'div', undefined, 'inboxRow' + (x.at > inboxPage.since ? ' new' : ''))
      el(item, 'span', inboxIcons[x.kind] || '•')
      const body = el(item, 'div')
      el(body, 'span', x.from ? name(x.from) + ': ' + x.text : x.text)
      el(body, 'small', (x.at > inboxPage.since ? 'Mới · ' : '') + fmt(x.on))
      if (x.from) replyBox(item, x.from)
      else if (x.page) link(item, x.page, x.arg, 'Xem')
    }
    if (all.some((x) => x.at > (s.me.inboxSeen || 0)) && !inboxPage.sending) {
      inboxPage.sending = true
      api('inboxSeen').finally(() => (inboxPage.sending = false))
    }
  }
  function replyBox(item, id) {
    const open = button(item, 'Trả lời', () => {
      open.remove()
      const form = el(item, 'div', undefined, 'inboxReply')
      const text = input(form, 'Trả lời ' + name(id))
      text.maxLength = 280
      button(form, 'Gửi', () => text.value.trim() && send('letter', { id, text: text.value }), 'kpMain')
      text.focus()
    })
  }
  // Buttons for what the resident is holding, only on the square.
  const playKeys = { slay: 'R', splash: 'F', snow: 'F', globe: 'G', glide: 'H' }
  // Everything worn, also what a piece from the tailor covers.
  const wearing = () => s?.me?.items?.filter((o) => o.worn).map((o) => o.k) || []
  function playable() {
    if (!s?.live || area !== 9 || district || s.me.rehab || s.forced || s.me.hidden) return []
    const gear = wearing()
    const weather = weatherNow()
    const bag = prankBag().map(([k]) => k)
    const list = Object.keys(squarePlay.kinds).filter((k) => k !== 'glide' && squarePlay.ready(k, gear, weather, bag) && !(squarePlay.thrown(k) && s.me.noSplash))
    if (squarePlay.hold(s.fx, s.me.id, Date.now() + offset)?.kind === 'glue' && s.me.items.some((o) => o.k === 'towel')) list.push('clean')
    return list
  }
  // Pranks in the bag: [key, how many].
  function prankBag() {
    return R.pranks
      .filter((k) => squarePlay.kinds[k])
      .map((k) => [k, s.me.items.filter((o) => o.k === k && !o.broken).length])
      .filter(([, n]) => n)
  }
  // The second row: things to do alone, opened with the first button.
  let acting = false
  let dancing = false // the row shows the dances
  const acts = Object.keys(squarePlay.emotes)
  const canAct = () => !!s?.live && area === 9 && !district && !s.me.rehab && !s.forced && !s.me.hidden
  function actIcon(n) {
    const i = document.createElement('i')
    i.className = 'actIcon'
    i.style.cssText = '--x:' + n
    i.setAttribute('aria-hidden', 'true')
    return i
  }
  // A small still of the resident in the middle of a dance.
  const danceMoments = { free: 260, moonwalk: 6700, robot: 1200, breakdance: 4200, chacha: 500, horse: 1800, ballet: 3350, bunny: 200 }
  function danceIcon(style) {
    const view = document.createElement('canvas'), e = squarePlay.dances[style][1](danceMoments[style])
    view.width = view.height = 40
    view.className = 'danceIcon'
    view.setAttribute('aria-hidden', 'true')
    const g = view.getContext('2d'), y = 38 - Math.min(5, Math.max(0, e.up)), cy = y - (e.roll ? 14 : 0)
    g.translate(20 - Math.sin(e.roll ? 0 : e.tilt || 0) * 14, cy)
    g.rotate(e.tilt || 0)
    g.translate(0, -cy)
    figure(g, { ...s.me, gear: squarePlay.danceGear(s.me.gear || [], style), facing: e.facing, stride: e.stride, act: e.act }, 0, y, 32)
    return view
  }
  // The resident doing one of the other actions, with a small mark beside the head where the pose alone says too little.
  const emoteMoments = { dance: 260, sing: 300, selfie: 300, laugh: 1010, cry: 400, sleep: 300, zen: 900, wave: 200, clap: 200, love: 300, angry: 600 }
  const heart = ['r.r', 'rrr', '.r.'], zed = ['zzz', '.z.', 'zzz']
  const emoteMarks = {
    sing: [[32, 1, ['.pp', '.p.', 'pp.', 'pp.'], 2]], love: [[33, 2, heart, 2], [30, 10, heart]], sleep: [[33, 1, zed, 2], [30, 9, zed]],
    cry: [[10, 20, ['b', 'b']], [29, 21, ['b', 'b']], [8, 25, ['b']], [31, 26, ['b']]], angry: [[33, 2, ['r.r', '...', 'r.r'], 2]],
    zen: [[9, 33, ['..kk..kkkk..kkkk..kk..', '.kppkkppppkkppppkkppk.', 'kppppkpwwpkkpwwpkppppk', '.kkppppkppppppkppppkk.', '...kkkkkkkkkkkkkkkk...']]],
  }
  const markInk = { r: '#ef4058', p: '#ff6fa8', w: '#ffd0e4', k: '#8c2454', b: '#3f9fe8', z: '#3b4f93' }
  function emoteIcon(what) {
    const view = document.createElement('canvas'), e = { kind: 'emote', what, at: 0, id: 1 }
    view.width = view.height = 40
    view.className = 'danceIcon'
    view.setAttribute('aria-hidden', 'true')
    const g = view.getContext('2d'), pose = squarePlay.emotePose(e, emoteMoments[what], false), y = 38 - (what === 'zen' ? 2 : 0)
    const free = pose.act?.arms, gear = squarePlay.danceGear(s.me.gear || []).filter((k) => !free || (R.goods[k]?.[4] !== 'Cầm tay' && R.suitOf[k]?.[1] !== 5))
    figure(g, { ...s.me, gear, facing: pose.facing, stride: pose.stride, act: pose.act, sitting: pose.sitting }, 20, y, 32)
    const body = { x: 20, y, size: 0.8, skin: s.me.skin }
    if (what === 'selfie') squarePlay.drawPhone(g, e, body, emoteMoments[what])
    if (what === 'sing') squarePlay.drawInstrument(g, e, body, 0, true)
    for (const [x, top, rows, k = 1] of emoteMarks[what] || [])
      rows.forEach((row, j) => [...row].forEach((p, i) => { if (markInk[p]) { g.fillStyle = markInk[p]; g.fillRect(x + i * k, top + j * k, k, k) } }))
    return view
  }
  async function act(what, style) {
    if (playing) return
    playing = true
    await syncPosition()
    const result = await api('emote', { what, style })
    playing = false
    if (!result && $('status').textContent) friendNote($('status').textContent, true)
    renderMap()
  }
  function syncPlay() {
    const bar = $('playBar')
    const list = playable()
    const open = box.open || join.open
    bar.hidden = !canAct() || open
    const stock = Object.fromEntries(prankBag())
    // Gliding needs wings and stands with the other things to do alone.
    const wings = squarePlay.ready('glide', wearing())
    const key = (acting ? (dancing ? 'd' + (s.me.gear || []).join() : '+') : '-') + (wings ? 'w' : '') + list.map((k) => k + (stock[k] || '')).join()
    if (bar.dataset.list === key) return
    bar.dataset.list = key
    let digit = 0
    bar.replaceChildren()
    const more = button(bar, '', () => { acting = !acting; dancing = false; syncPlay() }, 'actOpen')
    more.append(actIcon(0))
    el(more, 'span', 'Hành động')
    more.dataset.key = 'T'
    more.title = 'Nhảy, hát, ngủ, khóc, cười… · Phím T'
    more.setAttribute('aria-expanded', String(acting))
    for (const kind of list) {
      if (kind === 'clean' || squarePlay.kinds[kind].item) {
        const item = kind === 'clean' ? 'towel' : kind
        const label = kind === 'clean' ? 'Lau keo' : R.goods[kind][0]
        const b = button(bar, '', () => play(kind))
        b.append(itemIcon(item, 32))
        el(b, 'span', label)
        b.dataset.key = kind === 'clean' ? 'L' : ++digit
        b.title = label + (stock[kind] ? ' · Còn ' + stock[kind] : '') + ' · Phím ' + b.dataset.key
        b.setAttribute('aria-label', b.title)
        continue
      }
      const { name, icon } = squarePlay.kinds[kind]
      // Water comes first on the F key when both are possible.
      const key = kind === 'snow' && list.includes('splash') ? '' : playKeys[kind]
      const b = button(bar, '', () => play(kind))
      b.append(kind === 'slay' ? actIcon(11) : hudIcons.includes(kind) ? hudIcon(kind) : icon)
      b.classList.toggle('slay', kind === 'slay')
      el(b, 'span', name)
      b.setAttribute('aria-label', name)
      b.title = key ? name + ' · Phím ' + key : name
      b.dataset.key = key
    }
    if (!acting) return
    const line = el(bar, 'div', undefined, 'actRow dances')
    if (dancing) {
      const add = (label, key, icon, run) => {
        const b = button(line, '', run)
        b.append(icon)
        el(b, 'span', label)
        b.dataset.key = key
        b.title = label + ' · Phím ' + key
        b.setAttribute('aria-label', label)
      }
      Object.entries(squarePlay.dances).forEach(([style, [label]], i) => add(label, i + 1, danceIcon(style), () => act('dance', style)))
      add('Ngẫu nhiên', 9, actIcon(1), () => {
        const now = squarePlay.emote(s.fx || [], s.me.id, Date.now() + offset)?.style
        const rest = Object.keys(squarePlay.dances).filter((k) => k !== now)
        act('dance', rest[Math.floor(Math.random() * rest.length)])
      })
      add('Quay lại', 0, actIcon(0), () => { dancing = false; syncPlay() })
      return
    }
    let number = 0
    acts.forEach((what) => {
      const [label] = squarePlay.emotes[what]
      const b = button(line, '', () => { if (what !== 'dance') return act(what); dancing = true; syncPlay() })
      b.append(emoteIcon(what))
      el(b, 'span', label)
      // Ten digits for ten actions, the camera has its own letter.
      b.dataset.key = what === 'selfie' ? 'C' : ++number % 10
      b.title = label + ' · Phím ' + b.dataset.key + (what === 'dance' ? ' · Chọn điệu nhảy' : what === 'selfie' ? ' · Chụp 3 kiểu, ảnh hiện trên đầu bạn' : ' · Bấm lần nữa hoặc bước đi để dừng')
      b.setAttribute('aria-label', label)
    })
    if (wings) {
      const b = button(line, '', () => play('glide'))
      b.append(hudIcon('glide'))
      el(b, 'span', squarePlay.kinds.glide.name)
      b.dataset.key = playKeys.glide
      b.title = squarePlay.kinds.glide.name + ' · Phím ' + playKeys.glide
      b.setAttribute('aria-label', squarePlay.kinds.glide.name)
    }
  }
  let playing = false
  async function play(kind, id) {
    if (playing) return
    const data = { kind }
    if (id) data.id = id
    else if (kind !== 'clean' && squarePlay.thrown(kind)) {
      const now = Date.now() + offset
      const away = (v) => Math.hypot(v.x - pos.x, v.y - pos.y)
      const near = actors().filter((v) => v.id !== s.me.id && v.area === 9 && away(v) <= squarePlay.REACH).sort((a, b) => away(a) - away(b))
      // Somebody who was just hit is passed over for the next neighbour.
      const target = near.find((v) => !(s.fx || []).some((e) => e.to === v.id && (now - e.at < squarePlay.SAFE || (squarePlay.kinds[kind].item && squarePlay.kinds[e.kind].item && e.kind !== 'hexCharm')))) || near[0]
      if (!target) return friendNote('Chưa có ai đứng gần. Lại gần một người rồi thử lại nhé.', true)
      data.id = target.id
    }
    playing = true
    // The server measures from the last position it knows.
    await syncPosition()
    const result = await api(kind === 'snowman' ? 'snowman' : kind === 'clean' ? 'playClean' : 'play', kind === 'snowman' || kind === 'clean' ? {} : data)
    playing = false
    if (result?.feedback && kind === 'snowman') friendNote('⛄ ' + result.feedback, true)
    else if (result?.feedback && (kind === 'clean' || squarePlay.kinds[kind].item)) friendNote(result.feedback, true)
    // The status line is wiped by the next poll, so a refusal is shown in the note.
    else if (!result && $('status').textContent) friendNote($('status').textContent, true)
    renderMap()
  }
  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || box.open || join.open || e.target.matches('input,textarea,select')) return
    // The wings answer to their key even while the row is closed.
    if (e.code === 'Key' + playKeys.glide && !acting && !$('playBar').hidden && squarePlay.ready('glide', wearing())) return play('glide')
    const b = [...$('playBar').querySelectorAll('.actRow button'), ...$('playBar').children].find((x) => x.dataset.key && ['Key' + x.dataset.key, 'Digit' + x.dataset.key].includes(e.code))
    if (b && !$('playBar').hidden) {
      e.preventDefault()
      b.click()
    }
  })
  // A short note over the square when personal news arrives. It never takes the focus.
  let friendTimer
  function friendNote(text, plain = false) {
    let note = $('friendNote')
    if (!note) {
      note = el(document.body, 'button')
      note.id = 'friendNote'
      note.setAttribute('role', 'status')
      note.onclick = () => {
        note.hidden = true
        if (!friendNote.plain) show('inbox')
      }
    }
    friendNote.plain = plain
    iconText(note, text)
    note.hidden = false
    // Inside an open dialog the page behind is covered, so the note moves into it.
    ;(box.open ? box : document.body).append(note)
    clearTimeout(friendTimer)
    friendTimer = setTimeout(() => (note.hidden = true), 6000)
  }
  function syncFriends() {
    if (!s.friends) return
    const now = { me: s.me.id, asks: s.friends.asks, offer: s.me.offer, at: Math.max(0, ...news().map((x) => x.at)) }
    const old = syncFriends.last
    syncFriends.last = now
    const watching = panelOpen() && page === 'inbox'
    if (watching && $('friendNote')) $('friendNote').hidden = true
    if (watching) return
    if (old?.me !== now.me) {
      const waiting = unreadNews()
      if (waiting) friendNote('📬 Hộp thư có ' + waiting + ' tin mới. Bấm để xem.')
      return
    }
    const fresh = [
      ...now.asks.filter((id) => !old.asks.includes(id)).map((id) => '🤝 ' + name(id) + ' muốn kết bạn với bạn.'),
      ...(now.offer && now.offer !== old.offer ? ['💍 ' + name(now.offer) + ' đã ngỏ lời với bạn.'] : []),
      ...news().filter((x) => x.at > old.at).map((x) => (x.from ? '✉️ ' + name(x.from) + ' gửi thư cho bạn.' : x.text)),
    ]
    if (fresh.length) friendNote(fresh[0] + (fresh.length > 1 ? ' Và ' + (fresh.length - 1) + ' tin khác.' : ''))
  }
  // Which drawer is open under the buttons, and what was typed there, for the resident on screen.
  const visiting = { id: 0, drawer: '', text: '', item: 0 }
  function personPage(p, id) {
    const u = s.me
    const v = s.roster.find((x) => x.id === id)
    personPage.state = personState(id)
    if (!v) return line(p, 'Không tìm thấy cư dân này.')
    if (visiting.id !== id) Object.assign(visiting, { id, drawer: '', text: '', item: 0 })
    const self = id === u.id
    const friend = s.friends.list.find((x) => x.id === id)
    const home = s.lots.find((l) => l.owner === id && l.kind !== 'hotel')
    personTop(p, v, home, friend)
    if (self) {
      const r = row(p)
      el(r, 'small', 'Đây là hồ sơ người khác thấy khi bấm vào bạn.')
      button(r, 'Sửa giấy tờ', () => show('profile'), 'kpMain')
    } else {
      personNews(p, v)
      personActions(p, v, home, friend)
    }
    keepsakeBook(p, v)
    personRecord(p, v)
    if (!self) personMore(p, v, friend)
  }
  // Who this is, where they live and how close the two of you are.
  function personTop(p, v, home, friend) {
    const top = el(p, 'section', undefined, 'idCard personTop')
    const face = el(top, 'div', undefined, 'idFace')
    const pair = el(face, 'div', undefined, v.face ? 'idPair' : undefined)
    if (v.face) pair.append(portrait(v.face, 96))
    pair.append(dressingMirror(v))
    const info = el(top, 'div', undefined, 'idInfo')
    const head = el(info, 'div', undefined, 'personName')
    dressText(el(head, 'strong', v.name), v.look?.name)
    if (v.title) dressText(el(head, 'span', titleText(v.title, v.awards, v.titleRank), 'idTitle'), v.look?.title)
    const badges = el(info, 'div', undefined, 'idBadges')
    el(badges, 'span', v.online ? 'Đang online' : 'Ngoại tuyến', v.online ? 'on' : '')
    if (v.office) el(badges, 'span', R.offices[v.office], 'gold')
    if (v.birthday) el(badges, 'span', '🎂 Sinh nhật hôm nay', 'gold')
    if (v.rehab) el(badges, 'span', 'Đang cải tạo', 'bad')
    else if (v.strikes) el(badges, 'span', 'Thẻ vàng ' + v.strikes + '/' + s.cfg.cardLimit, 'bad')
    if (v.convictions) el(badges, 'span', 'Vào trại ' + v.convictions + ' lần', 'bad')
    el(info, 'p', genderText(v) + ' · ' + v.age + ' tuổi' + (v.bornOn ? ' · Sinh nhật ' + v.bornOn.split('-').reverse().join('/') : '') + ' · Mã #' + v.id)
    const facts = el(info, 'ul', undefined, 'personFacts')
    el(facts, 'li', '🏠 ' + (home ? home.name : 'Chưa có nhà riêng'))
    const wed = el(facts, 'li', v.partner ? '💍 Kết hôn với ' : '💍 Độc thân')
    if (v.partner === s.me.id) wed.append('bạn')
    else if (v.partner) button(wed, name(v.partner), () => show('person', v.partner), 'personLink')
    if (v.bloom) el(facts, 'li', '💐 Đã nhận ' + v.bloom + ' bông hoa')
    el(facts, 'li', '🐶 ' + (v.pet ? (v.pet.name || 'Thú cưng') + ' · Cấp ' + v.pet.level : 'Không dẫn thú cưng'))
    if (!friend) return
    const bond = el(info, 'div', undefined, 'personBond')
    el(bond, 'span', '❤ ' + friend.hearts + ' · ' + heartLevel(friend))
    const text = heartGauge(bond, friend)
    el(bond, 'small', text + ' · Tuần này ' + friend.week + ' tim')
  }
  // Only what is waiting for an answer today.
  function personNews(p, v) {
    const id = v.id
    if (s.friends.asks.includes(id)) {
      const r = row(card(p, '🤝 ' + v.name + ' muốn kết bạn với bạn'))
      answerButtons(r, id)
    }
    if (s.me.offer === id) {
      const r = row(card(p, '💍 ' + v.name + ' đã ngỏ lời với bạn'))
      button(r, 'Đồng ý', () => send('accept', { id, yes: true }), 'kpMain')
      button(r, 'Từ chối', () => send('accept', { id, yes: false }))
    }
    if (v.birthday && s.level !== 'shelter') {
      const r = row(card(p, '🎂 Hôm nay là sinh nhật ' + v.name))
      const text = input(r, 'Lời chúc sinh nhật')
      button(r, 'Ký thiệp', () => text.value.trim() && send('wish', { id, text: text.value }), 'kpMain')
    }
  }
  // Everything you can do with this person, in one place.
  function personActions(p, v, home, friend) {
    const u = s.me, id = v.id
    const bar = el(p, 'div', undefined, 'personActs')
    const act = (icon, label, run, { main, off, drawer } = {}) => {
      const b = button(bar, '', run, main ? 'kpMain' : '')
      if (R.flowers[icon]) b.append(itemIcon(icon, 32))
      else el(b, 'span', icon).setAttribute('aria-hidden', 'true')
      el(b, 'span', label)
      b.disabled = !!off
      if (drawer) b.setAttribute('aria-expanded', visiting.drawer === drawer)
      return b
    }
    const open = (drawer) => () => {
      visiting.drawer = visiting.drawer === drawer ? '' : drawer
      show('person', id)
    }
    if (friend) act(friend.sent ? '❤️' : '🤍', friend.sent ? 'Đã thả tim' : 'Thả tim', () => send('heart', { id }), { main: !friend.sent, off: friend.sent })
    else if (s.friends.waiting.includes(id)) act('⏳', 'Rút lời mời', () => send('friendCancel', { id }))
    else if (!s.friends.asks.includes(id)) act('🤝', 'Kết bạn', () => send('friendAsk', { id }), { main: true })
    const housed = s.level !== 'shelter'
    if (housed) {
      act('🎁', 'Tặng quà', open('gift'), { drawer: 'gift' })
      act('✉️', 'Viết thư', open('letter'), { drawer: 'letter' })
      act('bouquet', 'Tặng hoa', open('flower'), { drawer: 'flower' })
    }
    if (home) act('🏠', 'Vào nhà chơi', () => show('decor', { lot: home.id }))
    if (housed) {
      const reminded = u.remind === s.date
      act('🏃', reminded ? 'Đã nhắc hôm nay' : 'Nhắc tập', () => send('remind', { id }), { off: reminded })
      if (!u.partner && !v.partner && s.level === 'resident' && u.offer !== id)
        act('💍', 'Ngỏ lời', () => askGame('Ngỏ lời', 'Gửi lời cầu hôn tới ' + v.name + '?', () => send('propose', { id })))
    } else line(p, 'Bạn cần có chỗ ở để tặng quà và viết thư cho hàng xóm.')
    if (housed && visiting.drawer === 'flower') flowerRow(card(p, 'Tặng hoa cho ' + v.name, 'Số hoa đã nhận hiện trong hồ sơ. Mỗi người nhận được một lần tặng mỗi ngày từ bạn.'), v)
    if (housed && visiting.drawer === 'gift') giftDrawer(p, v)
    if (housed && visiting.drawer === 'letter') letterDrawer(p, v)
  }
  // Inside a neighbour's home: both of you in the room, and what a guest can do.
  function homeVisit(p, lot) {
    const owner = s.roster.find((v) => v.id === lot.owner), me = s.roster.find((v) => v.id === s.me.id)
    if (!lot.open) {
      line(p, 'Chủ nhà đang khép cửa. Kết bạn với ' + name(lot.owner) + ' để được vào chơi.')
      if (owner) button(p, 'Hồ sơ ' + owner.name, () => show('person', owner.id), 'kpMain')
      return
    }
    const canvas = el(el(p, 'div', undefined, 'decorStage'), 'canvas')
    canvas.width = townDecor.room.width
    canvas.height = townDecor.room.height
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', 'Bên trong ' + lot.name)
    const g = canvas.getContext('2d')
    homeDecor.home(g, lot)
    const stand = (v, x) => {
      if (!v) return
      figure(g, { ...v, facing: 0, stride: 0 }, x, 400, 64)
      g.font = '700 13px system-ui'
      g.textAlign = 'center'
      g.lineJoin = 'round'
      g.lineWidth = 4
      g.strokeStyle = '#2b1d2e'
      g.strokeText(v.name, x, 330)
      g.fillStyle = '#fff3cf'
      g.fillText(v.name, x, 330)
    }
    stand(me, owner?.online ? 360 : 400)
    if (owner?.online) stand(owner, 440)
    if (!owner) return
    const marks = el(p, 'div', undefined, 'homeMarks')
    marks.append(rankingPages.icon('house', 24))
    el(marks, 'strong', 'Nhà Xinh ' + (lot.charm + lot.praises * townRanking.PRAISE) + ' điểm')
    marks.append(rankingPages.vase(24))
    el(marks, 'span', owner.name + ' đã nhận ' + (owner.bloom || 0) + ' bông hoa')
    line(p, owner.online ? owner.name + ' đang ở phố và ra đón bạn.' : owner.name + ' đi vắng. Bạn cứ ghi sổ, chủ nhà về sẽ biết.')
    const r = row(p)
    const called = s.me.calls?.date === s.date && s.me.calls.lots.includes(lot.id)
    button(r, called ? '✓ Đã ghi sổ hôm nay' : 'Ghi sổ ghé thăm', () => send('visitHouse', { id: lot.id }), called ? '' : 'kpMain').disabled = called
    const praised = s.me.praised?.day === s.date && s.me.praised.lots.includes(lot.id)
    button(r, praised ? '✓ Đã khen nhà xinh' : 'Khen nhà xinh', () => send('praise', { id: lot.id })).disabled = praised
    const friend = s.friends.list.find((x) => x.id === owner.id)
    if (friend) button(r, friend.sent ? '✓ Đã thả tim' : 'Thả tim', () => send('heart', { id: owner.id })).disabled = friend.sent
    button(r, 'Viết lưu bút', () => {
      Object.assign(visiting, { id: owner.id, drawer: 'book', text: '', item: 0 })
      show('person', owner.id)
    })
    button(r, 'Hồ sơ', () => show('person', owner.id))
    if (s.level !== 'shelter') flowerRow(p, owner)
  }
  // The pages neighbours have written for this resident. Read from the town when the page opens.
  const books = {}
  async function readBook(id) {
    const count = s.keepsakes?.[id] || 0
    if (books[id]?.count === count && Date.now() - books[id].at < 30000) return
    books[id] = { ...books[id], count, at: Date.now() }
    const result = await api('keepsakes', { id })
    if (result?.diary) keepBook(result)
  }
  function keepBook(result) {
    const { book, pages } = result.diary
    books[book] = { count: pages.length, at: Date.now(), pages }
    if (panelOpen() && page === 'person' && arg === book) show('person', book)
  }
  function keepsakeBook(p, v) {
    readBook(v.id)
    const self = v.id === s.me.id
    const pages = books[v.id]?.pages || []
    const mine = pages.find((x) => x.from === s.me.id)
    const a = card(p, 'Lưu bút' + (pages.length ? ' · ' + pages.length + ' trang' : ''))
    a.classList.add('keepsakes')
    const change = async (action, data) => {
      const result = await api(action, data)
      if (!result) return
      visiting.drawer = visiting.text = ''
      note.textContent = result.feedback
      keepBook(result)
    }
    if (!self && s.level !== 'shelter') {
      if (visiting.drawer === 'book') {
        const form = el(a, 'div', undefined, 'keepsakeForm')
        const text = el(form, 'textarea')
        text.maxLength = townDiary.LONG
        text.rows = 4
        text.placeholder = 'Viết đôi dòng cho ' + v.name + '. Cả phố đều đọc được.'
        text.setAttribute('aria-label', 'Lời lưu bút')
        text.value = visiting.text || mine?.text || ''
        visiting.ink ??= mine?.ink ?? 0
        const r = row(form)
        const paint = () => {
          text.style.color = townDiary.inks[visiting.ink]
          for (const [i, b] of [...r.querySelectorAll('.inkDrop')].entries()) b.setAttribute('aria-pressed', i === visiting.ink)
        }
        townDiary.inks.forEach((color, i) => {
          const b = button(r, '', () => { visiting.ink = i; paint() }, 'inkDrop')
          el(b, 'i').style.background = color
          b.title = townDiary.inkNames[i]
          b.setAttribute('aria-label', townDiary.inkNames[i])
        })
        const go = button(r, mine ? 'Sửa' : 'Viết', () => change('keepsakeWrite', { id: v.id, text: text.value, ink: visiting.ink }), 'kpMain')
        button(r, 'Thôi', () => { visiting.drawer = visiting.text = ''; show('person', v.id) })
        const left = el(r, 'small')
        text.oninput = () => {
          visiting.text = text.value
          go.disabled = !text.value.trim()
          left.textContent = text.value.length + '/' + townDiary.LONG
        }
        text.oninput()
        paint()
      } else
        button(row(a), mine ? 'Sửa trang của bạn' : 'Viết lưu bút', () => {
          Object.assign(visiting, { drawer: 'book', text: '', ink: mine?.ink ?? 0 })
          show('person', v.id)
        }, mine ? '' : 'kpMain')
    }
    if (!pages.length) return line(a, self ? 'Chưa có trang nào. Hãy rủ bạn bè viết cho bạn nhé.' : 'Cuốn sổ còn trống. Bạn viết trang đầu tiên nhé!')
    const grid = el(a, 'div', undefined, 'keepsakePages')
    for (const x of pages) {
      const sheet = el(grid, 'article')
      const words = el(sheet, 'p', x.text)
      words.style.color = townDiary.inks[x.ink]
      const foot = el(sheet, 'footer')
      button(foot, name(x.from), () => show('person', x.from), 'personLink')
      el(foot, 'small', x.on.split('-').reverse().join('/'))
      if (self || s.gm || x.from === s.me.id)
        button(foot, '✕', () => askGame('Xoá trang lưu bút', 'Xoá trang của ' + name(x.from) + '? Trang đã xoá không lấy lại được.', () => change('keepsakeDrop', { id: v.id, from: x.from })), 'keepsakeDrop').setAttribute('aria-label', 'Xoá trang của ' + name(x.from))
    }
  }
  // The wall paper of the week, and the one still being written.
  const paperIcons = { airMarriage: '💍', airRelic: '💎', airVilla: '🏡', airElection: '🗳️', airDuo: '💞', airHotel: '🏨', airLottery: '🎟️', airProject: '🏗️', airBirthday: '🎂', airAchievement: '🏅' }
  const papers = { at: 0, open: 0 }
  async function readPapers(action = 'paper', data = {}) {
    papers.at = Date.now()
    const result = await api(action, data)
    if (!result?.diary) return
    Object.assign(papers, result.diary)
    if (result.feedback) note.textContent = result.feedback
    if (panelOpen() && page === 'paper') show('paper')
  }
  function paperPage(p) {
    if (Date.now() - papers.at > 20000) readPapers()
    if (!papers.papers) return line(p, 'Đang mở báo…')
    const all = [...papers.papers.map((x) => ['Số ' + x.no, x]), ['Tuần này', papers.draft]]
    // The newest printed paper first, or the draft while there is none.
    const list = [...all.slice(0, -1), all.at(-1)]
    const r = row(p)
    papers.open = Math.min(papers.open, list.length - 1)
    list.forEach(([label], i) => {
      button(r, label, () => { papers.open = i; show('paper') }).setAttribute('aria-pressed', i === papers.open)
    })
    const [label, x] = list[papers.open]
    const day = (d) => d.slice(5).split('-').reverse().join('/')
    const sheet = el(p, 'article', undefined, 'wallPaper')
    const head = el(sheet, 'div', undefined, 'paperHead')
    el(head, 'strong', 'Báo tường ' + R.townTitle(s.town))
    el(head, 'small', (x === papers.draft ? 'Đang viết · ra ngày ' + day(new Date(Date.parse(x.to) + 864e5).toISOString().slice(0, 10)) : label) + ' · Tuần ' + day(x.from) + ' – ' + day(x.to))
    const [lead, ...rest] = x.news
    const print = (parent, n, tag) => {
      const node = el(parent, tag)
      el(node, 'span', paperIcons[n.key]).setAttribute('aria-hidden', 'true')
      el(node, 'span', n.text.replace(/^[^\p{L}\d“]+/u, ''))
      el(node, 'small', day(n.on))
    }
    if (lead) print(el(sheet, 'div', undefined, 'paperLead'), lead, 'p')
    const columns = el(sheet, 'div', undefined, 'paperColumns')
    if (rest.length) {
      const a = el(columns, 'section')
      el(a, 'h4', 'Chuyện trong phố')
      for (const n of rest) print(a, n, 'p')
    }
    if (x.time.length) {
      const a = el(columns, 'section')
      el(a, 'h4', 'Người giữ phố')
      x.time.forEach(([who, minutes], i) => el(a, 'p', ['🥇', '🥈', '🥉'][i] + ' ' + who + ' · ' + (minutes >= 60 ? Math.floor(minutes / 60) + ' giờ ' : '') + (minutes % 60) + ' phút'))
    }
    if (x.fresh.length) {
      const a = el(columns, 'section')
      el(a, 'h4', 'Hàng xóm mới')
      el(a, 'p', '👋 Chào mừng ' + x.fresh.slice(0, 12).join(', ') + (x.fresh.length > 12 ? ' và ' + (x.fresh.length - 12) + ' người nữa' : '') + '!')
    }
    if (!lead && !x.time.length && !x.fresh.length) el(sheet, 'p', 'Tuần này phố còn yên ắng. Cưới hỏi, nhà mới, trúng số, thành tựu đều sẽ lên báo.')
    const foot = row(p)
    el(foot, 'small', papers.hidden ? 'Báo đang không nhắc tên bạn.' : 'Báo ra mỗi thứ Hai, chỉ đăng chuyện vui.')
    button(foot, papers.hidden ? 'Cho nhắc tên tôi' : 'Đừng nhắc tên tôi', () => readPapers('paperHide', { on: !papers.hidden }))
  }
  // Friends who could lend a hand right now.
  const duoLeft = () => s.cfg.duoWorkMost - (s.me.duoWork?.date === s.date ? s.me.duoWork.ids.length : 0)
  function workMates(p) {
    const done = s.me.duoWork?.date === s.date ? s.me.duoWork.ids : []
    const near = s.friends.list.map((f) => s.roster.find((v) => v.id === f.id)).filter((v) => v?.online && !done.includes(v.id))
    if (!s.cfg.duoWork || !s.friends.list.length || duoLeft() <= 0) return
    line(p, 'Làm cùng lúc với một người bạn, mỗi người được thêm ' + exactTem(s.cfg.duoWork + townLandmark.bonus(s.landmarks, 'duo')) + ' và đôi bạn thêm tim. Hôm nay còn ' + duoLeft() + ' lượt.')
    if (!near.length) return
    const r = row(p)
    const called = s.me.workCalls?.date === s.date ? s.me.workCalls.ids : []
    for (const v of near.slice(0, 6)) {
      if (s.workmates.includes(v.id)) el(r, 'span', '🌱 ' + v.name + ' đang làm', 'mateBusy')
      else button(r, called.includes(v.id) ? '✓ Đã rủ ' + v.name : 'Rủ ' + v.name, () => send('workCall', { id: v.id })).disabled = called.includes(v.id)
    }
  }
  function giftDrawer(p, v) {
    const u = s.me, id = v.id
    const a = card(p, 'Tặng ' + v.name)
    a.classList.add('personDrawer')
    const money = row(a)
    const amount = num(money, 'Tem (bạn có ' + R.compactTem(u.coins) + ')', Math.min(5, Math.max(1, u.coins)), 1, Math.max(1, u.coins))
    amount.step = 1
    for (const n of [5, 20, 50, 100]) if (n <= u.coins) button(money, n, () => { amount.value = n; check() })
    const give = button(money, '', () => send('gift', { id, amount: +amount.value }), 'kpMain')
    const check = () => {
      const ok = Number.isInteger(+amount.value) && +amount.value >= 1 && +amount.value <= u.coins
      give.disabled = !ok
      give.textContent = 'Tặng tem'
    }
    amount.oninput = check
    check()
    // The resident's own bag, without having to go there and pick the receiver again.
    const goods = stacks(u.items.filter((o) => !o.worn && o.placed == null))
    if (!goods.length) return line(a, 'Túi chưa có món nào tặng được. Đồ đang mặc cần tháo ra trước.')
    el(a, 'h4', 'Hoặc chọn một món trong túi')
    const grid = el(a, 'div', undefined, 'giftGrid')
    const foot = row(a)
    const pick = ({ o, count }, tile) => {
      visiting.item = o.id
      for (const b of grid.children) b.setAttribute('aria-pressed', b === tile)
      foot.replaceChildren()
      button(foot, 'Tặng ' + R.goods[o.k][0], () => {
        const give = (n) => send('send', { id: o.id, to: id, amount: 0, count: n }, 'person', id)
        const total = (n) => 'Tặng ' + (n > 1 ? n + ' × ' : '') + avatar(o) + ' cho ' + v.name + '? Quà đã tặng không lấy lại được.'
        if (count < 2) return askGame('Tặng quà', total(1), () => give(1))
        askCount('Tặng quà', o, { most: Math.min(count, 500), line: 'Đang có ' + count, total }, give)
      }, 'kpMain')
    }
    for (const g of goods) {
      const b = button(grid, '', () => pick(g, b))
      b.style.setProperty('--quality', R.colors[g.o.grade])
      if (items.includes(g.o.k) || R.tonics.includes(g.o.k)) b.append(itemIcon(g.o.k, 28, g.o.grade))
      else el(b, 'span', R.goods[g.o.k][1], 'kpIcon')
      el(b, 'span', R.goods[g.o.k][0])
      if (g.count > 1) el(b, 'span', '×' + g.count, 'giftCount')
      b.title = R.goods[g.o.k][0] + ' · ' + R.gradeName(g.o)
      b.setAttribute('aria-pressed', false)
      if (g.o.id === visiting.item) pick(g, b)
    }
  }
  function letterDrawer(p, v) {
    const a = card(p, 'Viết thư cho ' + v.name)
    a.classList.add('personDrawer')
    const text = el(a, 'textarea')
    text.maxLength = 280
    text.rows = 3
    text.placeholder = 'Thư sẽ vào Hộp thư của ' + v.name
    text.setAttribute('aria-label', 'Nội dung thư')
    text.value = visiting.text
    const r = row(a)
    const go = button(r, 'Gửi thư', () => {
      const words = text.value
      Object.assign(visiting, { text: '', drawer: '' })
      return send('letter', { id: v.id, text: words })
    }, 'kpMain')
    const count = el(r, 'small')
    text.oninput = () => {
      visiting.text = text.value
      go.disabled = !text.value.trim()
      count.textContent = text.value.length + '/280'
    }
    text.oninput()
  }
  function personRecord(p, v) {
    const two = el(p, 'div', undefined, 'personRecord')
    const score = card(two, 'Điểm công dân · ' + v.score.total)
    const parts = el(score, 'dl', undefined, 'deedFacts')
    for (const [key, label] of [['work', 'Công ích'], ['training', 'Rèn luyện'], ['luck', 'May mắn'], ['approval', 'Đánh giá'], ['pet', 'Thú cưng']]) {
      el(parts, 'dt', label)
      el(parts, 'dd', v.score[key])
    }
    // The best ones first.
    const awards = Object.entries(v.awards).sort((a, b) => b[1] - a[1])
    const medals = card(two, 'Danh hiệu · ' + awards.length)
    if (!awards.length) line(medals, 'Chưa có danh hiệu.')
    const fill = (parent, list) => {
      const shelf = el(parent, 'div', undefined, 'medalShelf')
      for (const [title, rank] of list) {
        const m = el(shelf, 'span')
        m.append(itemIcon('medal', 24, rank - 1, title))
        el(m, 'span', titleText(title, v.awards) + ' · ' + rankName(title, rank))
      }
    }
    const shown = awards.length > 5 ? 4 : 5
    if (awards.length) fill(medals, awards.slice(0, shown))
    if (awards.length > shown) {
      const rest = el(medals, 'details')
      el(rest, 'summary', 'Xem thêm ' + (awards.length - shown))
      fill(rest, awards.slice(shown))
    }
  }
  // Rare or serious things stay folded away.
  function personMore(p, v, friend) {
    const u = s.me, id = v.id
    const unions = s.weddings.filter((x) => x.ids.includes(id))
    const near = s.level === 'resident' ? inReach(v) : null
    if (!unions.length && !friend && near === null && !s.gm) return
    const more = el(p, 'details', undefined, 'kpCard personMore')
    el(more, 'summary', 'Thêm')
    if (unions.length) {
      el(more, 'h4', 'Lịch sử hôn nhân')
      for (const e of unions) line(more, e.names + ' · ' + e.day + ' → ' + (e.closed || 'Đang kết hôn'))
    }
    if (near !== null) {
      const penalty = R.sentence(s.cfg, s.policy, R.raisesToday(u, s.date) + 1)
      line(more, 'Tấn công hoặc ném đồ nghịch đều bị thẻ vàng, bạn đang có ' + (u.strikes || 0) + '/' + s.cfg.cardLimit + '. Đủ ' + s.cfg.cardLimit + ' thẻ sẽ cải tạo ' + penalty.minutes + ' phút hoặc nộp ' + exactTem(penalty.fine) + '.')
    }
    const r = row(more)
    if (s.gm) button(r, '🛠 Quản lý cư dân', () => show('gmPeople', id))
    if (friend)
      button(r, 'Huỷ kết bạn', () =>
        askGame('Huỷ kết bạn', 'Huỷ kết bạn với ' + v.name + '? ' + friend.hearts + ' tim của hai bạn sẽ mất.', () => send('friendDrop', { id })), 'kpDanger')
    if (near !== null) button(r, near ? 'Tấn công' : 'Tấn công · Hãy đến gần hơn', () => send('attack', { id }), 'attack').disabled = !near
    if (near !== null)
      for (const [kind, n] of prankBag()) button(r, 'Ném ' + R.goods[kind][0] + ' ×' + n, () => (box.close(), play(kind, id)))
  }
  // The town book: how the town is doing, what waits for an answer, then everybody who can help.
  const deskTabs = {
    all: ['Tất cả', 'desk'],
    home: ['Nhà cửa', 'house', ['homes', 'contractor', 'supplier']],
    shop: ['Mua sắm', 'purse', ['shop', 'tailor', 'salon', 'antique', 'depot', 'garage', 'genie']],
    pet: ['Thú cưng', 'pet', ['petShop', 'zoo', 'vet']],
    fun: ['Vui chơi', 'game', ['quiz', 'event', 'lottery']],
    town: ['Việc phố', 'tour', ['daily', 'registrar', 'bulletin', 'chief', 'police', 'mail', 'awards', 'hall', 'office']],
  }
  // Everyday words for a page, for the search field.
  const deskWords = {
    estate: 'mua nhà thuê phòng khách sạn căn hộ', homes: 'mua nhà bán nhà', home: 'gia hạn trả phòng', jobs: 'điểm danh tưới cây trồng hoa công ích tập thể dục việc làm',
    profile: 'căn cước sinh nhật khôi phục nhân vật', family: 'kết hôn cầu hôn ly hôn tiệc cưới', flair: 'đổi màu tên danh hiệu màu chữ',
    shop: 'mua bán đồ ăn nước uống', fashion: 'quần áo mũ kính', salon: 'ngoại hình màu da kiểu tóc nhuộm tóc màu mắt bikini sịp trang điểm', tailor: 'quần áo trang phục mùa', market: 'mua bán đồ cũ rao bán', antique: 'bi ngọc bán đồ cổ', auction: 'trả giá',
    money: 'quyên góp ủng hộ loa phát thanh', police: 'tố cáo phạt bắt', mail: 'gửi thư gửi quà', people: 'cư dân tìm người', friends: 'kết bạn thả tim',
    ranking: 'thi đua xếp hạng giải thưởng cúp', honours: 'giải thưởng tuần trước', diplomas: 'bằng khen cúp',
    lottery: 'mua vé trúng thưởng', loto: 'mua vé trúng thưởng', zoo: 'xiếc biểu diễn', boarding: 'gửi thú', petCare: 'cho ăn', vet: 'chữa bệnh', eggs: 'trứng búa nở thú', split: 'giếng thần ông bụt phân rã tách đồ hũ xương cá', fuse: 'giếng thần ông bụt nâng cấp ghép đồ nâng phẩm', offer: 'giếng thần ông bụt đổi đồ ngẫu nhiên', garage: 'xe máy ngựa heo gà chó trâu máy bay giấy thú cưỡi', repair: 'xe hỏng',
    indoor: 'bàn ghế trang trí nhà', outdoor: 'trang trí sân cây ghế đá', landmarks: 'landmark nâng cấp bitexco chùa một cột nhà thờ đức bà chợ bến thành khuê văn các góp công công trình', board: 'bỏ phiếu trưởng khu phố', paper: 'tin tức trong tuần báo chí', record: 'huy chương lịch sử kỷ lục', gm: 'gm quản trị', badges: 'danh hiệu',
  }
  // Head and shoulders of a neighbour at twice the size of the sheet.
  function bust(u, host) {
    if (host) {
      const face = eventArt.portrait(host)
      face.className = 'deskFace guest'
      return face
    }
    const node = document.createElement('canvas')
    node.width = node.height = 44
    node.className = 'deskFace'
    const g = node.getContext('2d')
    g.imageSmoothingEnabled = false
    figure(g, { ...u, hat: false, snack: false, name: '' }, 22, 71, 64)
    return node
  }
  const deskState = () =>
    JSON.stringify([s.claimed, s.party?.host, s.meeting?.topic, s.chief, !!s.election, s.me.offer, s.me.engaged, s.me.accepted, s.me.welcome, s.friends.asks.length, s.birthday && s.me.present !== s.year, s.town, s.show, s.me.event?.gift])
  function deskPage(p, place) {
    deskPage.state = deskState()
    const u = s.me, c = s.cfg, here = squareLife.enabled()
    const host = townEvents.host(gameNow(), s.show)

    const cover = el(p, 'section', undefined, 'deskCover')
    const sign = el(cover, 'div', undefined, 'deskSign')
    dressText(el(sign, 'strong', R.townTitle(s.town)), s.town?.name_look)
    if (s.town?.slogan) el(sign, 'small', s.town.slogan)
    const facts = el(cover, 'div', undefined, 'deskFacts')
    const fact = (icon, label, value, go) => {
      const b = button(facts, '', go)
      b.append(hudIcon(icon))
      const text = el(b, 'span')
      el(text, 'small', label)
      el(text, 'strong', value)
    }
    const folk = s.roster.filter((v) => !v.gone)
    fact('person', 'Đang online', folk.filter((v) => v.online).length + '/' + folk.length + ' cư dân', () => show('people'))
    fact('tour', 'Khu phố trưởng', s.chief ? name(s.chief) : 'Tạm quản', () => show('chief'))
    fact('purse', 'Quỹ khu phố', R.compactTem(s.tax) + ' tem', () => show('budget'))
    fact('house', 'Chỗ ở của bạn', place?.name || names[s.level], () => show('home'))

    // Only what is open right now. Nothing here on a quiet day.
    const now = []
    const add = (icon, label, info, act, go) => now.push({ icon, label, info, act, go })
    if (u.offer || u.engaged || u.accepted || s.weddings.some((e) => !e.paid && e.guests.includes(u.id)))
      add('heart', u.offer ? 'Có người cầu hôn bạn' : 'Lời mời và tiệc cưới', 'Xem ở Hộ tịch', 'Xem', () => show('family'))
    if (s.friends.asks.length) add('friends', s.friends.asks.length + ' lời mời kết bạn', s.friends.asks.map(name).join(', '), 'Trả lời', () => show('friends'))
    if (s.birthday && u.present !== s.year) add('cake', 'Chúc mừng sinh nhật bạn!', 'Khu phố có quà cho bạn', 'Nhận quà', () => show('profile'))
    if (s.party) add('cake', 'Tiệc sinh nhật của ' + name(s.party.host), 'Đang diễn ra ở sân', 'Đến dự', () => visitNPC('party'))
    if (s.meeting) add('loud', 'Họp khu phố', s.meeting.topic, 'Tham gia', () => visitNPC('meeting'))
    if (s.election && !s.election.locked) add('tour', 'Bầu khu phố trưởng', 'Khóa phiếu ' + fmt(s.election.lock), 'Bỏ phiếu', () => show('board'))
    if (host) {
      const done = u.event?.id === host.id && u.event.gift === s.date
      if (!done) add('gift', host.name + ' ghé phố', 'Hôm nay bạn chưa nhận quà', 'Đến gặp', () => visitNPC('event'))
    }
    if (now.length) {
      el(p, 'h3', 'Đang chờ bạn', 'deskTitle')
      const list = el(p, 'div', undefined, 'questList')
      for (const x of now) {
        const a = el(list, 'article')
        el(a, 'span', undefined, 'questIcon').append(hudIcon(x.icon))
        const text = el(a, 'div')
        el(text, 'strong', x.label)
        el(text, 'small', x.info)
        button(a, x.act, x.go, 'kpMain')
      }
    }

    const tour = u.welcome, steps = Object.entries(R.welcomeSteps)
    if (tour && tour.done.length < steps.length) {
      el(p, 'h3', 'Chào phố · ' + tour.done.length + '/' + steps.length + ' · mỗi bước ' + s.cfg.welcome + ' tem', 'deskTitle')
      const list = el(p, 'ol', undefined, 'deskTour')
      for (const [k, text] of steps) {
        const done = tour.done.includes(k)
        const item = el(list, 'li', undefined, done ? 'done' : '')
        if (done) item.append(hudIcon('done'))
        el(item, 'span', text + (k === 'meet' && !done ? ' (' + tour.met.length + '/' + R.welcomeMeets + ')' : ''))
      }
    }

    const bar = el(p, 'div', undefined, 'deskFind')
    const tabs = el(bar, 'div', undefined, 'deskTabs')
    const find = el(bar, 'input')
    find.type = 'search'
    find.placeholder = 'Tìm việc: mua nhà, cưới, xe…'
    find.setAttribute('aria-label', 'Tìm việc trong sổ phố')
    find.value = deskPage.find || ''
    const grid = el(p, 'div', undefined, 'deskPeople')
    const none = line(p, 'Không thấy việc nào khớp. Thử từ khác nhé.')
    const cards = []
    const person = (role, label, face, keys, note, meet) => {
      keys = keys.filter((k) => k !== 'quiz' || here)
      const a = el(grid, 'article')
      const [who, job] = label.split(' · ')
      const top = button(a, '', meet, 'deskWho')
      const frame = el(top, 'span', undefined, 'questIcon')
      frame.append(face)
      const text = el(top, 'span')
      el(text, 'strong', who)
      if (job) el(text, 'small', job)
      if (note) el(text, 'small', note, 'deskNote')
      const r = el(a, 'div', undefined, 'deskJobs')
      const jobs = keys.map((k) => ({ node: link(r, k, null, squareLife.tabs[k] || { bag: 'Nhân vật', badges: 'Huy chương', record: 'Phòng truyền thống', gm: 'Điều hành', profile: 'Căn cước' }[k]), key: k }))
      for (const j of jobs) j.words = plain(j.node.textContent + ' ' + (deskWords[j.key] || ''))
      cards.push({ node: a, role, words: plain(label), jobs })
    }
    const go = (key) => () => (here ? squareLife.route(key) : visitNPC(key))
    const chief = s.roster.find((v) => v.id === s.chief)
    for (const t of squareLife.roles) {
      const keys = t.pages.filter((k) => t.role !== 'quiz' || s.level === 'resident' || k === 'quiz')
      if (!keys.length) continue
      const label = t.role === 'event' ? host.name + ' · ' + host.job : t.role === 'chief' && chief ? chief.name + ' · Khu phố trưởng' : t.role === 'quiz' ? t.label : R.npcLabel(s.npc, t.role)
      const face = t.role === 'chief' && chief ? { ...chief, sprite: undefined } : t.role === 'zoo' ? { skin: 4 } : t.role === 'salon' ? squareLife.artist : t.role === 'event' ? { skin: host.skin } : { sprite: t.sprite }
      const note = t.role === 'daily' ? (s.claimed ? 'Hôm nay đã xong' : 'Nhận ' + exactTem(c.daily)) : t.role === 'chief' && s.election ? 'Đang bầu cử' : ''
      person(t.role, label, bust(face, t.role === 'event' ? host : null), keys, note, t.role === 'daily' ? go('daily') : go(keys[0]))
    }
    person('lottery', 'Quầy vé số', hudIcon('ticket'), ['lottery', 'loto'], 'Quỹ ' + R.compactTem(s.lottery.fund) + ' tem', go('lottery'))
    person('hall', 'Nhà văn hóa', hudIcon('trophy'), ['meeting', 'record'], '', () => show('record'))
    person('office', 'Của tôi', bust(s.roster.find((v) => v.id === u.id) || u), ['profile', 'bag', 'friends', 'badges', 'gm'], '', () => show('profile'))

    const sift = () => {
      const want = plain(find.value.trim())
      const tab = deskPage.tab || 'all'
      let any = false
      for (const x of cards) {
        const named = !want || x.words.includes(want)
        let seen = 0
        for (const j of x.jobs) {
          const hit = named || j.words.includes(want)
          j.node.hidden = !hit
          seen += hit
        }
        // A search looks through the whole book, whichever tab is open.
        x.node.hidden = want ? !named && !seen : tab !== 'all' && !deskTabs[tab][2].includes(x.role)
        any = any || !x.node.hidden
      }
      none.hidden = any
      for (const b of tabs.children) b.setAttribute('aria-pressed', !want && b.dataset.tab === tab)
    }
    for (const [key, [label, icon]] of Object.entries(deskTabs)) {
      const b = button(tabs, '', () => {
        deskPage.tab = key
        deskPage.find = find.value = ''
        sift()
      })
      b.dataset.tab = key
      b.append(hudIcon(icon))
      el(b, 'span', label)
    }
    find.oninput = () => {
      deskPage.find = find.value
      sift()
    }
    sift()
    if (!here)
      button(p, 'Đến sân khu phố', () => {
        box.close()
        if (!district) leaveArea()
        enterArea(9)
      }, 'kpMain')
  }
  // Everything with a daily limit or a daily gift, gathered in one list. Nothing here pays by itself.
  function quests() {
    const c = s.cfg, u = s.me, t = s.turns || {}
    const timer = u.items.find((o) => o.k === 'retroWatch' && o.worn && !o.broken), watch = timer ? c.relicTurns + (timer.star || 0) : 0
    const list = []
    const add = (icon, label, done, info, go) => list.push({ icon, label, done: !!done, info, go })
    // Games count as done after the first go. The rest of the turns stay visible.
    const game = (key, icon, label, go) => {
      if (t[key] === undefined) return
      const max = c[key + 'Turns'] + watch + townLandmark.bonus(s.landmarks, key)
      if (max) add(icon, label, t[key] < max, t[key] ? 'Còn ' + t[key] + '/' + max + ' lượt có quà' : 'Đã hết lượt có quà', go)
    }
    const npc = (page) => () => squareLife.route(page)
    const spot = (id) => () => {
      const site = id === 'well' ? centerTarget() : yardObjects.find((o) => o.id === id)
      squareLife.clear()
      approach(site)
    }
    add('daily', 'Điểm danh', s.claimed, npcIn('daily') + ' tặng ' + exactTem(c.daily + townLandmark.bonus(s.landmarks, 'daily')), npc('daily'))
    const pay = payday()
    if (pay?.goal) {
      const met = pay.got >= pay.goal
      add('purse', 'Có mặt trong phố', met, (met ? 'Hôm nay ' + pay.got + ' tem · Vẫn cộng ' : 'Đã nhận ' + pay.got + '/' + pay.goal + ' tem · Cộng ') + pay.next + ' tem mỗi ' + c.onlineMinutes + ' phút')
    }
    // Time online pays only residents with a roof, so newcomers are told what they are missing.
    if (!pay && s.level !== 'resident' && !u.rehab) add('house', 'Tìm chỗ ở', false, 'Có chỗ ở thì mỗi ' + c.onlineMinutes + ' phút online được 1 tem', npc('estate'))
    if (s.level !== 'shelter') {
      const morning = townSky.parts(gameNow()).hour < 12
      add('exercise', 'Tập thể dục', s.exercised, s.exercised || morning ? 'Nhảy dây buổi sáng' : 'Chỉ mở trước 12 giờ', s.exercised || morning ? npc('jobs') : null)
    }
    game('work', 'work', 'Làm công ích', npc('jobs'))
    const pals = s.friends.list, left = pals.filter((f) => !f.sent).length
    add('heart', pals.length ? 'Thả tim cho bạn bè' : 'Kết bạn với hàng xóm', pals.length && !left, pals.length ? (left ? 'Còn ' + left + ' người bạn' : 'Đã thả đủ') : 'Có bạn mới thả tim được', () => show('friends'))
    if (pals.length && c.duoWork && c.duoWorkMost && t.work !== undefined) {
      const did = u.duoWork?.date === s.date ? u.duoWork.ids.length : 0
      add('friends', 'Nhiệm vụ đôi', did, did ? 'Đã làm cùng ' + did + ' người bạn' : 'Làm công ích cùng lúc với bạn, thêm ' + exactTem(c.duoWork + townLandmark.bonus(s.landmarks, 'duo')), npc('jobs'))
    }
    const host = townEvents.host(gameNow(), s.show)
    if (host) {
      const mine = u.event?.id === host.id ? u.event : {}
      add('gift', 'Nhận quà của ' + host.name, mine.gift === s.date, 'Mỗi ngày một món sưu tập', npc('event'))
      game('event', 'game', host.trip, npc('event'))
    }
    if (s.level !== 'shelter') {
      const { festival, garden } = commonsUI.quests(), go = (site) => () => { box.close(); if (!district) leaveArea(); enterArea(site) }
      if (c.festivalTurns) add('gift', 'Góp cho quảng trường', ...festival, go(28))
      add('plant', 'Chăm vườn chung', ...garden, go(29))
    }
    game('well', 'target', centerLabel(), spot('well'))
    if (s.level === 'resident' && townLandmark.site(s.landmarks)) game('landmark', 'work', 'Góp xây landmark', npc('landmarks'))
    const place = s.level === 'resident' && s.landmarks?.spot
    if (place && (s.landmarks.quiz?.[place]?.[u.id]?.right.length || 0) < townLandmark.QUESTIONS) {
      const left = townLandmark.open(s.landmarks, place, u.id, s.date, s.cfg.landmarkQuizDaily).length
      add('memory', 'Đố vui về ' + townLandmark.kinds[place].name, !left, left ? 'Còn ' + left + ' câu hôm nay, góp điểm mở buff đặc biệt' : 'Hết câu hôm nay, mai trả lời tiếp', npc('landmarks'))
    }
    game('dig', 'dig', 'Đào cát', spot('sand'))
    game('search', 'recycle', 'Phân loại rác', spot('bin'))
    if (s.level === 'resident') {
      game('rings', 'rings', 'Ném vòng', npc('rings'))
      game('fair', 'memory', 'Nhớ nhanh', npc('challenge'))
    }
    return list
  }
  const questState = () => JSON.stringify(quests().map((q) => [q.label, q.done, q.info])) + squareLife.enabled()
  function questsPage(p) {
    questsPage.state = questState()
    const list = quests()
    const done = list.filter((q) => q.done).length
    const top = card(p, done === list.length ? 'Đã xong hết việc hôm nay!' : 'Đã xong ' + done + '/' + list.length + ' việc hôm nay')
    questBar(el(top, 'div'), list.length, done)
    const tour = s.me.welcome, steps = Object.keys(R.welcomeSteps)
    if (tour && tour.done.length < steps.length) button(row(top), '🧭 Chào phố · ' + tour.done.length + '/' + steps.length, () => show('desk'))
    const here = squareLife.enabled()
    if (!here) {
      line(top, 'Phần lớn việc hằng ngày ở sân khu phố.')
      button(top, 'Đến sân khu phố', () => {
        box.close()
        if (!district) leaveArea()
        enterArea(9)
      }, 'kpMain')
    }
    const grid = el(p, 'div', undefined, 'questList')
    // Unfinished first, otherwise in the usual order.
    for (const q of [...list.filter((x) => !x.done), ...list.filter((x) => x.done)]) {
      const a = el(grid, 'article', undefined, q.done ? 'done' : '')
      el(a, 'span', undefined, 'questIcon').append(hudIcon(q.done ? 'done' : q.icon))
      const text = el(a, 'div')
      el(text, 'strong', q.label)
      el(text, 'small', q.info)
      if (q.go && here) button(a, 'Đi', q.go, q.done ? '' : 'kpMain').setAttribute('aria-label', 'Đi tới ' + q.label)
    }
  }
  // One step for every task of the day.
  function questBar(node, all, done) {
    node.className = 'questBar'
    node.style.setProperty('--all', all)
    node.style.setProperty('--done', done)
  }
  // Time left until the next stamp for being online. A snack makes it run faster for a while.
  function payday() {
    const v = s.me.pay
    if (!v || s.me.rehab) return null
    const now = Date.now() + offset, snack = Math.max(0, (s.me.snack || 0) - v.at)
    const past = Math.max(0, now - v.at)
    const left = Math.max(0, v.left - past * v.rate - Math.min(past, snack))
    const speed = v.rate + (s.me.snack > now ? 1 : 0)
    return { ...v, share: 1 - left / (s.cfg.onlineMinutes * 60000), wait: Math.ceil(left / speed / 1000), speed }
  }
  let paid
  function syncPay() {
    const node = $('onlinePay'), v = payday()
    node.hidden = !v
    if (!v) return (paid = undefined)
    // A short cheer when a stamp has just come in.
    const mark = s.me.id + '/' + s.date
    if (paid?.mark === mark && v.got > paid.got) paid = { mark, got: v.got, gain: v.got - paid.got, until: Date.now() + 6000 }
    else if (paid?.mark !== mark) paid = { mark, got: v.got, until: 0 }
    const fresh = Date.now() < paid.until
    node.classList.toggle('fresh', fresh)
    node.firstElementChild.style.setProperty('--share', Math.round((fresh ? 1 : v.share) * 100) + '%')
    const text = fresh ? '+' + paid.gain + ' tem online!'
      : '+' + v.next + ' sau ' + Math.floor(v.wait / 60) + ':' + String(v.wait % 60).padStart(2, '0') + (v.speed > 1 ? ' ×' + v.speed : '')
    const small = node.lastElementChild
    if (small.textContent !== text) small.textContent = text
    node.title = 'Tem online · Hôm nay đã nhận ' + v.got + ' tem. Cứ ' + s.cfg.onlineMinutes + ' phút có mặt trong phố được cộng tem một lần, không giới hạn.'
  }
  // The character's frame at the bottom left of the square.
  function syncHud() {
    syncPay()
    const list = quests()
    const done = list.filter((q) => q.done).length
    const look = s.roster.find((v) => v.id === s.me.id) || {}
    const own = JSON.stringify([s.me.name, s.me.face, look.gear, look.skin, look.hair, look.color])
    const edit = $('edit')
    if (edit.dataset.own !== own) {
      edit.dataset.own = own
      edit.replaceChildren()
      if (s.me.face) edit.append(portrait(s.me.face, 26))
      else {
        const doll = dressingMirror({ ...look, ...s.me, gear: look.gear })
        doll.classList.add('hudDoll')
        edit.append(doll)
      }
      const who = el(edit, 'span', undefined, 'hudWho')
      el(who, 'b', s.me.name)
      el(who, 'div')
      el(who, 'small')
    }
    const bar = edit.querySelector('.hudWho div')
    if (bar) {
      questBar(bar, list.length, done)
      const text = 'Hôm nay ' + done + '/' + list.length
      if (edit.querySelector('small').textContent !== text) edit.querySelector('small').textContent = text
    }
    $('questCount').textContent = list.length - done
    $('questCount').hidden = done === list.length
    $('quests').setAttribute('aria-label', 'Nhiệm vụ, còn ' + (list.length - done) + ' việc')
  }
  function renewSwitch(parent) {
    const on = s.me.autoRent
    button(parent, on ? '✓ Đang tự gia hạn · Tắt' : 'Bật tự gia hạn', () => send('autoRent', { on: !on }))
    el(parent, 'small', 'Trả từng ngày khi hết hạn, theo giá bạn đang thuê. Tạm ngưng nếu bạn vắng 3 ngày.')
  }
  const ownHome = () => s.lots.find((l) => l.owner === s.me.id && l.kind !== 'hotel')
  const flatsLeft = () => Math.max(0, s.cfg.flats - s.lots.filter((l) => l.kind === 'flat').length)
  const lotKind = (l) => R.homeKinds[l.kind] || (l.kind === 'hotel' ? 'Khách sạn' : 'Nhà trọ')
  const lotColor = (l) => ({ villa: '#ff953b', house: '#54abff', flat: '#64d883' })[l.kind] || '#be81ef'
  // Why the resident cannot buy a home right now, or an empty string.
  function homeBlock() {
    const mine = ownHome()
    if (mine) return 'Bạn đang sở hữu ' + mine.name + '. Hãy đổi sang nhà lớn hơn, hoặc bán xong mới mua căn khác.'
    if (s.listings.some((e) => e.lot && !e.hotel && e.bidder === s.me.id)) return 'Bạn đang dẫn giá một nhà ở phiên đấu giá.'
    return ''
  }
  function sellToOffice(l) {
    const quote = R.homeQuote(l.kind, s.cfg)
    const guests = l.occupied.length ? ' ' + l.occupied.length + ' phòng đang có khách được giữ đến hết hạn.' : ''
    const next = page === 'bag' ? 'bag' : 'estate'
    askGame(
      'Bán nhà',
      'Bán ' + l.name + ' cho ' + npcIn('homes') + ' với giá ' + exactTem(quote.offer) + '? Nội thất trở về túi Vật tư.' + guests + ' Bạn cần tìm chỗ ở mới sau khi bán.',
      () => send('sellHome', { id: l.id, version: l.version, price: quote.offer, confirm: true }, next, null),
    )
  }
  // The property tab lists each deed with its state and the ways to sell it.
  function propertyBag(p, view) {
    const u = s.me
    const chosen = view?.lot && s.lots.find((l) => l.id === view.lot && l.owner === u.id)
    if (chosen) {
      button(p, '‹ Bất động sản', () => show('bag', null))
      return building(p, chosen)
    }
    const deed = (l, paper) => {
      const a = el(p, 'article', undefined, 'kpCard deed')
      a.style.setProperty('--quality', lotColor(l))
      const art = el(a, 'div', undefined, 'deedArt')
      art.append(lotIcon(l, 64))
      const info = el(a, 'div', undefined, 'deedInfo')
      el(info, 'small', paper, 'itemGrade')
      el(info, 'strong', l.name)
      return { info, facts: el(info, 'dl', undefined, 'deedFacts'), actions: row(a) }
    }
    const fact = (list, label, value) => {
      el(list, 'dt', label)
      el(list, 'dd', value)
    }
    const mine = ownHome()
    const hotels = s.lots.filter((l) => l.owner === u.id && l.kind === 'hotel')
    const stay = s.lots.find((l) => l.stay)
    el(p, 'h4', 'Nhà của bạn · ' + (mine ? 1 : 0) + '/1')
    if (mine) {
      const l = mine
      const quote = R.homeQuote(l.kind, s.cfg)
      const listing = l.listing && s.listings.find((e) => e.id === l.listing)
      const { info, facts, actions } = deed(l, (l.kind === 'flat' ? 'Giấy chứng nhận' : 'Sổ đỏ') + ' · ' + lotKind(l))
      if (l.address !== l.name) fact(facts, 'Địa chỉ', l.address)
      if (l.purchased) fact(facts, 'Giá mua', exactTem(l.purchased))
      fact(facts, 'Giá cơ sở', exactTem(quote.base))
      if (l.rates.length) fact(facts, 'Phòng có khách', l.occupied.length + '/' + l.rates.length)
      fact(facts, 'Nội thất', l.furniture.length + ' món')
      if (listing) {
        el(
          info,
          'p',
          (listing.end ? 'Đang đấu giá · ' : 'Đang rao bán · ') +
            exactTem(listing.price) +
            (listing.end ? ' · Chốt ' + until(listing.end) : '') +
            (listing.bidder ? ' · Dẫn đầu ' + name(listing.bidder) : ''),
          'deedState',
        )
        const cancel = button(actions, 'Rút tin', () =>
          send('trade', { id: listing.id, action: 'cancel' }, 'bag', null),
        )
        cancel.disabled = !!listing.bidder
        if (listing.bidder) line(info, 'Đã có người trả giá nên không rút được. Nhà sang tên khi phiên kết thúc.')
        else line(info, 'Rút tin nếu muốn bán cho ' + npcIn('homes') + ' hoặc đổi giá.')
        link(actions, 'homes', null, 'Xem tin')
      } else {
        line(info, 'Bán lại cho ' + npcIn('homes') + ' được ' + exactTem(quote.offer) + '.')
        button(actions, 'Bán', () => sellToOffice(l), 'kpMain')
        button(actions, 'Quản lý', () => show('bag', { lot: l.id }))
      }
      button(actions, 'Trang trí', () => show('decor', { lot: l.id }))
    } else {
      const empty = el(p, 'div', undefined, 'deedEmpty')
      el(empty, 'strong', stay || u.social ? 'Bạn chưa sở hữu nhà' : 'Bạn chưa có chỗ ở')
      line(empty, homeBlock() || 'Bạn có thể mua căn hộ, nhà riêng hoặc biệt thự.')
      button(empty, 'Tìm nhà', () => {
        estateFilter = stay || u.social ? 'sale' : undefined
        show('estate', null)
      }, 'kpMain')
    }
    if (stay || u.social) {
      el(p, 'h4', 'Nơi đang ở')
      if (stay) {
        const { facts, actions } = deed(stay, 'Giấy thuê phòng · ' + lotKind(stay))
        fact(facts, 'Phòng', stay.stay.room + 1)
        fact(facts, 'Đã trả', exactTem(stay.stay.total))
        fact(facts, 'Trả phòng', fmt(stay.stay.until))
        renewSwitch(actions)
        button(actions, 'Gia hạn hoặc trả phòng', () => show('home'))
      } else {
        const { facts, actions } = deed({ kind: 'social', name: 'Nhà ở xã hội' }, 'Giấy chứng nhận NOXH')
        fact(facts, 'Chuyển nhượng', 'Không')
        button(actions, 'Trả nhà', () => show('home'))
      }
    }
    if (hotels.length) el(p, 'h4', 'Quyền kinh doanh')
    for (const l of hotels) {
      const { facts, actions } = deed(l, 'Kinh doanh khách sạn')
      fact(facts, 'Hết hạn', fmt(l.end))
      fact(facts, 'Phòng có khách', l.occupied.length + '/' + l.rates.length)
      fact(facts, 'Phòng đã đặt giá', l.rates.filter(Boolean).length + '/' + l.rates.length)
      button(actions, 'Quản lý phòng', () => show('bag', { lot: l.id }), 'kpMain')
    }
  }
  // The estate office uses the same shelf as the shops, with one tile per home.
  let estateFilter
  const rentable = (l) => l.rates.some((v, i) => v && (l.kind === 'public' || !l.occupied.includes(i)))
  function lotIcon(l, size = 52) {
    const icon = document.createElement('canvas')
    icon.className = 'itemIcon'
    icon.width = icon.height = 64
    icon.style.width = size + 'px'
    icon.style.background = 'none'
    icon.setAttribute('aria-hidden', 'true')
    const site = { hotel: 4, villa: 12, public: 6, flat: 27, social: 28 }[l.kind] ?? [8, 2, 3, 7][l.id % 4]
    const paint = () => {
      const g = icon.getContext('2d')
      g.imageSmoothingEnabled = false
      g.drawImage(landmarkIcons, (site % 9) * 32, Math.floor(site / 9) * 32, 32, 32, 0, 0, 64, 64)
    }
    if (landmarkIcons?.naturalWidth) paint()
    else landmarkIcons?.addEventListener('load', paint, { once: true })
    return icon
  }
  // A price that cannot be paid now stays visible, together with the reason.
  function explainPrice(parent, buy, price) {
    const blocked = homeBlock()
    buy.disabled = !!blocked || s.me.coins < price
    buy.title = blocked
    if (buy.disabled)
      el(parent, 'small', blocked ? (ownHome() ? 'Bạn đã có nhà' : 'Đang chờ đấu giá') : 'Thiếu ' + exactTem(price - s.me.coins))
  }
  function buyLot(parent, l) {
    const price = R.discounted(l.sale, s.me.perks, 'property', s.cfg)
    const mine = ownHome()
    const more = mine && !mine.listing ? price - R.homeQuote(mine.kind, s.cfg).offer : 0
    if (more > 0) {
      el(parent, 'small', 'Bù thêm ' + exactTem(more))
      const swap = button(parent, 'Đổi nhà', () =>
        askGame(
          'Đổi nhà',
          'Đổi ' + mine.name + ' lấy ' + l.name + ', bù ' + exactTem(more) + '? Nội thất giữ nguyên chỗ trong nhà mới.' +
            (mine.occupied.length ? ' Khách đang thuê ở nhà cũ được ở đến hết hạn.' : ''),
          () => send('swapHome', { id: l.id, version: l.version, price: more, confirm: true }),
        ),
      )
      swap.disabled = s.me.coins < more
      swap.setAttribute('aria-label', 'Đổi nhà, bù ' + exactTem(more))
      swap.title = 'Đổi nhà · Giá ' + exactTem(price) + ' trừ ' + exactTem(price - more) + ' tiền nhà cũ'
      if (swap.disabled) el(parent, 'small', 'Thiếu ' + exactTem(more - s.me.coins))
      return
    }
    const buy = buyButton(parent, price, () =>
      askGame('Mua ' + R.homeKinds[l.kind].toLowerCase(), 'Bạn muốn mua ' + l.name + ' với giá ' + exactTem(price) + '?', () =>
        send('buyHome', { id: l.id, version: l.version, price }),
      ),
    )
    explainPrice(parent, buy, price)
  }
  function estatePage(p, id) {
    const u = s.me,
      c = s.cfg
    if (id && id !== 'flats') {
      if (!trail.length && !squareLife.owns('estate')) button(p, 'Xem tất cả nhà đất', () => show('estate', null))
      if (id !== 'flat') return building(p, s.lots.find((l) => l.id === id))
      const price = R.discounted(c.flat, u.perks, 'property', c)
      const a = card(p, 'Căn hộ chung cư', 'Còn ' + flatsLeft() + '/' + c.flats + ' căn mới. Chọn số tòa bạn muốn ở.')
      a.prepend(lotIcon({ kind: 'flat' }))
      const tower = num(a, 'Số tòa', 1, 1, 999)
      tower.step = 1
      buyButton(a, price, () => send('flat', { tower: +tower.value, price }, 'estate', null), 'kpMain').disabled =
        u.coins < price || !!homeBlock() || !flatsLeft()
      if (homeBlock()) line(a, homeBlock())
      return
    }
    const mine = (l) => l.owner === u.id || !!l.stay
    const views = {
      sale: ['Đang bán', (l) => !l.owner && l.sale > 0],
      rent: ['Cho thuê', (l) => rentable(l) && l.owner !== u.id],
      flat: ['Căn hộ', (l) => l.kind === 'flat'],
      house: ['Nhà riêng', (l) => l.kind === 'house'],
      villa: ['Biệt thự', (l) => l.kind === 'villa'],
      mine: ['Nhà của tôi', mine],
      all: ['Tất cả', () => true],
    }
    const header = row(p)
    showStampAmount(el(header, 'b'), u.coins).append(stampIcon())
    const filter = select(header, 'Lọc', Object.entries(views).map(([k, [label]]) => [k, label]))
    filter.value = id === 'flats' ? 'flat' : estateFilter || (s.level === 'shelter' ? 'rent' : 'sale')
    if (!squareLife.atNPC()) link(row(p), 'homes')
    line(
      p,
      R.npcName(s.npc, 'homes') + ' thu mua lại nhà bằng ' + c.homeRate + '% giá cơ sở. Nội thất luôn thuộc về bạn khi bán hoặc đấu giá nhà.',
    )
    const own = ownHome()
    if (own) {
      const a = card(p, 'Nhà của bạn · ' + own.name, homeBlock())
      button(a, own.listing ? 'Xem tin đang rao' : 'Bán hoặc quản lý', () => show('estate', own.id), 'kpMain')
    }
    const grid = el(p, 'div', undefined, 'itemGrid tradingGrid')
    const tile = (l, title, detail) => {
      const a = el(grid, 'article', undefined, 'itemTile kpCard')
      a.style.setProperty('--quality', lotColor(l))
      a.append(lotIcon(l))
      el(a, 'span', title, 'itemType')
      el(a, 'span', lotKind(l), 'itemGrade')
      if (detail) el(a, 'small', detail)
      return a
    }
    const render = () => {
      grid.replaceChildren()
      if (['sale', 'flat', 'all'].includes(filter.value)) {
        const left = flatsLeft()
        const price = R.discounted(c.flat, u.perks, 'property', c)
        const a = tile({ kind: 'flat' }, 'Căn hộ chung cư', left ? 'Còn ' + left + '/' + c.flats + ' căn mới' : 'Đã hết căn mới')
        a.price = price
        if (left) explainPrice(a, buyButton(a, price, () => show('estate', 'flat'), '', 'Chọn'), price)
      }
      const list = s.lots.filter(views[filter.value][1])
      list.sort((a, b) => Number(mine(b)) - Number(mine(a)) || Number(b.kind === 'public') - Number(a.kind === 'public'))
      for (const l of list) {
        const listing = l.listing && s.listings.find((e) => e.id === l.listing)
        const rooms = l.rates.length
        const a = tile(
          l,
          l.name,
          l.stay
            ? 'Bạn thuê đến ' + fmt(l.stay.until)
            : [l.owner === u.id ? 'Nhà của bạn' : l.owner ? 'Chủ · ' + name(l.owner) : '', l.kind === 'public' ? 'Luôn còn chỗ' : rooms ? rooms + ' phòng' : '']
                .filter(Boolean)
                .join(' · '),
        )
        a.price = listing?.price || l.sale || Math.min(...l.rates.filter(Boolean), Infinity)
        if (listing) {
          el(a, 'small', (listing.end ? 'Đang đấu giá · ' : 'Đang rao bán · ') + R.compactTem(listing.price) + ' tem')
          link(a, 'homes', null, 'Xem tin')
          continue
        }
        if (!l.owner && l.sale > 0) buyLot(a, l)
        const rents = l.rates.filter((v, i) => v && (l.kind === 'public' || !l.occupied.includes(i)))
        if (rents.length && l.owner !== u.id && !l.stay) {
          el(a, 'small', 'Thuê từ ' + R.compactTem(Math.min(...rents)) + ' tem/ngày')
          button(a, 'Thuê', () => show('estate', l.id))
        } else if (l.owner) button(a, l.owner === u.id ? 'Quản lý' : 'Xem nhà', () => show('estate', l.id))
      }
      if (!grid.children.length) line(grid, 'Không có nhà phù hợp.')
      refit?.()
    }
    let refit
    filter.onchange = () => {
      estateFilter = filter.value
      render()
    }
    render()
    refit = shelf(grid, 'estate', { priced: true })
  }
  function building(p, l) {
    const a = card(
      p,
      l.name,
      lotKind(l) + ' · ' + (l.owner ? 'Chủ ' + name(l.owner) : 'Thuộc khu phố') +
        (l.address !== l.name ? ' · Địa chỉ ' + l.address : '') + (l.end ? ' · Hết quyền ' + fmt(l.end) : ''),
    )
    if(l.owner&&l.kind!=='hotel')button(a,l.owner===s.me.id?'Trang trí nhà':'Vào nhà chơi',()=>show('decor',{lot:l.id}))
 const data = { id: l.id, version: l.version }
    a.prepend(lotIcon(l, 64))
    a.classList.add('homeCard')
    const deal = l.listing && s.listings.find((e) => e.id === l.listing)
    if (deal) {
      line(
        a,
        (deal.end ? 'Đang đấu giá · ' : 'Đang rao bán · ') + exactTem(deal.price) + (deal.end ? ' · Chốt ' + until(deal.end) : '') +
          (deal.bidder ? ' · Dẫn đầu ' + name(deal.bidder) : ''),
      )
      link(a, 'homes', null, 'Xem tin rao')
      return
    }
    if (l.kind === 'hotel') line(a, l.owner ? 'Phiên đấu giá tới: ' + fmt(l.end) + '.' : 'Phiên đấu giá tới: ' + (l.retry ? fmt(l.retry) : 'sắp mở') + '. Giá mở ' + exactTem(s.cfg.hotelBid) + ', kéo dài ' + s.cfg.minutes + ' phút.')
    const quote = l.owner === s.me.id && R.homeQuote(l.kind, s.cfg)
    if (l.owner === s.me.id) {
      if (l.purchased) line(a, 'Giá mua · ' + R.compactTem(l.purchased) + ' tem')
      if (l.kind === 'hotel') {
        const title = input(a, 'Biển hiệu', l.name)
        button(a, 'Đặt tên', () => send('hotelName', { ...data, name: title.value }))
      } else {
        const plate = row(a)
        const title = input(plate, 'Tên nhà', l.name)
        title.maxLength = R.homeNameMax
        title.placeholder = 'Tên mặc định'
        button(plate, 'Đổi tên', () => send('homeName', { ...data, name: title.value }))
        el(a, 'small', 'Tối đa ' + R.homeNameMax + ' ký tự. Để trống để lấy tên theo chủ nhà.')
        const sell = card(
          a,
          'Bán lại nhà',
          'Giá cơ sở ' + exactTem(quote.base) + ' · Bạn nhận ' + exactTem(quote.offer) + ' · Ngân sách khu phố nhận ' + exactTem(quote.margin),
        )
        button(sell, 'Bán', () => sellToOffice(l), 'kpMain')
        saleForm(a, l.id, true, l.version)
      }
      l.rates.forEach((v, i) => {
        const r = row(a),
          n = num(r, 'Phòng ' + (i + 1) + (l.occupied.includes(i) ? ' · có khách' : '') + ' · tem/ngày', v)
        button(r, 'Lưu giá', () => send('rate', { ...data, room: i, price: +n.value }))
      })
      return
    }
    if (!l.owner && l.sale > 0) buyLot(a, l)
    l.rates.forEach((v, i) => {
      if (!v || (l.kind !== 'public' && l.occupied.includes(i))) return
      const max = l.end ? Math.floor((l.end - gameNow()) / 86400000) : 365
      if (!max) return
      const days = num(
        a,
        'Phòng ' + (i + 1) + ' · ' + R.compactTem(v) + ' tem/ngày · tối đa ' + max + ' ngày',
        1,
        1,
        max,
      )
      const due = el(a, 'small', 'Trả trước ' + exactTem(v))
      button(a, 'Thuê', () =>
        send('rent', { ...data, room: i, days: +days.value }, 'home'),
      )
      days.oninput = () => (due.textContent = 'Trả trước ' + exactTem(days.value * v))
    })
  }
  function statsKey() {
    return JSON.stringify([s.townStats, s.tax, s.donations, s.project?.name, s.project?.done])
  }
  // Figures side by side: [label, value, note].
  function figures(p, list) {
    const grid = el(p, 'div', undefined, 'figures')
    for (const [label, value, note] of list) {
      const cell = el(grid, 'div')
      el(cell, 'small', label)
      el(cell, 'strong', value)
      if (note) el(cell, 'span', note)
    }
    return grid
  }
  function budgetPage(p) {
    const b = s.budget,
      chief = s.me.id === s.chief
    const sources = [
      ['Chênh lệch nhà đất', b.homes],
      ['Phí đấu giá', b.auctionFees],
      ['Phí dịch vụ', b.otherFees],
      ['Đóng góp', b.gifts],
      ['Bán tài sản', b.resold],
      ['Dự phòng chuyển sang', b.opening],
    ].filter(([, n]) => n)
    figures(p, [
      ['Còn lại', exactTem(s.tax)],
      ['Đã thu', exactTem(sources.reduce((sum, [, n]) => sum + n, 0))],
      ['Đã chi', exactTem(b.spent)],
      ...(s.opinion ? [['Lương cuối kỳ', exactTem(s.opinion.pay), R.chiefTiers[s.opinion.tier]]] : []),
      ...(s.reserve ? [['Dự phòng kỳ sau', exactTem(s.reserve)]] : []),
    ])
    if (sources.length) line(p, 'Nguồn thu · ' + sources.map(([label, n]) => label + ' ' + exactTem(n)).join(' · '))
    line(p, 'Cuối tháng trả lương trưởng khu phố, phần còn lại vào quỹ xổ số.')
    const tools = el(p, 'div', undefined, 'deskTools')
    if (chief)
      for (const gifts of [true, false]) {
        const title = gifts ? 'Tặng quà cho toàn khu phố' : 'Tài trợ giải thưởng'
        const a = card(tools, title, gifts ? s.recipients + ' cư dân nhận, kể cả người ngoại tuyến.' : 'Trích trước toàn bộ giải. Mỗi lượt thắng nhận một giải.')
        const gift = gifts ? select(a, 'Quà', [['coins', 'Tem'], ['cake', 'Bánh quy · ' + exactTem(R.goods.cake[2])]]) : null
        const game = gifts ? null : select(a, 'Trò chơi', Object.entries(R.games))
        const pair = row(a)
        const count = gifts ? null : num(pair, 'Số giải', 5, 1, 1000)
        const amount = num(pair, gifts ? 'Tem mỗi người' : 'Tem/giải', 1, 1)
        const foot = row(a)
        const submit = button(foot, gifts ? 'Tặng quà' : 'Tạo giải', () => {
          const data = { gift: gift?.value, amount: +amount.value, count: gifts ? s.recipients : +count.value, game: game?.value }
          askGame(title, 'Chi ' + exactTem(data.count * data.amount) + ' từ ngân sách cho ' + (gifts ? data.count + ' cư dân' : R.games[data.game]) + '?', () => send(gifts ? 'townGift' : 'sponsor', data))
        }, 'kpMain')
        const total = el(foot, 'small')
        function update() {
          amount.disabled = gift?.value === 'cake'
          if (amount.disabled) amount.value = R.goods.cake[2]
          const cost = +amount.value * (gifts ? s.recipients : +count.value)
          const blocked = game && s.contests[game.value]
          submit.disabled = !!blocked || cost > s.tax || cost <= 0 || [amount, count].some((f) => f && (!Number.isInteger(+f.value) || !f.checkValidity()))
          total.textContent = blocked ? 'Trò chơi này vẫn còn giải.' : 'Tổng ' + exactTem(cost) + (cost > s.tax ? ' · Vượt ngân sách' : '')
        }
        a.onchange = a.oninput = update
        update()
      }
    const give = card(tools, 'Đóng góp vào ngân sách')
    const bar = row(give)
    const n = num(bar, 'Số tem', 1, 1)
    button(bar, 'Đóng góp', () => send('donate', { amount: +n.value, budget: true }), chief ? '' : 'kpMain')
    if (chief) {
      const jobs = card(tools, 'Việc khác của khu phố trưởng')
      for (const [key, label] of [['outdoor', 'Mua ngoại thất'], ['townSign', 'Sửa biểu ngữ'], ['news', 'Ghim tin']])
        errand(jobs, key, null, label)
    }
    const prizes = Object.entries(s.contests)
    if (prizes.length) {
      const a = card(p, 'Giải đang tài trợ')
      for (const [game, pool] of prizes) line(a, R.games[game] + ' · còn ' + pool.left + ' giải · ' + exactTem(pool.amount) + '/giải')
    }
    if (!b.entries.length) return
    el(p, 'h4', 'Thu chi gần đây')
    const table = el(p, 'table', undefined, 'ledger')
    for (const e of b.entries) {
      const tr = el(table, 'tr')
      el(tr, 'td', fmt(e.at))
      el(tr, 'td', e.by)
      el(tr, 'td', e.what)
      el(tr, 'td', (e.amount > 0 ? '+' : '') + exactTem(e.amount), e.amount > 0 ? 'plus' : 'minus')
    }
  }
  function supplyTile(grid, k) {
    const tile = el(grid, 'article', undefined, 'itemTile kpCard')
    tile.append(itemIcon(k, 32))
    el(tile, 'span', R.supplies[k][0], 'itemType')
    return tile
  }
  function supplyPage(p, key) {
    const outside = key === 'outdoor',
      balance = outside ? s.tax : s.me.coins,
      allowed = !outside || s.me.id === s.chief
    const head = row(p)
    el(head, 'strong', (outside ? 'Ngân sách khu phố' : 'Ví cá nhân') + ' · ' + exactTem(balance))
    button(head, outside ? 'Trang trí sân' : 'Trang trí nhà', () => show('decor', { outside }))
    line(p, outside ? 'Ngoại thất mua và đặt được quanh năm, khu phố giữ mãi. Chỉ trưởng khu phố đương nhiệm được mua và sắp xếp.' : 'Nội thất mua bằng tem riêng, kể cả khi bạn là trưởng khu phố.')
    const grid = el(p, 'div', undefined, 'itemGrid')
    const have = {}
    for (const o of outside ? s.outdoors : s.me.items) have[o.k] = (have[o.k] || 0) + 1
    for (const [k, [, price, shared]] of Object.entries(R.supplies)) {
      if (!!shared !== outside) continue
      const tile = supplyTile(grid, k)
      const kind = townDecor.kinds[k]
      tile.group = outside ? townDecor.seasons[kind.season || 'year'] : townDecor.groups[kind.group]
      const [wide, deep] = townDecor.size(k)
      el(tile, 'small', wide + '×' + deep + ' ô' + (have[k] ? ' · đã có ' + have[k] : ''))
      tile.price = price
      buyButton(tile, price, () => buyCount({ k, grade: 0 }, price, (count) => send('supplyBuy', { key: k, price, count }), { purse: balance, have: have[k], ...(outside && { room: 100 }) })).disabled = !allowed || balance < price
    }
    // Wallpaper and floors are bought once and never take room in the bag.
    if (!outside)
      for (const [side, rows, label] of [['wall', townDecor.paper, 'Giấy dán tường'], ['floor', townDecor.tiles, 'Sàn nhà']])
        rows.forEach(([title, price], i) => {
          if (!price) return
          const tile = el(grid, 'article', undefined, 'itemTile kpCard')
          tile.append(homeDecor.swatch(side, i))
          el(tile, 'span', title, 'itemType')
          tile.group = label
          tile.price = price
          if (s.me.finishes?.includes(side + i)) button(tile, 'Dùng', () => show('decor', { finish: true }))
          else buyButton(tile, price, () => send('finishBuy', { key: side + i, price })).disabled = balance < price
        })
    const { outdoor, honour, ...groups } = townDecor.groups
    if (!outside) return shelf(grid, key, { priced: true, groups: [...Object.values(groups), 'Giấy dán tường', 'Sàn nhà'] })
    const labels = homeDecor.outdoorGroups().map((k) => townDecor.seasons[k])
    shelf(grid, key, { priced: true, groups: labels })
    // Keep the shelf's sort order within each visible section.
    const headings = labels.map((label) => {
      const title = el(grid, 'h3', label)
      title.style.gridColumn = '1 / -1'
      return title
    })
    function sections() {
      const tiles = [...grid.children].filter((tile) => tile.group)
      labels.forEach((label, i) => {
        const rows = tiles.filter((tile) => tile.group === label)
        headings[i].hidden = !rows.some((tile) => !tile.hidden)
        grid.append(headings[i], ...rows)
      })
    }
    const bar = grid.previousElementSibling
    bar.addEventListener('input', sections)
    bar.addEventListener('change', sections)
    sections()
    el(p, 'h3', 'Kho của khu phố · ' + s.outdoors.length + ' món')
    if (allowed) line(p, 'Bán lại thu ' + s.cfg.depotRate + '% giá gốc vào ngân sách. Đồ đang bày cần cất trước khi bán.')
    const mine = el(p, 'div', undefined, 'itemGrid')
    // One tile for each kind, however many the town owns.
    const piles = new Map()
    for (const o of s.outdoors) piles.set(o.k, [...(piles.get(o.k) || []), o])
    for (const [k, pile] of [...piles].sort(([a], [b]) => townDecor.kinds[a].at - townDecor.kinds[b].at)) {
      const [label, price] = R.supplies[k], offer = R.townResale(price, s.cfg)
      const spare = pile.filter((o) => o.placed == null), out = pile.length - spare.length
      const tile = supplyTile(mine, k)
      countBadge(tile, pile.length)
      el(tile, 'small', [out && 'Đang bày ' + out, spare.length && 'Trong kho ' + spare.length].filter(Boolean).join(' · '))
      if (allowed && spare.length) {
        el(tile, 'small', 'Bán lại ' + exactTem(offer) + (spare.length > 1 ? ' mỗi món' : ''))
        const { id } = spare[0]
        button(tile, 'Bán', spare.length < 2 ? sellTown(label, offer, 'townSell', { id }) : () =>
          askCount('Bán', { k, grade: 0 }, { most: Math.min(spare.length, 500), line: 'Ngân sách nhận ' + exactTem(offer) + ' mỗi món · Trong kho có ' + spare.length, total: (n) => 'Ngân sách nhận ' + exactTem(offer * n) + '.' }, (count) => send('townSell', { id, count, price: offer })))
      }
      layTile(tile)
    }
  }
  function decoratePage(p, view) {
    const outside = !!view.outside
    const lot = outside ? null : s.lots.find((l) => l.kind !== 'hotel' && (view.lot ? l.id === view.lot : l.owner === s.me.id))
    const guest = lot && lot.owner !== s.me.id
    if (!guest) {
      const tabs = row(p)
      button(tabs, 'Nhà của tôi', () => show('decor', {}), outside ? '' : 'kpMain')
      button(tabs, 'Sân khu phố', () => show('decor', { outside: true }), outside ? 'kpMain' : '')
    }
    if (!outside && !lot) return line(p, 'Bạn cần sở hữu nhà riêng, căn hộ hoặc biệt thự để đặt nội thất.')
    if (guest) return lot.owner ? homeVisit(p, lot) : line(p, 'Nhà này đang trống, chưa có gì để xem.')
    if (outside && s.chief !== s.me.id) return line(p, 'Chỉ khu phố trưởng được trang trí sân. ' + (s.chief ? 'Nhiệm kỳ này là ' + name(s.chief) + '.' : 'Hiện chưa có người đắc cử.') + ' Sân đang có ' + s.outdoors.filter((o) => o.placed).length + ' món.')
    homeDecor.page(p, kit(), view)
  }
  // Flowers for somebody, out of the bag, one gift for each person a day.
  const bagFlowers = () => R.flowerKeys.map((k) => [k, s.me.items.filter((o) => o.k === k && !o.broken).length])
  function flowerRow(p, v) {
    const bar = el(p, 'div', undefined, 'flowerRow')
    if (s.me.flowers?.day === s.date && s.me.flowers.to.includes(v.id)) return line(bar, '💐 Hôm nay bạn đã tặng hoa cho ' + v.name + '. Mai lại ghé nhé!')
    const have = bagFlowers().filter(([, n]) => n)
    for (const [kind, n] of have) {
      const b = button(bar, '', () => send('flower', { id: v.id, kind }))
      b.append(itemIcon(kind, 32))
      el(b, 'span', R.flowers[kind][0] + ' ×' + n)
      el(b, 'small', '+' + R.flowers[kind][3] + ' bông')
    }
    if (!have.length) line(bar, 'Bạn chưa có hoa để tặng. Có thể kiếm hoa bằng điểm danh, hứng phượng, chơi trò chơi, trồng hoa công ích hoặc mở hộp.')
    wrapButton(p)
  }
  function wrapButton(p) {
    const kinds = bagFlowers().filter(([k, n]) => n && k !== 'bouquet').length
    if (kinds < 2) return
    const r = row(p)
    button(r, 'Gói bó hoa lớn', () => send('wrap')).disabled = kinds < R.wrapNeeds
    el(r, 'small', 'Cần ' + R.wrapNeeds + ' loại hoa khác nhau, đang có ' + kinds + '. Bó hoa tính ' + R.flowers.bouquet[3] + ' bông.')
  }

  const meetingState = () => JSON.stringify([s.meeting, s.party?.host, s.level, s.chief, s.meeting && townMeeting.live(s.meeting, serverNow())])
  function meetingPage(p) {
    const m = s.meeting,
      me = s.me
    meetingPage.state = meetingState()
    const boss = me.id === s.chief || s.gm
    if (!m) {
      if (s.party) return link(card(p, 'Sân khấu đang có tiệc', 'Sinh nhật ' + name(s.party.host) + ' đang diễn ra.'), 'party')
      const a = card(p, 'Chưa có buổi họp nào', 'Khu phố trưởng gọi họp khi có việc cần cả phố biểu quyết. Dự họp và bỏ phiếu được ' + s.cfg.meetingPoints + ' điểm công dân mỗi ngày.')
      if (boss) {
        const topic = input(a, 'Nội dung cần bàn')
        topic.maxLength = 80
        topic.placeholder = 'Ví dụ: Lắp thêm đèn đường trước cổng?'
        const wait = select(a, 'Bắt đầu sau', [1, 3, 5, 10, 15, 30, 60].map((n) => [n, n + ' phút']))
        button(a, 'Gọi họp', () => send('meetingCall', { topic: topic.value, wait: +wait.value }), 'kpMain')
      }
      offerParty(p)
      return
    }
    const open = townMeeting.live(m, serverNow()),
      { yes, no } = townMeeting.tally(m),
      sat = townMeeting.joined(m, me.id)
    const a = card(p, '📣 ' + m.topic, name(m.host) + ' chủ trì · ' + (open ? 'Biểu quyết đến ' + until(m.end) : 'Bắt đầu lúc ' + until(m.start)))
    line(a, m.guests.length ? m.guests.length + ' người dự · ' + m.guests.map(name).join(', ') : 'Chưa có ai vào chỗ.')
    line(a, 'Đồng ý ' + yes + ' · Không đồng ý ' + no)
    if (!sat) button(a, m.host === me.id ? 'Lên bục chủ trì' : 'Vào chỗ ngồi', () => meetingMove(), 'kpMain')
    else if (!open) line(a, 'Bạn đã có chỗ. Chờ đến giờ để biểu quyết nhé.')
    else {
      const r = row(a),
        mine = m.votes[me.id]
      for (const [value, label] of [[true, 'Đồng ý'], [false, 'Không đồng ý']])
        button(r, label + (mine === value ? ' ✓' : ''), () => send('meetingVote', { yes: value }), mine === value ? 'kpMain' : '')
    }
    if (m.host === me.id || s.gm) button(row(a), open ? 'Chốt biểu quyết ngay' : 'Hoãn họp', () => send('meetingStop'))
  }
  // The server assigns the seat, so the local actor must follow it.
  async function meetingMove() {
    await send('meetingJoin')
    if (area !== 9 || !townMeeting.joined(s.meeting, s.me.id)) return
    pos = { x: s.me.x, y: s.me.y }
    renderMap()
  }
  const partyState = () => JSON.stringify([s.party, s.level])
  function partyPage(p) {
    const party = s.party,
      me = s.me
    partyPage.state = partyState()
    if (!party) {
      card(p, 'Bàn tiệc đang trống', 'Đến ngày sinh nhật, cư dân có thể bày tiệc miễn phí trên sân khấu.')
      offerParty(p)
      return
    }
    const mine = party.host === me.id,
      host = s.roster.find((v) => v.id === party.host)
    const a = card(
      p,
      '🎂 Sinh nhật ' + host.name,
      party.blown
        ? 'Đã thổi nến! Ảnh kỷ niệm nằm trong Album khu phố.'
        : party.blowAt
          ? 'Cả xóm cùng đếm ngược!'
          : 'Thổi nến trước ' + until(party.end),
    )
    line(
      a,
      party.guests.length
        ? party.guests.length + ' hàng xóm đã ngồi · ' + party.guests.map(name).join(', ')
        : 'Chưa có ai kéo ghế ngồi.',
    )
    if (party.blown) link(a, 'album')
    else if (mine) {
      if (!party.blowAt) {
        line(a, 'Khi thổi nến, ai còn quanh bàn sẽ có mặt trong ảnh và nhận một phần Bánh kem.')
        button(a, 'Thổi nến', () => partyMove('partyBlow'), 'kpMain')
      }
    } else if (!party.guests.includes(me.id))
      button(a, 'Kéo ghế ngồi', () => partyMove('partyJoin'), 'kpMain')
    else line(a, 'Bạn đã có ghế. Ở lại quanh bàn để chụp ảnh và nhận Bánh kem.')
    if (!mine && host.birthday) {
      const text = input(a, 'Lời chúc sinh nhật')
      button(a, 'Ký thiệp', () => send('wish', { id: host.id, text: text.value }))
    }
  }
  // The server assigns the seat, so the local actor must follow it.
  async function partyMove(action) {
    await send(action)
    if (area !== 9 || !birthdayParty.joined(s.party, s.me.id)) return
    pos = { x: s.me.x, y: s.me.y }
    renderMap()
  }
  function offerParty(p) {
    const u = s.me
    if (!s.birthday || s.party || u.partyYear === s.year) return
    if (!u.share) return line(p, 'Chuyển sinh nhật sang Công khai tại Hộ tịch để mở tiệc mời cả xóm.')
    button(
      p,
      'Mở tiệc trên sân khấu',
      async () => {
        const result = await api('partyOpen')
        if (result?.party) visitNPC('party')
      },
      'kpMain',
    )
  }
  // Older photos have no kind: they are all birthdays.
  const albumKinds = { birthday: ['🎂', 'Sinh nhật'], meeting: ['📣', 'Họp khu phố'] }
  const kindOf = (photo) => photo.kind || 'birthday'
  const photoTitle = (photo) => (kindOf(photo) === 'meeting' ? photo.topic : 'Sinh nhật ' + photo.host.name)
  let albumKind = 'all'
  // Paints a saved moment on the stage. Names are only written on the large picture.
  function paintMoment(view, photo, scale, names) {
    const meeting = kindOf(photo) === 'meeting',
      hall = townMeeting.site
    const people = meeting
      ? [
          ...(photo.host ? [{ ...photo.host, ...townMeeting.desk }] : []),
          ...photo.guests.map((x, i) => ({ ...x, ...townMeeting.seat(i) })),
        ]
      : [photo.host, ...photo.guests].map((x, i) => ({ ...x, ...birthdayParty.seat(i) }))
    // The crop grows with the rows that are in use. Thumbnails share one shape.
    const deepest = Math.max(...people.map((x) => x.y))
    const crop = { x: 0, w: names ? 520 : 480, h: names ? Math.max(300, deepest + 20) : 314 }
    view.width = crop.w * scale
    view.height = crop.h * scale
    view.setAttribute('role', 'img')
    view.setAttribute('aria-label', 'Ảnh ' + photoTitle(photo) + ' có ' + people.map((x) => x.name).join(', '))
    const g = view.getContext('2d')
    g.imageSmoothingEnabled = false
    g.scale(scale, scale)
    g.translate(-crop.x, 0)
    if (courtyard?.naturalWidth) g.drawImage(squarePicture(), 0, 0, plaza.width, plaza.height)
    else {
      g.fillStyle = '#efc887'
      g.fillRect(crop.x, 0, crop.w, crop.h)
    }
    townMeeting.paint(g, meeting ? { meeting: { topic: photo.topic, result: { yes: photo.yes, no: photo.no } } } : { party: photo }, photo.at)
    if (!meeting) birthdayParty.paint(g, { blowAt: photo.at, blown: true }, photo.host.name, photo.at, true)
    people.sort((x, y) => x.y - y.y || x.x - y.x)
    for (const x of people) figure(g, x, x.x, x.y, 40)
    if (!names) return
    g.font = 'bold 8.5px system-ui, sans-serif'
    g.textAlign = 'center'
    g.lineJoin = 'round'
    g.lineWidth = 3
    let row = null,
      n = 0
    for (const x of people) {
      // Guests stand close together on the stage, so their names take turns on two heights. Stools are wide apart.
      n = x.y === row ? n + 1 : 0
      row = x.y
      const y = x.y - 42 - (x.y < 200 ? n % 2 : 0) * 10
      g.strokeStyle = '#2b1d2e'
      g.strokeText(x.name, x.x, y)
      g.fillStyle = '#fff6dc'
      g.fillText(x.name, x.x, y)
    }
  }
  function albumPage(p, id) {
    const open = s.album.find((x) => x.id === id)
    const dated = (photo) => photo.day.split('-').reverse().join('/')
    if (open) {
      const list = s.album.filter((x) => albumKind === 'all' || kindOf(x) === albumKind),
        at = list.indexOf(open)
      const bar = row(p)
      button(bar, '← Tất cả ảnh', () => show('album'))
      if (at > 0) button(bar, 'Ảnh mới hơn', () => show('album', list[at - 1].id))
      if (at >= 0 && at < list.length - 1) button(bar, 'Ảnh cũ hơn', () => show('album', list[at + 1].id))
      const a = card(p, albumKinds[kindOf(open)][0] + ' ' + photoTitle(open), albumKinds[kindOf(open)][1] + ' · ' + dated(open))
      paintMoment(el(a, 'canvas', undefined, 'partyPhoto'), open, 3, true)
      if (kindOf(open) === 'meeting') line(a, open.verdict + ' · ' + open.yes + ' đồng ý, ' + open.no + ' không')
      const crowd = [open.host, ...open.guests].filter(Boolean)
      line(a, crowd.length + ' người trong ảnh · ' + crowd.map((x) => x.name).join(', '))
      return
    }
    const tabsRow = row(p)
    tabsRow.classList.add('albumKinds')
    for (const [key, label] of [['all', 'Tất cả'], ...Object.entries(albumKinds).map(([k, [icon, text]]) => [k, icon + ' ' + text])]) {
      const count = s.album.filter((x) => key === 'all' || kindOf(x) === key).length
      const b = button(tabsRow, label + ' · ' + count, () => {
        albumKind = key
        show('album')
      }, albumKind === key ? 'kpMain' : '')
      b.setAttribute('aria-pressed', String(albumKind === key))
    }
    const list = s.album.filter((x) => albumKind === 'all' || kindOf(x) === albumKind)
    if (!list.length)
      return card(p, 'Chưa có ảnh', 'Ảnh được chụp khi chủ tiệc sinh nhật thổi nến và khi buổi họp khu phố kết thúc.')
    const grid = el(p, 'div', undefined, 'albumGrid')
    for (const photo of list) {
      const b = el(grid, 'button', undefined, 'albumThumb')
      b.type = 'button'
      b.title = photoTitle(photo)
      paintMoment(el(b, 'canvas'), photo, 1, false)
      el(b, 'span', photoTitle(photo))
      el(b, 'small', albumKinds[kindOf(photo)][0] + ' ' + dated(photo))
      b.onclick = () => show('album', photo.id)
    }
  }

function renderStats(p) {
    const t = s.townStats
    const fmt = (n) => n.toLocaleString('vi-VN')
    const tem = (n) => R.compactTem(n) + ' tem'
    const [year, month] = t.month.split('-')
    const board = el(p, 'section', undefined, 'townStats')
    board.dataset.snapshot = statsKey()
    el(board, 'h3', 'Chỉ số khu phố')
    const totals = el(board, 'div', undefined, 'townTotals')
    for (const [label, value] of [
      ['Cư dân', fmt(t.residents)],
      ['Lượt công ích', fmt(t.work)],
      ['Tem quyên góp', R.compactTem(t.donations)],
    ]) {
      const cell = el(totals, 'div')
      el(cell, 'strong', value)
      el(cell, 'span', label)
    }
    el(board, 'small', 'Công ích và quyên góp được cộng dồn từ khi lập phố.')
    function group(title, rows) {
      const section = el(board, 'section')
      el(section, 'h4', title)
      const dl = el(section, 'dl')
      for (const [label, value] of rows) {
        el(dl, 'dt', label)
        el(dl, 'dd', typeof value === 'number' ? fmt(value) : value)
      }
    }
    group('Cư dân hiện tại', [
      ['Đang online', t.online],
      ['Nam / Nữ', fmt(t.male) + ' / ' + fmt(t.female)],
      ['Cặp đang kết hôn', t.couples],
      ['Đã điểm danh hôm nay', fmt(t.checkedIn) + ' / ' + fmt(t.residents)],
    ])
    const attendance = el(board, 'progress')
    attendance.max = t.residents || 1
    attendance.value = t.checkedIn
    attendance.setAttribute('aria-label', 'Tỷ lệ điểm danh hôm nay')
    group('Chỗ ở theo số cư dân', [
      ['Sở hữu nhà hoặc căn hộ', t.owners],
      ['Thuê phòng', t.tenants],
      ['Nhà ở xã hội', t.social],
      ['Trung tâm bảo trợ', t.shelter],
    ])
    group('Hoạt động tháng ' + month + '/' + year, [
      ['Lượt công ích', t.monthWork],
      ['Người quyên góp', t.donors],
      ['Tổng quyên góp', tem(t.monthDonations)],
      ['Lượt tập thể dục', t.exercise],
      ['Lượt trả lời đúng', t.correct],
      ['Doanh thu giao dịch ở chợ và đấu giá', tem(t.revenue)],
      ['Ngân sách còn lại', tem(s.tax)],
    ])
    group('Quyên góp chưa phân bổ', [
      ['Hỗ trợ nhà ở xã hội', tem(s.donations)],
      ['Dành cho kỳ xổ số tới', tem(t.lotteryDonations)],
    ])
    if (s.project) group('Công trình đang thực hiện', [[s.project.name, s.project.done + ' / 20 lượt']])
  }
  function community(p, key, id) {
 const own=townPlaces.pages[key]||townFair.pages[key]||rankingPages.pages[key]||wonderUI.pages[key]||landmarkUI.pages[key]||commonsUI.pages[key]||townAntique.pages[key]||townGuide.pages[key]
 if(own)return own(p,kit(),id)
 if(key==='jobs')return jobsCard(p)
 if(key==='budget')return budgetPage(p)
 if(key==='townSign')return townSignPage(p)
 if(key==='indoor'||key==='outdoor')return supplyPage(p,key)
 if(key==='decor')return decoratePage(p,id||{})
 if((key==='chief'||key==='money')&&!squareLife.owns('budget')) button(p,'Đóng góp vào ngân sách KP',()=>show('budget'))

    const u = s.me,
      c = s.cfg
    if (key === 'townStats') return renderStats(p)
    if (key === 'paper') return paperPage(p)
    if (key === 'party') return partyPage(p)
    if (key === 'meeting') return meetingPage(p)
    if (key === 'album') return albumPage(p, id)
    if (key === 'gmPeople' && s.gm) return manageResidents(p, id)
    if (key === 'gm' || key === 'gmPeople') return gm(p)
    if (key === 'loto') {
      lotoPage(p)
    }
    if (key === 'mail') {
      const a = card(p, 'Gửi thư')
      const to = choose(a),
        msg = input(a, 'Lời nhắn')
      button(a, 'Gửi thư', () => send('letter', { id: +to.value, text: msg.value })).disabled = !to.value
      for (const m of u.mail || []) card(p, name(m.from) + ' → ' + name(m.to) + ' · ' + fmt(m.on ?? m.at), m.text)
      for (const m of u.cards || []) card(p, '🎂 ' + m.day + ' · ' + m.from, m.text)
    }
    if (key === 'badges') {
      line(
        p,
        'Đã đạt ' +
          Object.keys(u.awards).length +
          ' danh hiệu. Thành tích vẫn ở đây khi chuyển nhượng kỷ vật.',
      )
      const titles = select(p, 'Đang đeo', [
        ['', 'Bỏ danh hiệu'],
        ...Object.keys(u.awards).map((t) => [t, titleText(t, u.awards)]),
      ])
      titles.value = u.title || ''
      button(p, 'Đổi danh hiệu', () => send('title', { title: titles.value }))
      medalAlbum(p)
      relicCollection(p)
      mysteryList(p)
    }
    if (key === 'police') {
      line(
        p,
        s.fines.length
          ? 'Các biên bản và phản hồi từ ủy ban.'
          : 'Chưa có biên bản nào.',
      )
      const penalty = R.sentence(c, s.policy, R.raisesToday(u, s.date) + 1)
      card(p, 'Thẻ vàng của bạn · ' + (u.strikes || 0) + '/' + c.cardLimit,
        'Tấn công hoặc ném đồ nghịch vào người khác bị 1 thẻ. Đủ ' + c.cardLimit + ' thẻ phải cải tạo ' + penalty.minutes + ' phút hoặc nộp ' + exactTem(penalty.fine) + '.')
    }
    if (key === 'office' || key === 'police') {
      if (key === 'office')
        {
        const r = row(p)
        for (const k of ['profile', 'family', 'people', 'chief', 'board', 'budget', 'money', 'gm']) link(r, k)
      }
      if (s.gm) {
        const fine = card(p, 'Lập biên bản · ' + R.compactTem(s.policy.fine) + ' tem')
        const to = choose(fine),
          why = input(fine, 'Lý do')
        button(fine, 'Phạt theo chính sách', () =>
          askGame('Thu tiền phạt', 'Thu ' + exactTem(s.policy.fine) + ' của ' + name(+to.value) + '?', () =>
            send('fine', { id: +to.value, text: why.value }),
          ),
        ).disabled = !to.value
      }
      for (const f of s.fines) {
        const a = card(
          p,
          name(f.user) + ' · ' + R.compactTem(f.amount) + ' tem',
          f.reason + ' · ' + fmt(f.at),
        )
        if (f.appeal) line(a, f.appeal + ' · Hạn trả lời ' + fmt(f.due))
        if (f.closed) {
          line(a, f.closed + (f.refund ? ' · Đã hoàn tiền' : ''))
          continue
        }
        if (!f.appeal && f.user === u.id) {
          const msg = input(a, 'Lý do')
          button(a, 'Khiếu nại', () => send('appeal', { id: f.id, text: msg.value }))
        }
        if (f.appeal && s.gm) {
          const msg = input(a, 'Phản hồi')
          for (const refund of [true, false])
            button(a, refund ? 'Hoàn tiền' : 'Giữ mức phạt', () =>
              send('review', { id: f.id, text: msg.value, refund }),
            )
        }
      }
    }
    if (key === 'profile') {
      const own = s.roster.find((v) => v.id === u.id)
      const paper = idCard(p, { ...own, ...u, gear: own.gear }, [
        ['Mã cư dân', '#' + u.id],
        ['Giới tính', genderText(u)],
        ['Tuổi', u.age],
        ['Sinh nhật', u.born ? u.birth.split('-').reverse().join('/') + '/' + u.born + (u.share ? '' : ' · Riêng tư') : 'Chưa khai'],
        ['Nơi ở', (ownHome() || s.lots.find((l) => l.stay))?.name || names[s.level]],
        ['Hôn nhân', u.partner ? 'Kết hôn với ' + name(u.partner) : 'Độc thân'],
        ['Điểm công dân', own.score.total],
      ])
      const papers = row(paper)
      button(papers, 'Hồ sơ người khác thấy', () => show('person', u.id))
      button(papers, 'Chỉ số và trang bị', () => show('bag', 'bio'))
      const fun = card(p, 'Trò vui trên sân', u.noSplash ? 'Không ai té nước hay ném gì vào bạn được.' : 'Hàng xóm có thể té nước, ném tuyết và ném đồ nghịch vào bạn.')
      button(fun, u.noSplash ? 'Bật lại' : 'Tắt', () => send('playAllow', { on: !!u.noSplash }))
      avatarPicker(p)
      const b = card(p, 'Đăng ký thay đổi', 'Thông tin nhân vật chỉ đổi được ở đây. Lệ phí vào ngân sách khu phố.')
      const n = input(b, 'Tên · ' + exactTem(c.rename), u.name)
      n.maxLength = 18
      const gender = select(b, 'Giới tính · ' + exactTem(c.gender), [[0, 'Nam'], [1, 'Nữ']])
      gender.value = u.hair ? 1 : 0
      const shirt = select(b, 'Màu áo · Miễn phí', [
        ['#ff744f', 'Cam'],
        ['#38b8bd', 'Xanh ngọc'],
        ['#9b84ed', 'Tím'],
        ['#ffbf35', 'Vàng'],
      ])
      shirt.value = u.color
      // Only the plain preset look has a shirt to colour.
      shirt.parentElement.hidden = !!(u.body || u.skin)
      const feeNote = el(b, 'small')
      const save = button(b, 'Cập nhật', () => {
        const data = { name: n.value.trim(), gender: +gender.value, color: shirt.value, fee: price() }
        const submit = () => send('profile', data)
        if (data.fee) askGame('Cập nhật', 'Đóng lệ phí ' + exactTem(data.fee) + ' để cập nhật giấy tờ?', submit)
        else submit()
      }, 'kpMain')
      const price = () =>
        (n.value.trim() !== u.name ? c.rename : 0) +
        (+gender.value !== (u.hair ? 1 : 0) ? c.gender : 0)
      const quote = () => {
        const cost = price()
        const changed = cost > 0 || shirt.value !== u.color || n.value.trim() !== u.name || +gender.value !== (u.hair ? 1 : 0)
        save.disabled = !changed || cost > u.coins || !n.value.trim()
        feeNote.textContent = !changed ? 'Chưa có thay đổi.' : cost ? 'Lệ phí ' + exactTem(cost) + (cost > u.coins ? ' · Thiếu ' + exactTem(cost - u.coins) : '') : 'Miễn phí.'
      }
      b.oninput = b.onchange = quote
      quote()
      errand(row(b), 'salon', null, 'Đổi màu da, tóc, mắt')
      if (u.changes.length) {
        const log = el(b, 'details')
        el(log, 'summary', 'Lịch sử thay đổi · ' + u.changes.length)
        for (const x of u.changes)
          line(
            log,
            fmt(x.at) + ' · ' + x.old + (x.age ? ' (' + x.age + ')' : '') + ' → ' + x.name + (x.next ? ' (' + x.next + ')' : '') +
              (x.gender === undefined ? '' : ' · Giới tính ' + (x.gender ? 'Nữ' : 'Nam')) + ' · ' + exactTem(x.fee),
          )
      }
      if (s.account) {
        const seat = card(p, 'Tài khoản · ' + s.account.email, 'Chỉ bạn thấy email này. Đăng nhập cùng tài khoản trên máy khác là chơi tiếp được.')
        for (const x of s.account.devices) line(seat, (x.here ? '● ' : '○ ') + x.device + (x.here ? ' · Máy này' : ' · Lần cuối ' + new Date(x.seen).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })))
        const out = row(seat)
        button(out, 'Đăng xuất', () => askGame('Đăng xuất', 'Đăng xuất khỏi máy này?', () => api('logout')))
        if (s.account.devices.length > 1) button(out, 'Thoát các máy khác', () => send('logoutOthers'))
      }
      const swap = el(p, 'details', undefined, 'kpCard')
      el(swap, 'summary', 'Lấy lại nhân vật cũ bằng mã khôi phục')
      line(swap, 'Dùng khi bạn đã tạo nhân vật mới rồi mới xin được mã. Máy này sẽ chuyển sang nhân vật cũ, còn ' + u.name + ' ở lại phố và chỉ lấy lại được khi GM cấp mã.')
      const swapRow = row(swap)
      const code = el(el(swapRow, 'label', 'Mã', 'kpField'), 'input')
      code.maxLength = 20
      code.placeholder = 'ABCD-EFGH'
      button(swapRow, 'Khôi phục', () => {
        if (!code.value.trim()) return code.focus()
        askGame('Khôi phục', 'Rời ' + u.name + ' để chuyển sang nhân vật cũ?', () => recover(code.value))
      })
      // The first declaration is free, later ones are counted for the town's year. The GM sets how many.
      const left = Math.max(0, c.birthEdits - (u.birthEdits?.year === s.year ? u.birthEdits.used : 0)), fixed = !!u.born && !left
      const birth = card(p, 'Sinh nhật', (u.born ? 'Tuổi tự tính theo ngày sinh. ' + (left ? 'Năm nay còn đổi được ' + left + ' lần.' : c.birthEdits ? 'Năm nay đã hết lượt đổi ngày sinh.' : 'Khu phố đang khóa đổi ngày sinh.') : 'Lần khai đầu không tính là đổi. Từ 18 đến 20 tuổi thì người nhỏ hơn một chút.') + ' Công khai thì hàng xóm thấy ngày và tháng, không thấy năm.')
      const [m, d] = (u.birth || '').split('-').map(Number), was = u.born ? u.born + '-' + u.birth : ''
      const dated = birthFields(birth, s.today, u.birth ? [m, d, u.born] : [], () => ready())
      for (const node of dated.root.querySelectorAll('select')) node.disabled = fixed
      const share = select(birth, 'Chia sẻ', [
        ['no', 'Riêng tư'],
        ['yes', 'Công khai'],
      ])
      share.value = u.share ? 'yes' : 'no'
      const keep = button(birth, 'Lưu', () => {
        const value = dated.value(), moved = value !== was
        const go = () => send('birth', { ...(moved && { value }), share: share.value === 'yes' })
        if (!moved || !was) return go()
        askGame('Đổi ngày sinh', 'Đổi thành ' + value.split('-').reverse().join('/') + '? Năm nay còn ' + left + ' lần đổi.', go)
      })
      const ready = () => (keep.disabled = !dated.value() || (dated.value() === was && (share.value === 'yes') === !!u.share))
      share.onchange = ready
      ready()
      if (s.birthday && u.present !== s.year)
        button(birth, '🎂 Nhận quà sinh nhật', () => send('birthday'))
      if (s.party) errand(birth, 'party', null, 'Tiệc của ' + name(s.party.host))
      offerParty(birth)
      if (solo) {
        const test = el(p, 'details')
        el(test, 'summary', 'Chơi thử · Đổi vai trên máy này')
        line(test, 'Đổi vai để kiểm tra quà tặng, đấu giá và các hoạt động nhiều cư dân. Dữ liệu lưu riêng trong trình duyệt này.')
        const chooser = select(test, 'Nhân vật', [
          [0, 'Tạo cư dân mới'],
          ...s.roster.filter((v) => v.id !== u.id).map((v) => [v.id, v.name]),
        ])
        button(test, 'Chuyển vai', () => {
          const user = JSON.parse(localStorage.kp2kState).users.find((x) => x.id === +chooser.value)
          if (user) localStorage.kp2kToken = user.token
          else localStorage.removeItem('kp2kToken')
          location.reload()
        })
      }
    }
    if (key === 'people' || key === 'record') {
      if (key === 'record') {
        if (!squareLife.owns('badges')) link(p, 'badges')
        if (!squareLife.owns('terms')) link(p, 'terms')
        line(p, 'Xếp theo số món cư dân nhặt giúp sạch phố. Bấm vào tên để xem hồ sơ.')
      }
      const q = input(p, 'Tìm tên hoặc mã')
      const list = el(p, 'div')
      const refresh = () => {
        list.replaceChildren()
        const players = s.roster
          .slice()
          .sort((a, b) => (key === 'record' ? b.picks - a.picks : b.score.total - a.score.total))
        for (const v of players.filter((x) =>
          (x.name + ' #' + x.id).toLowerCase().includes(q.value.toLowerCase()),
        )) {
          const r = row(list)
          if (v.face) r.append(portrait(v.face, 28))
          link(r, 'person', v.id, (v.birthday ? '🎂 ' : '') + v.name + ' #' + v.id).classList.add(v.online ? 'isOn' : 'isOff')
          el(r, 'span', v.score.total + ' điểm · Nhặt ' + v.picks + ' món')
        }
      }
      q.oninput = refresh
      refresh()
    }
    if (key === 'person') personPage(p, id)
    if (key === 'quests') questsPage(p)
    if (key === 'friends') friendsPage(p)
    if (key === 'inbox') inboxPage(p)
    if (key === 'family') {
      const a = card(
        p,
        u.partner ? 'Bạn đời · ' + name(u.partner) : 'Đăng ký kết hôn',
        'Mời tối thiểu ' +
          c.inviteCount +
          ' cư dân. Người đứng đơn nộp ' +
          R.compactTem(c.marriage) +
          ' tem và bộ lễ vật. Lịch sử hôn nhân được công khai.',
      )
      if (u.partner) line(a, 'Ly hôn cần Kéo cắt duyên và ' + exactTem(c.divorce) + '.')
      if (u.partner)
        button(a, 'Ly hôn', () =>
          askGame(
            'Ly hôn',
            'Dùng Kéo cắt duyên và nộp ' + exactTem(c.divorce) + ' để ly hôn với ' + name(u.partner) + '?',
            () => send('divorce', { price: c.divorce }),
          ),
        )
      else {
        const gifts = el(a, 'div', undefined, 'registryGifts')
        for (const k of R.vows) {
          const owned = u.items.some(o => o.k === k)
          const gift = el(gifts, 'span', (owned ? '✓ ' : '○ ') + R.goods[k][0], owned ? 'owned' : '')
          gift.prepend(itemIcon(k, 24))
        }
        if (u.offer) {
          line(a, name(u.offer) + ' đã ngỏ lời với bạn.')
          for (const yes of [true, false])
            button(a, yes ? 'Đồng ý' : 'Từ chối', () => send('accept', { id: u.offer, yes }))
        }
        if (u.engaged || u.accepted) {
          line(a, 'Đang làm đơn cùng ' + name(u.engaged || u.accepted))
          button(a, 'Hủy đơn', () => send('withdraw'))
        }
        if (u.engaged) {
          const to = choose(
            a,
            'Mời khách · ' + u.invited.length + '/' + c.inviteCount,
            (x) => !u.invited.includes(x.id) && x.id !== u.engaged,
          )
          button(a, 'Gửi thiệp', () => send('invite', { id: +to.value })).disabled = !to.value
          button(
            a,
            'Kết hôn cùng ' + name(u.engaged),
            () => send('marry', { id: u.engaged, price: c.marriage }),
            'kpMain',
          )
        } else if (!u.accepted) {
          const to = choose(a, 'Bạn đời', (v) => !v.partner)
          button(a, 'Ngỏ lời', () => send('propose', { id: +to.value })).disabled = !to.value
        }
      }
      for (const e of s.weddings.filter((x) => x.ids.includes(u.id) || x.guests.includes(u.id))) {
        const b = card(
          p,
          e.names,
          e.paid
            ? 'Mỗi người nhận ' + R.compactTem(Math.floor(e.total / 2)) + ' tem'
            : 'Tiệc đến ' + until(e.end),
        )
        for (const x of e.cards || [])
          line(b, x.from + ' · ' + x.text + ' · ' + R.compactTem(x.amount) + ' tem')
        if (!e.paid && e.guests.includes(u.id)) {
          const msg = input(b, 'Lời chúc'),
            amount = num(b, 'Tem mừng', 1, 1)
          button(b, 'Gửi thiệp mừng', () =>
            send('card', { id: e.id, text: msg.value, amount: +amount.value }),
          )
        }
      }
    }
    if (key === 'money') {
      const a = card(
        p,
        'Quỹ khu phố',
        'Còn lại ' + R.compactTem(s.tax) + ' tem · Quỹ NOXH ' + R.compactTem(s.donations) + ' tem',
      )
      const n = num(a, 'Số tem', 1, 1)
      for (const social of [true, false])
        button(a, social ? 'Góp cho NOXH' : 'Góp cho xổ số', () =>
          send('donate', { social, amount: +n.value }),
        )
      const voice = s.chief === u.id || u.freeVoice ? 0 : c.speaker
      const msg = input(a, 'Thông báo trên loa · ' + (voice ? exactTem(voice) : 'Miễn phí'))
      button(
        a,
        'Phát loa',
        () => send('speaker', { text: msg.value }),
      )
    }
    if (key === 'news') {
      const calendar = el(p,'details')
      const now = gameNow()
      const list = townSeasons.upcoming(now)
      const active = townSeasons.today(now, s.show)
      calendar.open = active.length > 0
      el(calendar,'summary','Lịch hội khu phố · ' + (active[0]?.name || 'Sắp tới ' + list[0].name))
      line(calendar,'Ghé giữa sân vào ngày hội để nhận ' + s.cfg.festivalGift + ' tem và quà. Mỗi người nhận một lần mỗi dịp.')
      const dayLabel = day => new Date(day*86400000).toISOString().slice(0,10).split('-').reverse().join('/')
      for (const e of [...active.filter(x => x.special), ...list]) {
        const date = e.special ? 'Hôm nay' : dayLabel(e.start) + (e.length>1?' – '+dayLabel(e.start+e.length-1):'')
        line(calendar, e.icon+' '+e.name+' · '+date+' · '+R.goods[e.item][0]+
          (active.includes(e)?u.festivals?.[e.name]===e.start?' · Đã nhận':' · Đang diễn ra':''))
      }
      if (s.gm || u.id === s.chief) {
        const r = row(p),
          msg = input(r, 'Ghim tin')
        button(r, 'Đăng', () => send('post', { body: msg.value }))
      }
      if (!s.posts.length) line(p, 'Chưa có tin mới.')
      for (const x of s.posts) card(p, x.author + ' · ' + fmt(x.time), x.body)
    }
    if (key === 'board' || key === 'chief') {
      // Policy and projects sit with the chief. The hall has no such tab, so its ballot page shows both.
      const office = key === 'chief' || !squareLife.owns('chief')
      if (s.project && !s.forced && office)
        card(p, 'Công trình · ' + s.project.name, s.project.done + '/20 lượt công ích')
      if (!s.forced && s.chief === u.id && !s.project && office) {
        const bar = row(p)
        const project = input(bar, 'Tên công trình')
        button(bar, 'Khởi công', () => send('project', { text: project.value }), 'kpMain')
      }
      const election = s.election
      const policyText = (policy) =>
        Object.entries(R.policy)
          .map(([k, [title]]) => title + ' ' + policy[k])
          .join(' · ')
      if (key === 'board' && !election)
        line(p, 'Ngày 26 mở bầu cử. Điểm công dân chốt danh sách vào cuối ngày 25.')
      if (election && key === 'board') {
        line(
          p,
          s.forced
            ? 'Vui lòng bầu chọn để tiếp tục. Bạn có thể đổi phiếu trước khi khóa.'
            : 'Khóa phiếu ' + fmt(election.lock),
        )
        if (election.void) line(p, 'Không ai bỏ phiếu. Ủy ban tạm quản khu phố tháng tới.')
        for (const v of election.candidates) {
          const a = card(p, name(v.id) + ' · ' + v.points + ' điểm', policyText(v.policy))
          if (election.winner) line(a, v.votes + ' phiếu')
          if (!election.locked && election.voters.includes(u.id))
            button(
              a,
              u.vote === v.id ? '✓ Đã chọn' : 'Bầu cho ' + name(v.id),
              () => send('vote', { id: v.id }),
              'kpMain',
            )
        }
      }
      if (s.forced) return
      if (office) {
        el(p, 'h3', s.chief ? 'Chính sách của ' + name(s.chief) : 'Ủy ban tạm quản')
        figures(p, Object.entries(R.policy).map(([k, [title]]) => [title, s.policy[k]]))
        chiefOpinion(p)
      }
      if (key === 'chief') {
        if (s.chief) link(p, 'person', s.chief, 'Hồ sơ ' + name(s.chief))
        return
      }
      const d = el(p, 'details')
      el(d, 'summary', 'Cam kết tranh cử · đến hết ngày 25')
      const terms = el(d, 'div', undefined, 'cfgGrid')
      const inputs = Object.entries(R.policy).map(([k, [title, , min, max]]) => [
        k,
        num(terms, title + ' (' + min + '–' + max + ')', u.policy[k], min, max),
      ])
      button(d, 'Lưu cam kết', () =>
        send('policy', { policy: Object.fromEntries(inputs.map(([k, n]) => [k, +n.value])) }),
      )
      if (squareLife.isOpen()) return
      if (s.gm || u.id === s.chief) {
        const msg = input(p, 'Thông báo')
        button(p, 'Ghim lên bảng', () => send('post', { body: msg.value }))
      }
      for (const x of s.posts) card(p, x.author + ' · ' + fmt(x.time), x.body)
    }
  }
  function manageResidents(p, id) {
    gmNav(p, 'people')
    const room = el(p, 'div', undefined, 'gmPeople')
    const batch = card(
      p,
      'Tạo nhân vật test',
      'Tự tạo tên, ngoại hình và chỉ số. Nhân vật mới sẽ xuất hiện ngay trên sân khu phố.',
    )
    batch.hidden = !s.gmOwner && !s.roster.some((x) => x.management.test)
    const bar = row(batch)
    bar.hidden = !s.gmOwner
    const count = num(bar, 'Số lượng', 1, 1, 200)
    count.step = 1
    count.required = true
    button(
      bar,
      'Tạo nhân vật test',
      () => {
        if (!count.checkValidity()) {
          note.textContent = 'Nhập số nguyên từ 1 đến 200.'
          count.focus()
          return
        }

        send('gmCreate', { count: +count.value }, 'gmPeople', Math.max(...s.roster.map((x) => x.id)) + 1)
      },
      'kpMain',
    )

    const tests = s.roster.filter((x) => x.management.test)
    if (tests.length) {
      const active = tests.filter((x) => x.online).length
      const group = row(batch)
      el(group, 'strong', active + '/' + tests.length + ' test online')
      for (const online of [true, false]) {
        button(group, online ? 'Cho tất cả test online' : 'Cho tất cả test offline', () =>
          send('gmPresence', { all: true, online }, 'gmPeople', id),
        ).disabled = online ? active === tests.length : !active
      }
      button(group, 'Xoá tất cả test', () =>
        askGame('Xoá tất cả test', 'Xoá hẳn ' + tests.length + ' nhân vật test? Không khôi phục được.', () => send('gmClearTests', {}, 'gmPeople', s.me.id)), 'kpDanger')
    }
    const list = el(room, 'section', undefined, 'kpCard')
    el(list, 'h3', 'Cư dân · ' + s.roster.length)
    const query = el(list, 'input')
    query.type = 'search'
    query.placeholder = 'Tên hoặc ID'
    query.setAttribute('aria-label', 'Tìm cư dân')
    const names = el(list, 'div', undefined, 'gmNames')
    const editor = el(room, 'div')
    function filter() {
      const term = plain(query.value.trim())
      const matches = s.roster.filter((x) => plain(x.name).includes(term) || String(x.id) === term)
      if (!matches.some((x) => x.id === id)) id = matches[0]?.id
      names.replaceChildren()
      for (const x of matches) {
        const b = button(names, '', () => {
          if (id === x.id) return
          id = x.id
          for (const v of names.children) v.setAttribute('aria-pressed', v === b)
          edit()
        })
        b.setAttribute('aria-pressed', x.id === id)
        const { ban, mute } = x.management
        el(b, 'span', (ban ? '🔒 ' : x.rehab ? '🌱 ' : mute ? '🔇 ' : x.online ? '● ' : '○ ') + x.name)
        el(b, 'small', (x.management.test ? 'Test ' : '') + '#' + x.id)
        b.title = x.online ? 'Đang online' : 'Offline'
      }
      edit()
    }
    function edit() {
      editor.replaceChildren()
      const x = s.roster.find((x) => x.id === id)
      if (!x) return line(editor, 'Không tìm thấy nhân vật.')
      const m = x.management
      if (m.test) {
        const status = row(editor)
        el(status, 'strong', x.name + (x.online ? ' · Online' : ' · Offline'))
        button(status, x.online ? 'Cho offline' : 'Cho online', () =>
          send('gmPresence', { id: x.id, online: !x.online }, 'gmPeople', x.id),
        )
      }
      if (s.gmOwner && !solo && !m.test && x.id !== s.me.id) {
        const right = card(editor, 'Quyền GM · ' + (m.role === 'owner' ? 'Chủ phố' : m.role ? 'GM phụ' : 'Không có'), 'GM phụ được nhắc nhở, cấm chat, đưa đi cải tạo, khoá, đổi tên, lập biên bản và trả lời khiếu nại. Không chỉnh được tem, vật phẩm và thông số.')
        const role = m.role ? '' : 'gm'
        button(right, role ? 'Cho làm GM phụ' : 'Thu quyền GM', () => askGame('Quyền GM', role ? 'Cho ' + x.name + ' làm GM phụ?' : 'Thu quyền GM của ' + x.name + '?', () => send('gmRole', { id: x.id, role }, 'gmPeople', x.id)), role ? '' : 'kpDanger')
      }
      const form = el(editor, 'form')
      form.hidden = !s.gmOwner
      form.noValidate = true
      const info = card(form, x.name + ' · #' + id, 'Chỉ số gốc từ 0 đến 100, chưa tính hiệu ứng vật phẩm.')
      const grid = el(info, 'div', undefined, 'cfgGrid')
      const coins = num(grid, 'Số tem', m.coins, 0, R.maxGMCoins)
      const stats = R.stats.map((label, i) => num(grid, label, m.base[i], 0, 100))
      const bag = card(form, 'Thêm vật phẩm · Đang có ' + m.items + ' món')
      const key = goodsSelect(bag, 'Vật phẩm', [['', 'Không thêm']])
      const grade = select(
        bag,
        'Phẩm chất',
        R.grades.map((label, i) => [i, label]),
      )
      const qty = num(bag, 'Số lượng', 1, 1, 500)
      key.onchange = () => {
        const fixed = R.relics.includes(key.value)
        grade.parentElement.hidden = !R.goods[key.value]?.[4]
        grade.disabled = fixed || grade.parentElement.hidden
        grade.value = fixed ? '5' : '0'
        qty.parentElement.hidden = qty.disabled = !key.value
      }
      key.onchange()
      for (const field of [coins, ...stats, qty]) {
        field.required = true
        field.step = 1
      }
      el(form, 'button', 'Lưu cho ' + x.name, 'kpMain').type = 'submit'
      form.onsubmit = (e) => {
        e.preventDefault()
        const invalid = form.querySelector('input:invalid')
        if (invalid) {
          note.textContent = 'Nhập số nguyên từ ' + invalid.min + ' đến ' + invalid.max + '.'
          invalid.focus()
          return
        }
        const data = { id: x.id }
        if (+coins.value !== m.coins) Object.assign(data, { coins: +coins.value, previousCoins: m.coins })
        if (stats.some((field, i) => +field.value !== m.base[i]))
          data.base = stats.map((field) => +field.value)
        if (key.value)
          Object.assign(data, {
            key: key.value,
            grade: grade.disabled ? 0 : +grade.value,
            count: +qty.value,
          })
        send('gmEdit', data, 'gmPeople', x.id)
      }
      discipline(editor, x)
    }
    query.oninput = filter
    filter()
    if (!s.gmOwner) gmLogCard(p)
  }
  function discipline(p, x) {
    const m = x.management
    const { labels, until, duration, needReason } = townWarden
    const box = card(p, 'Kỷ luật · ' + x.name)
    const facts = [
      m.ban && '🔒 Bị khoá ' + until(m.ban.end) + ' · ' + m.ban.reason,
      m.mute && '🔇 Cấm chat ' + until(m.mute.end) + ' · ' + m.mute.reason,
      x.rehab && '🌱 Cải tạo ' + until(x.rehab.end) + ' · ' + (x.rehab.gm ? x.rehab.reason : 'thẻ đỏ'),
      m.warned && '⚠️ Đã nhắc nhở ' + m.warned + ' lần',
      x.strikes && 'Thẻ vàng ' + x.strikes + '/' + s.cfg.cardLimit,
      x.convictions && 'Vào trại ' + x.convictions + ' lần',
    ].filter(Boolean)
    line(box, facts.length ? facts.join('\n') : 'Chưa vi phạm lần nào.').className = 'gmFacts'
    if (x.id === s.me.id) line(box, 'Đây là nhân vật của bạn nên không có thao tác kỷ luật.')
    else if (m.role) line(box, x.name + ' đang có quyền GM. Chủ phố cần thu quyền trước khi xử lý.')
    else {
      const judge = (act, data = {}) => send('gmJudge', { id: x.id, act, ...data }, 'gmPeople', act === 'remove' ? s.me.id : x.id)
      const why = el(el(box, 'label', 'Lý do', 'kpField'), 'input')
      why.maxLength = 120
      why.placeholder = 'Người chơi sẽ đọc được'
      const time = el(box, 'div', undefined, 'cfgGrid')
      const amount = num(time, 'Thời gian', 30, 1, 999)
      amount.step = 1
      const unit = select(time, 'Đơn vị', [[1, 'phút'], [60, 'giờ'], [1440, 'ngày'], [0, 'không thời hạn']])
      unit.onchange = () => (amount.disabled = unit.value === '0')
      const punish = (act, question) => {
        const reason = why.value.trim()
        if (needReason.includes(act) && !reason) {
          note.textContent = 'Hãy ghi lý do để người chơi biết.'
          return why.focus()
        }
        if (act === 'warn') return judge(act, { reason })
        if (!amount.disabled && !amount.checkValidity()) {
          note.textContent = 'Thời gian là số nguyên từ 1 đến 999.'
          return amount.focus()
        }
        const minutes = +unit.value * +amount.value
        const most = act === 'camp' ? townWarden.CAMP_MAX : townWarden.TIME_MAX
        if (minutes > most || (act === 'camp' && !minutes)) {
          note.textContent = labels[act] + ' tối đa ' + duration(most) + '.'
          return amount.focus()
        }
        askGame(labels[act], question + ' ' + duration(minutes) + '?', () => judge(act, { reason, minutes }))
      }
      const acts = row(box)
      button(acts, 'Nhắc nhở', () => punish('warn'))
      button(acts, m.mute ? 'Đổi hạn cấm chat' : 'Cấm chat', () => punish('mute', 'Cấm ' + x.name + ' trò chuyện'))
      button(acts, x.rehab ? 'Đổi án cải tạo' : 'Đưa đi cải tạo', () => punish('camp', 'Đưa ' + x.name + ' vào trại, không nộp phạt ra sớm được, trong'))
      button(acts, m.ban ? 'Đổi hạn khoá' : 'Khoá', () => punish('ban', 'Khoá, không cho ' + x.name + ' vào phố'), 'kpDanger')
      const ease = [m.mute && 'unmute', x.rehab && 'release', m.ban && 'unban', (x.strikes || x.convictions || m.warned) && 'clear'].filter(Boolean)
      if (ease.length) {
        const undo = row(box)
        for (const act of ease) button(undo, labels[act], () => judge(act, { reason: why.value.trim() }), 'kpMain')
      }

      const help = card(p, 'Hỗ trợ')
      const rename = row(help)
      const fresh = el(el(rename, 'label', 'Tên mới', 'kpField'), 'input')
      fresh.maxLength = 18
      fresh.placeholder = x.name
      button(rename, 'Đổi tên', () => (fresh.value.trim() ? judge('rename', { name: fresh.value, reason: why.value.trim() }) : fresh.focus()))
      const tools = row(help)
      button(tools, 'Đưa về sân', () => judge('square')).disabled = !!x.rehab
      button(tools, 'Xoá tin nhắn', () =>
        askGame('Xoá tin nhắn', 'Xoá mọi tin của ' + x.name + ' trên kênh chung và bảng tin?', () => judge('purge')))

      if (!m.test && s.gmOwner) {
        const lost = card(p, 'Mã khôi phục', 'Dành cho người đổi máy hoặc xoá dữ liệu trình duyệt. Hãy chắc chắn đúng người trước khi đưa mã, vì ai có mã sẽ điều khiển ' + x.name + '.')
        const r = m.recovery
        if (r) {
          const show = row(lost)
          el(show, 'strong', r.code.slice(0, 4) + '-' + r.code.slice(4), 'recoverCode')
          line(show, 'Hết hạn ' + until(r.end).replace('đến ', 'lúc '))
        }
        const give = () => judge('recover')
        button(row(lost), r ? 'Cấp mã khác' : 'Cấp mã', () =>
          r ? give() : askGame('Cấp mã', 'Cấp mã khôi phục cho ' + x.name + '? Máy đang dùng nhân vật này sẽ bị thoát khi mã được nhập.', give))
      }

      const gone = el(p, 'details', undefined, 'kpCard')
      gone.hidden = !s.gmOwner
      el(gone, 'summary', 'Xoá nhân vật')
      line(gone, 'Mất hẳn tem, đồ đạc, nhà và hôn nhân. Nhà trả lại quầy nhà đất, tem đấu giá trả lại người mua. Không khôi phục được. Nếu chỉ muốn chặn vào phố, hãy dùng Khoá.')
      const last = row(gone)
      const typed = el(el(last, 'label', 'Xác nhận', 'kpField'), 'input')
      typed.placeholder = 'Gõ “' + x.name + '”'
      const erase = button(last, 'Xoá vĩnh viễn', () => judge('remove', { confirm: typed.value.trim() }), 'kpDanger')
      erase.disabled = true
      typed.oninput = () => (erase.disabled = typed.value.trim() !== x.name)
    }
    const entries = s.discipline || []
    const book = (host, list, naming) => {
      for (const e of list)
        line(host, [new Date(e.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }), naming && e.name, labels[e.act] + (e.minutes === undefined ? '' : ' ' + duration(e.minutes)), e.reason, 'bởi ' + e.by].filter(Boolean).join(' · '))
    }
    const own = entries.filter((e) => e.id === x.id)
    if (own.length) book(card(p, 'Lịch sử · ' + x.name), own.slice(0, 20))
    if (entries.length) {
      const all = el(p, 'details', undefined, 'kpCard')
      el(all, 'summary', 'Sổ kỷ luật cả phố · ' + entries.length)
      book(all, entries.slice(0, 60), true)
    }
  }
  // Goods listed under their bag, in name order, so a long catalogue can still be scanned.
  function goodsSelect(parent, label, first) {
    const field = select(parent, label, first)
    R.bags.forEach((bag, i) => {
      const list = Object.entries(R.goods)
        .filter(([k, v]) => (v[3] || 0) === i && !['tem', 'ring', 'medal'].includes(k))
        .sort((a, b) => a[1][0].localeCompare(b[1][0], 'vi'))
      if (!list.length) return
      const group = el(field, 'optgroup')
      group.label = bag
      for (const [k, [text]] of list) el(group, 'option', text + (R.relics.includes(k) ? ' · Siêu hiếm' : '')).value = k
    })
    return field
  }
  function npcForm(p) {
    const d = card(p, 'Tên NPC')
    line(d, 'Tối đa ' + R.npcNameMax + ' ký tự. Để trống để dùng tên gốc. Tên mới hiện ngay trên bảng tên, trong cửa sổ và trên loa.')
    const grid = el(d, 'div', undefined, 'npcNames')
    const fields = Object.entries(R.npcs).map(([role, [usual, job]]) => {
      const field = input(grid, job, s.npc?.[role] || '')
      field.maxLength = R.npcNameMax
      field.placeholder = usual || 'Chưa có tên riêng'
      return [role, field]
    })
    line(d, 'Khi có trưởng khu phố, quầy ủy ban hiện tên người đắc cử.')
    const bar = row(d)
    button(bar, 'Lưu tên NPC', () => send('npcNames', { names: Object.fromEntries(fields.map(([role, f]) => [role, f.value])) }), 'kpMain')
    button(bar, 'Dùng lại tên gốc', () => {
      for (const [, field] of fields) field.value = ''
      note.textContent = 'Bấm Lưu tên NPC để áp dụng.'
    })
  }
  const gmTabs = {
    town: 'Khu phố',
    people: 'Cư dân',
    event: 'Sự kiện',
    money: 'Kinh tế',
    play: 'Luật chơi',
    goods: 'Vật phẩm',
    backup: 'Sao lưu',
  }
  let gmTab = 'town',
    gmTerm = ''
  // Edits not saved yet. They survive a change of tab and a redraw of the page.
  let gmDraft = {}
  function gmLogCard(p) {
    const a = card(p, 'Nhật ký GM', (s.gmLog || []).length ? '' : 'Chưa có thao tác nào.')
    for (const x of (s.gmLog || []).slice(0, 100)) line(a, new Date(x.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + ' · ' + x.by + ' · ' + x.text)
  }
  function gmNav(p, active) {
    const nav = el(p, 'div', undefined, 'gmNav')
    if (!s.gmOwner) {
      if (!solo) button(nav, 'Tắt chế độ GM', () => send('gmExit'))
      return nav
    }
    for (const [key, label] of Object.entries(gmTabs))
      button(nav, label, () => {
        gmTerm = ''
        if (key !== 'people') gmTab = key
        show(key === 'people' ? 'gmPeople' : 'gm')
        content.scrollTop = 0
      }, key === active ? 'kpMain' : '').setAttribute('aria-pressed', key === active)
    return nav
  }
  // Settings by tab. A setting named nowhere here still shows, under "Khác".
  const gmGroups = {
    town: [
      ['Quảng trường lễ hội', ['festivalTurns', 'festivalWage', 'festivalGoal', 'festivalPrize'], 'Quảng trường đổi theo ngày lễ, ngày thường là dã ngoại và chợ phiên cuối tuần.'],
      ['Vườn chung', ['gardenTurns', 'gardenWage', 'gardenBoost', 'gardenGain']],
      ['Landmark · Thông số', ['landmarkPicks', 'landmarkCost', 'landmarkWork', 'landmarkDays', 'landmarkLock', 'landmarkIdle', 'landmarkShift', 'landmarkTurns', 'landmarkWage', 'landmarkQuizEach', 'landmarkQuizDaily', 'landmarkQuizTem'], 'Đổi giá, công hoặc ngày chỉ áp dụng cho lần khởi công hoặc nâng cấp sau.'],
    ],
    event: [
      ['Mưa vật phẩm · Thông số', ['batch', 'waves', 'gap', 'dropMinutes', 'rainConfirm']],
    ],
    money: [
      ['Tem thưởng', ['start', 'daily', 'work', 'seconds', 'quiz', 'welcome', 'festivalGift', 'birthday', 'onlineMinutes', 'onlineMax']],
      ['Giấy tờ và dịch vụ', ['rename', 'gender', 'marriage', 'divorce', 'speaker', 'speakerWait', 'flair', 'vetFee', 'thread']],
      ['Vé số', ['ticket', 'lottoSmall', 'lottoSunday', 'lottoBuyers', 'firstPool']],
      ['Vựa đồ cũ và tiệm xe', ['depotRate', 'depotBonus', 'depotMargin', 'repairPercent']],
      ['Đấu giá', ['bidStep', 'auctionFee', 'minutes', 'hotelBid']],
    ],
    play: [
      ['Thời gian · Ngày đêm và mùa', ['dayMinutes', 'nightDark']],
      ['Lượt mỗi ngày · Trò ở sân và công ích', ['petalTurns', 'searchTurns', 'digTurns', 'wellTurns', 'centerStar', 'workTurns', 'kickTurns', 'ringsTurns', 'fairTurns', 'triviaTurns', 'triviaTem']],
      ['Khu phố trưởng · Khảo sát và mốc lương', Object.keys(R.config).filter((k) => k.startsWith('chief'))],
      ['Bầu cử và điểm công dân', ['votePercent', 'workWeight', 'workMax', 'luckMax', 'practiceMax'], 'Áp dụng từ đầu tháng sau.'],
      ['Tập luyện', ['exerciseSeconds', 'trainMax', 'trainDays', 'maxBonus'], 'Thời lượng mới áp dụng cho buổi tập sau, không phụ thuộc tốc độ lịch khu phố.'],
      ['Thi đua tuần và tặng hoa', ['race1', 'race2', 'race3', 'flowerGame', 'flowerBox', 'flowerCamp'], 'Trao giải lúc 0 giờ thứ Hai theo lịch khu phố, ba người đầu của mỗi hạng mục.'],
      ['Khách mời sự kiện', ['eventGift', 'eventTurns', 'eventStar', 'eventSwap', 'eventSet'], 'Ông già Noel 15/12–5/1, Ông Đồ dịp Tết, Chú Cà Rem 1/6–21/6, Chú Cuội dịp Trung thu, Phù Thủy dịp Halloween.'],
      ['Sở thú · Ký gửi', ['zooLimit', 'zooFee', 'zooMinutes'], 'Thu phí theo từng 15 phút, làm tròn lên. Các lượt đã gửi giữ nguyên hạn.'],
      ['Công viên · Bắt thú', ['parkSeconds','festivePark','lassoPrice','catchT1','catchT2','catchT3','catchT4'], 'Buff thu phục cộng điểm phần trăm, tối đa 100%.'],
      ['Tỉ lệ xuất hiện theo tier', ['spawnT1','spawnT2','spawnT3','spawnT4'], 'Tổng bằng 100%. Áp dụng từ đàn tiếp theo.'],
      ['Phẩm thú hoang', R.grades.map((_,i) => 'wildGrade'+i), 'Tổng bằng 100%. Từ Thường đến Thần thoại có 0 đến 5 buff.'],
      ['Sức khỏe thú cưng', ['petWeak', 'petWinLoss', 'petDefeatLoss']],
      ['Họp khu phố', ['meetingMinutes', 'meetingPoints'], 'Điểm cộng vào mục rèn luyện của điểm công dân, mỗi người một lần mỗi ngày.'],
      ['Cưới hỏi và tiệc', ['inviteCount', 'partyMinutes', 'birthdayMinutes', 'birthEdits'], 'Khai ngày sinh lần đầu không tính là một lần đổi. Đặt 0 để khóa đổi ngày.'],
      ['Bạn bè', ['friendShared', 'duoMin', 'duoWork', 'duoWorkMost'], 'Mỗi người thả được 1 tim mỗi ngày cho từng người bạn. Tổng kết đôi bạn vào 0 giờ thứ Hai.'],
      ['Thiên Lôi nhòm ngó', ['thunderLuck', 'thunderMax', 'thunderWave', 'thunderGap'], 'May mắn càng thấp thì càng dễ bị sét đánh khi đứng trên sân. Trời mưa thì khả năng gấp đôi. Khi một người bị chọn, những người kém may khác trên sân có thể trúng cùng lúc.'],
      ['Né tấn công', ['dodgeMax'], 'Khéo léo càng cao thì càng dễ né. Người đánh hụt vẫn bị thẻ. Đặt 0 để tắt.'],
      ['Thẻ phạt và trại cải tạo', ['cardLimit', 'rehabMinutes', 'rehabFine', 'campRaises']],
    ],
    goods: [
      ['Số ô túi đồ', [...Object.values(R.capacityKeys).filter((k) => R.config[k]), 'bagGrow'], 'Mỗi cư dân nới được tới ' + R.bagMax + ' ô mỗi ngăn. Giá gấp đôi trong 5 lần đầu, sau đó giữ nguyên.'],
      ['Chìa khoá và hộp sự kiện', ['keyFind', 'keyDaily', 'keyGame', 'boxGame', 'festDaily', 'festBox', 'festPet', 'festSuit'], 'Mỗi lần ra chìa: 50% đồng, 28% bạc, 14% vàng, 6% bạch kim, 2% kim cương. Mỗi lần ra hộp: 60% đồng, 30% bạc, 10% vàng. Dẫn đầu trò giữa sân cả tuần được hộp bạch kim, cả tháng được hộp kim cương.'],
      ['Dòng bị phong ấn', ['sealChance', 'sealFee', 'sealOdds', 'sealHard', 'sealLuck']],
      ['Giếng Thần', ['fuseRate', 'fuseHard', 'fuseLuck', 'fuseMax', 'fuseWear', 'fusePets', 'fuseFee', 'fuseHigh', 'fuseRelic', 'offerFee', 'offerRelic'], 'Phí gấp đôi sau mỗi bậc phẩm. Vật phẩm siêu hiếm, hộp, chìa, trứng và hoa luôn cần 3 món. Cỏ may mắn cộng thêm 5 đến 30% tỉ lệ dung hợp.'],
      ['Vật phẩm siêu hiếm', ['relicGold', 'relicDig', ...Object.values(R.relicPowers).map((v) => v[0]), 'relicSet']],
      ['Hoá trang', R.body.parts.map((v) => v[1]), 'Mỗi màu hoặc kiểu trả một lần. Cư dân cũ tạo dáng lần đầu miễn phí.'],
      ['Tiệm may', ['suitPrice', 'suitBuff'], 'Mỗi mùa bán một bộ, theo mùa đang hiện trên sân. Vựa đồ cũ mua lại theo giá này.'],
      ['Buff thú cưng', Object.keys(R.buffs)],
      ['Nước tăng lực', ['tonicBonus', 'tonicMinutes']],
      ['May mắn và tỉ lệ khác', ['mmRate', 'cutRate', 'recovery', 'curse', 'miniThread', 'miniScissors']],
    ],
  }
  // Daylight, weather, season effects and events, switched with one press. Nothing here waits for the save button.
  function skyPanel(p) {
    const now = { weather: s.cfg.weatherMode, season: s.cfg.seasonMode, time: s.cfg.skyTime }
    const a = card(p, 'Bầu trời ngay bây giờ', 'Bấm là cả phố thấy ngay, giữ tới khi bạn đổi lại. Chỉ đổi hình ảnh: đồng hồ, điểm danh, thuê nhà và bầu cử vẫn theo giờ thật.')
    a.classList.add('whole')
    const choice = (parent, label, options, current, pick) => {
      if (label) el(parent, 'h4', label)
      const r = row(parent)
      for (const [value, text] of options) {
        const b = button(r, text, () => pick(value), current === value ? 'kpMain' : '')
        b.setAttribute('aria-pressed', current === value)
      }
    }
    const set = (next) => send('gmSky', { ...now, ...next })
    // The GM sees the sky follow the slider at once; the town gets it when the slider is let go.
    el(a, 'h4', 'Giờ của bầu trời')
    const dial = el(a, 'label', undefined, 'skyDial'), told = el(dial, 'output'), slider = el(dial, 'input')
    const real = Math.floor(townSky.parts(gameNow()).hour * 60)
    Object.assign(slider, { type: 'range', min: 0, max: 1440, step: 15 })
    slider.value = now.time < 0 ? real : now.time
    slider.setAttribute('aria-label', 'Giờ của bầu trời')
    const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
    const tell = () => { const m = +slider.value; told.textContent = now.time < 0 && s.cfg.skyTime < 0 ? 'Theo giờ thật · ' + clock(real) : clock(m); slider.setAttribute('aria-valuetext', told.textContent) }
    slider.oninput = () => { s.cfg.skyTime = +slider.value; tell() }
    slider.onchange = () => set({ time: +slider.value })
    tell()
    choice(a, '', [[360, '🌅 6h sáng'], [720, '☀️ 12h trưa'], [1080, '🌇 18h chiều'], [0, '🌙 0h đêm'], [-1, 'Theo giờ thật']], now.time, (time) => set({ time }))
    choice(a, 'Thời tiết', [[1, '🌤 Quang'], [2, '🌧 Mưa'], [4, '🍃 Gió'], [3, '❄️ Tuyết'], [0, 'Tự động']], now.weather, (weather) => set({ weather }))
    // A new season starts with automatic weather, so its effect shows at once.
    choice(a, 'Hiệu ứng mùa', [[1, '🌼 Xuân · mai đào rơi'], [2, '🌺 Hạ · ngày phượng, đêm đom đóm'], [3, '🍁 Thu · lá phong'], [4, '🌨 Đông · tuyết rơi'], [0, 'Theo lịch']], now.season, (season) => set({ season, weather: season ? 0 : now.weather }))
    button(a, '↩ Trả về bình thường', () => send('gmSky', { weather: 0, season: 0, time: -1 }), 'kpMain').disabled = !now.weather && !now.season && now.time < 0
    line(a, 'Nắng chỉ có ban ngày. Mùa hạ: ban ngày hoa phượng rơi, ban đêm đom đóm bay. Khi tự động: mưa 10–15 phút, gió 10–20 phút, còn lại trời quang.')

    const shows = townSeasons.shows
    const running = shows[s.show?.key]
    const e = card(p, 'Sự kiện mùa' + (running ? ' · Đang mở ' + running.name : ''), 'Mở là có ngay cảnh và trò ở giữa sân, quà ngày hội, hiệu ứng của mùa đó. Khách đang ở phố tạm vắng tới khi sự kiện khép lại, bộ sưu tập được giữ nguyên.')
    e.classList.add('whole')
    const r = row(e)
    for (const [key, x] of Object.entries(shows)) {
      const on = s.show?.key === key
      const b = button(r, x.icon + ' ' + x.name, () =>
        askGame('Mở ' + x.name, 'Mở ' + x.name + ' cho cả phố?' + (running ? ' ' + running.name + ' sẽ khép lại.' : '') + ' Mỗi người nhận được ' + s.cfg.festivalGift + ' tem và một món quà ở giữa sân.', () => send('gmShow', { key })), on ? 'kpMain' : '')
      b.classList.add('showPick')
      el(b, 'small', townSeasons.scene(gameNow(), { key, start: 0 }).label.split(' · ')[0])
      b.disabled = on
      b.setAttribute('aria-pressed', on)
    }
    button(e, '↩ Kết thúc, trở về theo lịch', () => send('gmShow', { key: '' }), 'kpMain').disabled = !running
  }
  // Everybody on the square grows together, a resident's own size on top of it.
  function figurePanel(p) {
    const a = card(p, 'Kích cỡ trên sân', 'Bấm là cả phố thấy ngay. Trên sân, thú cưng, xe và vật phẩm rơi lớn theo nhân vật. Riêng cỡ thú cưng áp dụng cả trong nhà.')
    for (const [title, key, sizes] of [
      ['Nhân vật', 'figure', [100, 120, 150, 180, 200, 250, 300]],
      ['NPC', 'npcFigure', [100, 120, 150, 180, 200]],
      ['Thú cưng', 'petFigure', [100, 120, 150, 180, 200, 250, 300]],
      ['Vật phẩm rơi trên sân', 'itemFigure', [100, 120, 150, 180, 200, 250, 300]],
    ]) {
      el(a, 'h4', title)
      const r = row(a)
      const now = s.cfg[key] || 100
      for (const size of sizes) {
        const b = button(r, 'x' + String(size / 100).replace('.', ','), () => send('gmFigure', { size, of: key }), now === size ? 'kpMain' : '')
        b.setAttribute('aria-pressed', now === size)
      }
    }
    const dig = card(p, 'Độ khó trò Đào cát', 'Bàn càng lớn càng phải đọc số trên cờ. Lượt đang chơi giữ bàn cũ.')
    const boards = row(dig)
    yardGames.digBoards.forEach(([name, n], level) => {
      const now = (s.cfg.digLevel ?? 2) === level
      button(boards, name + ' · ' + n + '×' + n, () => send('gmDig', { level }), now ? 'kpMain' : '').setAttribute('aria-pressed', now)
    })
    const names = card(p, 'Tên cảnh vật', 'Cây phượng, Hố cát, Thùng rác và cảnh giữa sân. Khi ẩn, tên vẫn hiện ở mép dưới sân lúc cư dân lại gần.')
    const pick = row(names)
    for (const [label, on] of [['Hiện', 1], ['Ẩn', 0]]) {
      const now = (s.cfg.sceneNames ?? 1) === on
      button(pick, label, () => send('gmSceneNames', { on: !!on }), now ? 'kpMain' : '').setAttribute('aria-pressed', now)
    }
  }
  function gm(p) {
    if (!s.gm && s.me.role) return void button(p, 'Mở trang GM', () => send('gmLogin'), 'kpMain')
    if (!s.gm) {
      const code = input(p, 'Mã chủ phố')
      // Masked by CSS. A password field would bring up the browser's own save-password box.
      code.className = 'secret'
      code.spellcheck = false
      button(p, 'Mở trang GM', () => send('gmLogin', { key: code.value }))
      return
    }
    if (!s.gmOwner) return manageResidents(p, s.me.id)
    const c = s.cfg
    const nav = gmNav(p, gmTab)
    const query = el(nav, 'input')
    query.type = 'search'
    query.placeholder = 'Tìm thông số'
    query.setAttribute('aria-label', 'Tìm thông số')
    query.value = gmTerm
    const panes = {}
    for (const key of Object.keys(gmTabs)) if (key !== 'people') panes[key] = el(p, 'div', undefined, 'gmPane')
    const none = line(p, 'Không có thông số phù hợp.')

    const fields = {},
      table = {}
    const change = (key, value, i) => {
      if (i === undefined) gmDraft[key] = value
      else (gmDraft[key] ||= [...c[key]])[i] = value
      check()
    }
    const watch = (key, field) => {
      if (gmDraft[key] !== undefined) field.value = gmDraft[key]
      field.addEventListener('input', () => change(key, +field.value))
      fields[key] = field
      return field
    }
    const setting = (grid, key) => {
      const [label, , min, max] = R.config[key]
      return watch(key, num(grid, label, c[key], min, max))
    }

    // Town
    townNameForm(panes.town)
    appointForm(panes.town)
    landmarkUI.gm(panes.town, kit())
    npcForm(panes.town)
    if (!solo) button(row(panes.town), 'Tắt chế độ GM', () => send('gmExit'))
    gmLogCard(panes.backup)

    // Events
    skyPanel(panes.event)
    figurePanel(panes.event)
    const event = card(
      panes.event,
      'Mưa vật phẩm',
      s.rain ? 'Còn ' + s.rain.left + ' đợt' : 'Mỗi đợt ' + c.batch + ' món, cách nhau ' + c.gap + ' giây.',
    )
    const pools = {
      relicRain: R.relics,
      mix: ['hat', 'wood', 'bronze', 'thread', 'scissors', 'cake'],
      foodRain: Object.keys(R.snacks),
      boxRain: [...R.boxes, ...Object.keys(R.festBoxes)],
      keyRain: R.keyKinds,
      flowerRain: R.flowerKeys.slice(0, 6),
      outfitRain: [...outfits, ...R.carried],
      tonicRain: R.tonics,
      petRain: R.pets.filter((k) => !R.festive[k]),
      ...Object.fromEntries(Object.keys(R.festiveNames).map((key) => ['pets-' + key, Object.keys(R.festive).filter((k) => R.festive[k][3] === key)])),
    }
    event.classList.add('whole')
    const cloud = el(event, 'div', undefined, 'cfgGrid')
    const rain = goodsSelect(cloud, 'Vật phẩm', [
      ['mix', 'Ngẫu nhiên'],
      ['relicRain', 'Mưa vật phẩm siêu hiếm'],
      ['foodRain', 'Mưa đồ ăn'],
      ['boxRain', 'Mưa hộp'],
      ['keyRain', 'Mưa chìa khoá'],
      ['flowerRain', 'Mưa hoa'],
      ['outfitRain', 'Mưa thời trang'],
      ['tonicRain', 'Mưa nước tăng lực'],
      ['petRain', 'Mưa thú cưng'],
      ...Object.entries(R.festiveNames).map(([key, text]) => ['pets-' + key, 'Mưa thú cưng · ' + text]),
    ])
    const petGrade = select(cloud, 'Phẩm thú cưng', [['random', 'Ngẫu nhiên'], ...R.grades.map((g, i) => [i, g])])
    rain.onchange = () =>
      (petGrade.parentElement.hidden = !(rain.value === 'petRain' || rain.value.startsWith('pets-') || R.pets.includes(rain.value)))
    rain.onchange()
    const waves = num(cloud, 'Số đợt', c.waves, 1, 50)
    const delay = num(cloud, 'Bắt đầu sau (giây)', 0)
    button(
      event,
      'Tạo sự kiện',
      () =>
        send('rain', {
          keys: pools[rain.value] || [rain.value],
          petGrade: petGrade.parentElement.hidden || petGrade.value === 'random' ? undefined : +petGrade.value,
          waves: +waves.value,
          delay: +delay.value,
        }),
      'kpMain',
    ).disabled = !!s.rain
    const radio = card(panes.event, 'Loa phường · Sự kiện tự động', 'Chọn tin chạy trên màn hình. Tắt phát loa vẫn giữ tin trong chat. Lượt phát của cư dân không bị ảnh hưởng.')
    const events = el(radio, 'div', undefined, 'airOptions')
    for (const [key, label] of Object.entries(R.airEvents)) {
      const option = el(events, 'label')
      const field = el(option, 'input')
      field.type = 'checkbox'
      field.name = key
      field.checked = !!(gmDraft[key] ?? c[key])
      field.onchange = () => change(key, Number(field.checked))
      el(option, 'span', label)
    }

    // Homes: one table for stock, rooms and price
    const stockKeys = Object.entries(R.homeStock).map(([kind, [count, rooms]]) => [kind, count, rooms])
    const homeKeys = stockKeys.flatMap((v) => v.slice(1)).filter(Boolean)
    const homes = card(panes.money, 'Nhà đất · Số lượng và giá')
    const stock = el(homes, 'div', undefined, 'kpMatrix')
    stock.style.gridTemplateColumns = 'minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr) minmax(0,.7fr)'
    for (const label of ['Loại', 'Số căn', 'Phòng', 'Giá (tem)', 'Có chủ']) el(stock, 'span', label)
    for (const [kind, count, rooms] of stockKeys) {
      el(stock, 'span', R.homeKinds[kind] || 'Khách sạn')
      for (const k of [count, rooms, kind !== 'hotel' && kind]) {
        if (!k) {
          el(stock, 'span', k === false ? 'Đấu giá' : '—')
          continue
        }
        const field = watch(k, num(stock, '', c[k], R.config[k][2], R.config[k][3]))
        field.setAttribute('aria-label', R.config[k][0])
      }
      el(stock, 'span', s.lots.filter((l) => l.kind === kind && l.owner).length)
    }
    const hotels = card(panes.money, 'Đấu giá khách sạn', 'Thắng phiên được kinh doanh 7 ngày. Phiên không ai trả giá tự mở lại sau 1 giờ.')
    for (const l of s.lots.filter((v) => v.kind === 'hotel')) {
      const r = row(hotels), deal = l.listing && s.listings.find((e) => e.id === l.listing)
      el(r, 'span', l.name + ' · ' + (deal ? 'đang đấu giá ' + exactTem(deal.price) + ', chốt ' + until(deal.end) : l.owner ? name(l.owner) + ' kinh doanh đến ' + fmt(l.end) : 'phiên tới ' + (l.retry ? fmt(l.retry) : 'sắp mở')))
      if (!deal && !l.owner) button(r, 'Mở phiên ngay', () => send('gmHotel', { id: l.id }), 'kpMain')
    }
    const homeMore = el(homes, 'div', undefined, 'cfgGrid')
    for (const k of ['homeRate', 'social']) setting(homeMore, k)
    line(homes, 'Có thể giảm số lượng đến số căn đang được sử dụng. Nhà trống bị giảm sẽ được cất đi và mở lại khi tăng số lượng. Bốn nhà riêng đầu và khách sạn đầu nằm trên bản đồ nên luôn được giữ.')

    // Plain settings
    const group = (pane, title, keys, info) => {
      const a = card(panes[pane], title, info)
      const grid = el(a, 'div', undefined, 'cfgGrid')
      for (const k of keys) setting(grid, k)
      return a
    }
    const cards = {}
    for (const [pane, list] of Object.entries(gmGroups))
      for (const [title, keys, info] of list) cards[keys[0]] = group(pane, title, keys, info)
    const rest = Object.keys(R.config).filter((k) => !fields[k] && !R.airEvents[k] && !['weatherMode', 'seasonMode', 'skyTime', 'figure', 'npcFigure', 'petFigure', 'itemFigure', 'sceneNames', 'digLevel'].includes(k))
    if (rest.length) group('play', 'Khác', rest)

    line(
      cards.cardLimit,
      'Tấn công hoặc ném đồ nghịch được 1 thẻ vàng. Thời gian và tiền phạt nhân với số lần vào trại trong ngày, tới mức cao nhất thì không tăng nữa. Đặt 0 phút để dùng chính sách TKP (hiện tại ' +
        s.policy.rehabMinutes +
        ' phút). Án đang thi hành giữ nguyên.',
    )
    const time = cards.dayMinutes
    const speeds = row(time)
    for (const [label, n] of [['1 phút = 1 ngày', 1], ['10 phút', 10], ['1 giờ', 60], ['Như thật', 1440]])
      button(speeds, label, () => {
        fields.dayMinutes.value = n
        change('dayMinutes', n)
      })
    line(time, 'Trong phố đang là ' + townSky.label(skyNow()) + '.')
    const clockHelp = el(time, 'details')
    el(clockHelp, 'summary', 'Tốc độ này ảnh hưởng những gì?')
    line(clockHelp, 'Lịch, tiền thuê, vé số, bầu cử, tập luyện và mùa chạy theo tốc độ này. Thời lượng nhảy dây, trò chơi, công ích, đấu giá, tiệc và trại cải tạo vẫn tính bằng phút thật.')
    line(clockHelp, 'Ngày đã trôi không lùi lại được. Về “Như thật” thì phố đi tiếp từ ngày hiện tại. Khi chạy nhanh, lịch dừng lúc tắt máy chủ.')
    line(cards.relicGold, 'Các món đều thuộc phẩm Thần thoại. Nếu không tìm lại đồ cũ khi đào cát, hệ thống xét cơ hội siêu hiếm trước bảng thưởng thường. Hộp bạch kim gấp 3, hộp kim cương gấp 8 cơ hội của hộp vàng. Mọi hộp chốt quà khi được tạo.')
    const showcase = el(cards.relicGold, 'div', undefined, 'itemGrid')
    for (const k of R.relics) layTile(itemTile(el(showcase, 'article'), { k, grade: 5 }))

    // Rates
    let luck, info
    const rates = el(panes.goods, 'div', undefined, 'deskTools')
    for (const [title, keys, labels, rows] of [
      ['Tỉ lệ vật phẩm ở sân', ['dig', 'search'], ['Đào %', 'Bới %'], R.loot],
      ['Mở hộp', ['fee', 'rare', 'high', 'cursed'], ['Phí', 'Hiếm %', 'Cao %', 'Nguyền %'], R.boxes],
    ]) {
      const a = card(rates, title)
      const grid = el(a, 'div', undefined, 'kpMatrix')
      grid.style.gridTemplateColumns = '1.5fr repeat(' + keys.length + ',minmax(0,1fr))'
      for (const label of ['Vật phẩm', ...labels]) el(grid, 'span', label)
      for (const k of keys) table[k] = []
      rows.forEach((key, i) => {
        el(grid, 'span', R.goods[key][0])
        keys.forEach((k, n) => {
          const field = num(grid, '', (gmDraft[k] || c[k])[i])
          field.setAttribute('aria-label', R.goods[key][0] + ' · ' + labels[n])
          field.addEventListener('input', () => change(k, +field.value, i))
          table[k].push(field)
        })
      })
      if (keys[0] !== 'dig') continue
      luck = num(a, 'Kiểm tra với May mắn', 0, 0, 100)
      info = line(a, '')
      luck.oninput = () => check()
    }

    // Backup
    const back = card(panes.backup, 'Cấu hình đã lưu', s.audit.length ? 'Mỗi lần lưu, bản trước đó được giữ lại ở đây.' : 'Chưa có bản nào. Mỗi lần lưu cấu hình, bản trước đó sẽ được giữ lại ở đây.')
    for (const x of s.audit) {
      const entry = el(back, 'div', undefined, 'gmBackup')
      el(entry, 'span', 'Trước ' + fmt(x.at) + ' · ' + x.by)
      button(entry, 'Khôi phục', () =>
        askGame('Khôi phục', 'Dùng cấu hình trước ' + fmt(x.at) + '?', () => {
          gmDraft = {}
          return send('restore', { id: x.id })
        }),
      )
    }
    const reset = card(panes.backup, 'Khôi phục mặc định', 'Đặt lại mọi thông số về ban đầu. Số lượng nhà đất được giữ nguyên.')
    button(reset, 'Khôi phục mặc định', () =>
      askGame('Khôi phục mặc định', 'Đặt lại các thông số của khu phố? Các nhà đã thêm vẫn được giữ.', () => {
        gmDraft = {}
        return send('config', { cfg: { ...R.defaults, ...Object.fromEntries(homeKeys.map((k) => [k, c[k]])) } })
      }),
      'kpDanger',
    )

    // Save bar: stays in view while anything is unsaved
    const bar = el(p, 'div', undefined, 'gmSave')
    const count = el(bar, 'strong')
    button(bar, 'Lưu cấu hình', () => send('config', { cfg: { ...c, ...gmDraft } }), 'kpMain')
    button(bar, 'Bỏ thay đổi', () => {
      gmDraft = {}
      show('gm')
    })
    function check() {
      for (const k of Object.keys(gmDraft)) if (JSON.stringify(gmDraft[k]) === JSON.stringify(c[k])) delete gmDraft[k]
      const changed = Object.keys(gmDraft).length
      bar.hidden = !changed
      count.textContent = changed + ' thông số chưa lưu'
      for (const [k, field] of Object.entries(fields)) field.parentElement.classList.toggle('changed', k in gmDraft)
      const now = { ...c, ...gmDraft }
      const boost = (Math.floor(+luck.value / 10) * now.mmRate) / 100
      info.textContent = ['dig', 'search']
        .map((k) => {
          const sum = now[k].reduce((x, y) => x + y, 0),
            boxes = now[k].slice(7).reduce((x, y) => x + y, 0) * (1 + boost)
          return (k === 'dig' ? 'Đào' : 'Bới') + ' · Tổng ' + sum.toFixed(2) + '% · Hộp ' + boxes.toFixed(2) + '%'
        })
        .join(' / ')
    }
    // A search looks through every tab at once.
    function find() {
      const term = plain(gmTerm.trim())
      let seen = 0
      for (const [key, pane] of Object.entries(panes)) {
        pane.hidden = !term && key !== gmTab
        for (const a of pane.querySelectorAll('.kpCard:not(.itemTile)')) {
          // One action needs all its fields. Settings are shown one by one.
          const together = a.matches('.whole')
          let whole = !term || plain(a.querySelector('h3').textContent).includes(term)
          whole ||= together && [...a.querySelectorAll('.kpField')].some((v) => plain(v.firstChild.data || '').includes(term))
          let hits = 0
          for (const field of a.querySelectorAll('.cfgGrid > .kpField, .airOptions > label, .npcNames > .kpField')) {
            const hit = whole || plain(field.firstChild.nodeType === 3 ? field.firstChild.data : field.textContent).includes(term)
            field.classList.toggle('filtered', !hit)
            if (hit) hits++
          }
          for (const cell of a.querySelectorAll('.kpMatrix > span'))
            if (term && plain(cell.textContent).includes(term)) hits++
          a.hidden = !whole && !hits
          if (!a.hidden) seen++
        }
      }
      for (const b of nav.querySelectorAll('button')) b.classList.toggle('kpMain', !term && b.textContent === gmTabs[gmTab])
      none.hidden = seen > 0
    }
    query.oninput = () => {
      gmTerm = query.value
      find()
    }
    check()
    find()
  }
  function actors() {
    const list = area === 9 ? s.online.map((v) => ({ ...v, away: v.area >= 0 && v.area !== 9, area: 9, x: v.sx, y: v.sy, size: (v.size || 1) * figureScale() })) : s.online.map((v) => ({ ...v, size: (v.size || 1) * figureScale() }))
    const now = performance.now()
    if (s.now !== heardAt) {
      // A little longer than the wait for the next report, so nobody stops in between.
      heardGap = Math.max(200, Math.min(900, s.now - heardAt)) + 60
      heardAt = s.now
    }
    let moving = false
    for (const v of list) {
      if (v.id === s.me.id) continue
      const g = glide(glides.get(v.id), v, now, heardGap)
      glides.set(v.id, g)
      if (!g.moving) {
        v.facing = restFacing(v, g.left)
        continue
      }
      Object.assign(v, { x: g.x, y: g.y, facing: g.facing, stride: Math.round(Math.sin(now / 65) * 2) })
      moving ||= v.area === area
    }
    // A full square keeps its slower picture.
    if (moving && list.length <= 40) requestGlideFrame()
    return list
  }
  // Every picture redraws the whole square, so about twenty a second is enough for others and pets walking.
  let glideTimer = null
  function requestGlideFrame() {
    if (glideTimer || walking || district || document.hidden) return
    glideTimer = setTimeout(() => {
      glideTimer = null
      requestPetFrame()
    }, 40)
  }
  const glides = new Map()
  let heardAt = 0, heardGap = 800
  // How large something lying on the square is drawn. A pet is as large as when it walks along.
  const dropSize = (k) => (R.pets.includes(k) ? 32 * petScale() : (24 * figureScale() * (s.cfg.itemFigure || 100)) / 100)
  let petFramePending = false
  function requestPetFrame() {
    if (walking || petFramePending || district || s.me.rehab) return
    petFramePending = true
    requestAnimationFrame(() => {
      petFramePending = false
      if (s?.live && !district && !walking && !s.me.rehab) renderMap()
    })
  }
  const followers = new Map()
  // The GM's size for pets, on the square on top of the size of residents.
  const petScale = () => ((s.cfg.petFigure || 100) / 100) * (area === 9 ? figureScale() : 1)
  function touchPet(x, y) {
    const f = followers.get(s.me.id)
    if (!s.me.pet || !f || f.area !== area || walking || s.forced || s.me.hidden) return false
    const k = petScale()
    if (Math.abs(x - f.x) > 16 * k || y < f.y - 30 * k || y > f.y + 13) return false
    if (area === 9) squareLife.tray('petCare', titles.petCare)
    show('petCare')
    return true
  }
  function drawCompanion(v, k) {
    if (!petSheet?.naturalWidth) return
    const now = performance.now(),
      width = world().width
    const f = followPet(followers.get(v.id), v, now, area, k, world(), petScale(), area === 9)
    followers.set(v.id, f)
    if (f.active) requestGlideFrame()
    const weak = v.pet?.hp <= s.cfg.petWeak
    const frame = now - f.last < 140 ? [0, 1, 2, 1][Math.floor(f.step / 10) % 4] : 1
    const x = Math.round(f.x),
      y = Math.round(f.y),
      big = petScale()
    c.save()
    c.imageSmoothingEnabled = false
    // The same soft shadow as under residents.
    oval(x, y, Math.round(10 * big), Math.max(2, Math.round(3 * big)), '#81432255')
    if (weak) c.globalAlpha = 0.72
    // Four-legged ones lie along the paving when they walk across it, those that stand upright only look aside.
    const col = R.pets.indexOf(k) * 96 + frame * 32, side = f.face > 3 && !R.uprightPets.includes(k), squash = weak ? 25 / 32 : 1
    if (side) {
      const right = f.face % 2, sheet = turned.lay(petSheet, col, right ? 64 : 32, 32, 32, 0.22 * (right ? 1 : -1) * (f.face > 5 ? -1 : 1))
      const h = (32 + 2 * turned.PAD) * big * squash
      c.drawImage(sheet, x - 16 * big, y + 2 * big - h + turned.PAD * big * squash, 32 * big, h)
    } else c.drawImage(petSheet, col, turned.flat[f.face] * 32, 32, 32, x - 16 * big, y - (weak ? 23 : 30) * big, 32 * big, 32 * big * squash)
    c.globalAlpha = 1
    const tired = weak && paintStatus(c, 'tired', x + (x > width - 28 ? -1 : 1) * (12 * big + 6), y - 12 * big, 19, v.id)
    const label = (weak && !tired ? '💤 ' : '') + (v.pet?.name || '')
    if (label && (s.online.length < 40 || v.id === s.me.id || weak)) {
      const left = clamp(x, 40, width - 40)
      floatText(c, label, left, y - (weak ? 23 : 30) * big - 1, { size: 10, color: weak ? '#ffb7a1' : '#d9ffe0', max: 68 })
    }
    c.restore()
  }
  function gear(v) {
    const actor = v.id === s.me.id ? s.online.find((x) => x.id === v.id) : v
    if (v.strikes) {
      const red = v.strikes >= s.cfg.cardLimit,
        count = red ? 1 : Math.min(6, v.strikes)
      const y = v.y - 76 - Math.round(40 * ((v.size || 1) - 1)) - rideLift(v) - (v.title ? 24 : 0)
      c.save()
      for (let i = 0; i < count; i++) {
        const x = v.x - (count * 11) / 2 + i * 11
        c.fillStyle = '#44291e'
        c.fillRect(x, y, 11, 16)
        c.fillStyle = red ? '#ff3831' : '#ffde19'
        c.fillRect(x + 1, y + 1, 9, 13)
        c.fillStyle = '#fff7ae'
        c.fillRect(x + 2, y + 2, 6, 2)
      }
      c.restore()
    }
    const badge = actor?.activity || (v.away && area === 9 ? '📍' : '')
    if (badge && !paintStatus(c, activityKeys[badge], v.x - 17 * (v.size || 1), v.y - 21 * (v.size || 1) - rideLift(v), 20, v.id)) {
      c.save()
      c.font = '13px sans-serif'
      c.fillText(badge, v.x - 17 * (v.size || 1), v.y - 16 * (v.size || 1))
      c.restore()
    }
    const keys = v.gear || s.me.items.filter((o) => o.worn).map((o) => o.k)
    const companion = keys.find((k) => R.pets.includes(k))
    if (companion) drawCompanion(v, companion)
    else followers.delete(v.id)
    if (v.title) drawTitle(v)
  }
  function drawTitle(v) {
    const rank = v.titleRank || v.awards[v.title] || 0
    const label = titleText(v.title, v.awards, rank)
    const color = rankColors[rank]
    const compact = area === 9 && s.online.length > 40
    const top = v.y - 71 - Math.round(40 * ((v.size || 1) - 1)) - rideLift(v)
    const width = world().width
    const x = v.x + (rank ? 9 : 0)
    const half = Math.ceil(
      floatText(c, label, x, top + 10, { size: 10, color, look: v.look?.title, max: compact ? 56 : 112, seed: v.id, edgeTo: width }),
    )
    const mid = Math.round(clamp(x, half + 3, width - half - 3))
    paintRank(c, v.title, rank, mid, top, half, { stars: !compact, still: motionPreference?.matches, seed: v.id })
  }
  function draw() {
    homeDecor.pieces(c, s.outdoors, true)
    if (s.party) birthdayParty.paint(c, s.party, name(s.party.host), Date.now() + offset, motionPreference?.matches)
    c.save()
    c.textAlign = 'center'
    for (const { o, x, y, at } of s.drops) {
      const size = dropSize(o.k), big = size / 24
      c.font = 19 * big + 'px sans-serif'
      const fall = Math.max(0, 1 - (Date.now() + offset - at) / 500)
      c.shadowBlur = 12
      c.shadowColor = R.colors[o.grade]
      c.fillStyle = R.colors[o.grade]
      c.beginPath()
      c.ellipse(x, y + 6, 13 * big, 4 * big, 0, 0, Math.PI * 2)
      c.fill()
      if (!paintDrop(c, o.k, x - size * 0.6, y + 11 - size * 1.2 - fall * 70, size * 1.2))
        if (items.includes(o.k) || R.tonics.includes(o.k))
          paintItem(c, o.k, x - size / 2, y + 9 - size - fall * 70, size, o.grade, o.title)
        else c.fillText(R.goods[o.k][1], x, y + 4 - fall * 70)
      if (fall > 0 && !walking)
        requestAnimationFrame(() => {
          if (area === 9 && renderMap.pending) {
            renderMap.pending = false
            renderMap()
          }
        })
      if (fall > 0) renderMap.pending = true
    }
    c.restore()
  }
  async function pickup(t) {
    const result = await api('pickup', { id: t.key })
    if (!result) return
    $('status').textContent = result.feedback
    if (area !== 9 || district || motionPreference?.matches) return
    const flash = el($('worldPane'), 'span', '', 'kpCatch')
    flash.setAttribute('aria-hidden', 'true')
    flash.style.left = (100 * t.x) / plaza.width + '%'
    flash.style.top = (100 * t.y) / plaza.height + '%'
    setTimeout(() => flash.remove(), 500)
  }
  function visit(i) {
    if (squareLife.enterPlace(i)) return true
    const key = {
      0: 'estate',
      1: 'estate',
      2: 'estate',
      3: 'estate',
      4: 'estate',
      5: 'shop',
      6: 'fashion',
      7: 'estate',
      8: 'estate',
      10: 'market',
      15: 'office',
      16: 'police',
      17: 'news',
      18: 'record',
      21: 'home',
      22: 'home',
      23: 'homes',
      24: 'auction',
      25: 'lottery',
      26: 'mail',
      27: 'beach',
      28: 'festival',
      29: 'garden',
      30: 'estate',
    }[i]
    if (!key) return false
    show(key, lotIds[i])
    return true
  }
  let lastToast = 0
  let campTimer,
    paying = false
  const campTime = (ms) => {
    const seconds = Math.ceil(Math.max(0, ms) / 1000)
    if (seconds >= 86400) return townWarden.duration(Math.floor(seconds / 60))
    if (seconds >= 3600)
      return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
    return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
  }
  const exactTem = (n) => n.toLocaleString('vi-VN') + ' tem'
  function quoteFine() {
    const shift = s.me.rehab
    if (!shift) return
    const now = Date.now() + offset
    const slider = $('campSlider')
    const due = R.releaseCost(shift, now)
    const full = +slider.value === +slider.max && +slider.value > 0
    slider.max = due
    if (full) slider.value = due
    const amount = Math.min(+slider.value, due)
    const remaining = Math.max(0, R.releaseTime(shift, amount) - now)
    const shortage = amount - s.me.coins
    slider.disabled = paying || !due
    slider.setAttribute('aria-valuetext', exactTem(amount))
    $('campBalance').textContent = 'Ví · ' + exactTem(s.me.coins)
    $('campTerms').textContent =
      'Án ban đầu · ' +
      shift.duration / 60000 +
      ' phút · ' +
      exactTem(shift.fine) +
      (shift.paid ? ' · Đã đóng ' + exactTem(shift.paid) : '')
    $('campDue').textContent = 'Ra ngay · ' + exactTem(due)
    $('campQuote').textContent = !amount
      ? 'Kéo để chọn số tem nộp vào ngân sách khu phố.'
      : 'Nộp ' + exactTem(amount) + ' · ' + (remaining
          ? 'Giảm ' + campTime(shift.end - now - remaining) + ' · Còn ' + campTime(remaining)
          : 'Ra trại ngay và xoá thẻ') + (shortage > 0 ? ' · Thiếu ' + exactTem(shortage) : '')
    const pay = $('campPay')
    pay.disabled = paying || amount <= 0 || shortage > 0 || s.forced
    pay.textContent = paying ? 'Đang nộp…' : 'Đóng phạt'
  }
  async function payFine() {
    const shift = s.me.rehab
    if (paying || !shift || $('campPay').disabled) return
    const amount = +$('campSlider').value
    paying = true
    $('campReceipt').textContent = ''
    quoteFine()
    try {
      const result = await api('payRehab', { amount, start: shift.start, paid: shift.paid })
      if (!result) return
      if (result.me.rehab) {
        $('campSlider').value = 0
        $('campReceipt').textContent = result.feedback
      } else $('status').textContent = result.feedback + ' Đã xoá thẻ, bạn được ra trại!'
    } finally {
      paying = false
      quoteFine()
    }
  }
  function garden() {
    const u = s.me,
      shift = u.rehab
    if (!shift) return
    const now = Date.now() + offset
    $('campClock').textContent = campTime(shift.end - now)
    $('campProgress').value = 1 - Math.max(0, shift.end - now) / shift.duration
    quoteFine()
    const g = $('campScene').getContext('2d')
    g.imageSmoothingEnabled = false
    g.setTransform(2, 0, 0, 2, 0, 0)
    const [yard, plants, can] = gardenArt()
    if (yard?.naturalWidth) g.drawImage(yard, 0, 0, 320, 128)
    const still = motionPreference?.matches
    const done = Math.min(1, (now - shift.start) / shift.duration + shift.paid / (shift.fine || Infinity))
    // One plant after the other grows from a sprout to full bloom over the whole sentence.
    const grown = done * beds.length * 4
    const stage = (i) => Math.max(0, Math.min(4, Math.floor(grown / beds.length + ((beds.length - i) % beds.length) / beds.length)))
    $('campPlants').textContent = 'Cây đã nở ' + beds.filter((_, i) => stage(i) === 4).length + '/' + beds.length
    // Walk to a plant, water it, go on to the next.
    const STEP = 3400, WALK = 1300
    const clock = still ? WALK : now - shift.start
    const turn = Math.floor(clock / STEP), part = clock % STEP
    const at = (n) => beds[((n % beds.length) + beds.length) % beds.length]
    const [bx, by] = at(turn), [ax] = at(turn - 1)
    const goal = bx - 24, from = turn ? ax - 24 : goal, p = Math.min(1, part / WALK)
    const x = Math.round(from + (goal - from) * p), walking = p < 1 && from !== goal
    const plant = (row) => beds.forEach(([px, py], i) => {
      if (py !== row || !plants?.naturalWidth) return
      const sway = !still && i === turn % beds.length && part > WALK ? Math.round(Math.sin(now / 130)) : 0
      g.drawImage(plants, stage(i) * 24, (i % 3) * 32, 24, 32, px - 12 + sway, py - 30, 24, 32)
    })
    plant(78)
    const feet = 99, facing = walking ? (goal < from ? 1 : 2) : 2
    g.fillStyle = '#3b2a4444'
    g.fillRect(x - 9, feet - 2, 18, 3)
    figure(g, { ...u, facing, stride: walking ? (Math.floor(now / 140) % 2 ? 1 : -1) : 0 }, x, feet, 32)
    if (can?.naturalWidth) {
      const pour = !walking
      const cx = x + (facing === 1 ? -7 : 7), cy = feet - 10
      g.save()
      g.translate(cx, cy)
      if (facing === 1) g.scale(-1, 1)
      g.drawImage(can, pour ? 24 : 0, 0, 24, 24, -6, -8, 16, 16)
      g.restore()
      if (pour && !still)
        for (let i = 0; i < 9; i++) {
          const fall = (now / 9 + i * 13) % 26
          g.fillStyle = i % 2 ? '#bdeeff' : '#58aedb'
          // Up in a small arc to the back row, or down to the front row.
          const q = fall / 26
          g.fillRect(cx + 9 + (i % 3) + Math.round(q * 9), Math.round(cy + (by - 5 - cy) * q - Math.sin(Math.PI * q) * (by > 90 ? 3 : 12)), 1, 3)
        }
    }
    plant(112)
  }
  // Two rows of beds: x of the plant, y of its foot.
  const beds = [0, 1, 2, 3, 4, 5].flatMap((i) => [[44 + i * 40, 78], [58 + i * 40, 112]])
  let gardenSheets
  const gardenArt = () => (gardenSheets ||= ['garden', 'garden-plants', 'watering-can'].map((k) => scenery('assets/retro/' + k + '.png')))
  function campLabels() {
    const shift = s.me.rehab
    $('campFine').hidden = !!shift.gm
    $('campFoot').textContent = shift.gm ? 'Án do GM quyết định nên không nộp phạt được. Hết giờ sẽ tự về khu phố.' : 'Hết giờ sẽ tự xoá thẻ và trở về khu phố. Sang ngày mới, mức phạt tính lại từ lần 1.'
    const top = s.cfg.campRaises, today = Math.min(top, Math.max(1, R.raisesToday(s.me, s.date)))
    const steps = $('campSteps')
    steps.hidden = !!shift.gm
    steps.replaceChildren()
    for (let n = 1; n <= top; n++) {
      const { minutes, fine } = R.sentence(s.cfg, s.policy, n)
      el(steps, 'span', 'Lần ' + n + (n === top ? '+' : '') + ' · ' + minutes + ' phút · ' + exactTem(fine), n === today ? 'now' : '')
    }
    steps.setAttribute('aria-label', 'Mức phạt trong ngày, đang ở lần ' + today)
    $('campRank').textContent = shift.gm
      ? 'GM đưa vào trại ' + townWarden.duration(shift.duration / 60000) + ' · Lý do: ' + shift.reason
      : 'Tổng cộng ' + s.me.convictions + ' lần vào trại · 🏅 ' + titleText(recordTitle, s.me.awards) + ' · ' + rankName(recordTitle, s.me.awards[recordTitle])
  }
  // Tells a locked-out player why, and looks again now and then so they get back in on their own.
  function locked(ban) {
    if (join.open) join.close()
    noteBox('Nhân vật đang bị khoá', [
      ban.name + ' bị GM khoá ' + townWarden.until(ban.end) + '.',
      ban.reason && 'Lý do: ' + ban.reason,
    ], 'Thử vào lại', () => location.reload())
    setTimeout(() => location.reload(), 60000)
  }
  function noteBox(title, lines, action, accept) {
    const box = $('gmNote')
    $('gmNoteTitle').textContent = title
    $('gmNoteText').replaceChildren()
    for (const text of lines) if (text) line($('gmNoteText'), text)
    $('gmNoteOk').textContent = action
    $('gmNoteOk').onclick = accept
    box.oncancel = (e) => e.preventDefault()
    if (!box.open) box.showModal()
  }
  // Messages from the GM stay until read, including ones sent while the player was away.
  let readUpTo = 0
  function syncNotices() {
    const fresh = (s.me.notices || []).filter((x) => x.id > readUpTo)
    if (!fresh.length || $('gmNote').open || confirmation.open || join.open) return
    held.clear()
    noteBox('Tin từ GM', fresh.map((x) => x.text), 'Đã hiểu', () => {
      readUpTo = fresh.at(-1).id
      $('gmNote').close()
      api('gmRead', { id: readUpTo })
    })
  }
  function syncMute() {
    const quiet = townWarden.active(s.me.mute, Date.now() + offset)
    if ($('msg').disabled === quiet) return
    $('msg').disabled = $('send').disabled = quiet
    syncMute.usual ||= $('msg').placeholder
    $('msg').placeholder = quiet ? 'Bị cấm chat ' + townWarden.until(s.me.mute.end) : syncMute.usual
  }
  function syncCamp() {
    const active = !!s.me.rehab
    // Every update, because a GM may replace a sentence that is already running.
    if (active) campLabels()
    if (active === !$('rehab').hidden) return
    $('rehab').hidden = !active
    $('playfield').inert = active
    document.querySelector('header').inert = active
    if (!active) {
      clearInterval(campTimer)
      $('status').textContent = 'Hoàn thành cải tạo. Đã xoá thẻ!'
      return
    }
    squareLife.reset()
    if (box.open) box.close()
    held.clear()
    walking = false
    destination = null
    $('campReceipt').textContent = ''
    $('campSlider').value = 0
    $('campSlider').oninput = quoteFine
    $('campPay').onclick = payFine
    garden()
    campTimer = setInterval(garden, 100)
  }
  function exerciseLabel(button) {
    const session = s.me.workout
    const seconds = session ? Math.max(0, Math.ceil((session.end - Date.now() - offset) / 1000)) : s.cfg.exerciseSeconds
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    const morning = townSky.parts(gameNow()).hour < 12
    button.disabled = !!session || s.exercised || !morning
    button.textContent = session ? 'Đang nhảy dây · ' + time
      : s.exercised ? 'Đã tập hôm nay ✓'
      : morning ? 'Tập thể dục · ' + time : 'Tập thể dục · Trước 12 giờ'
  }
  function update(a) {
    if (a === 'poll' && ['zoo','boarding'].includes(page) && panelOpen() && mode === 'live' && s.zoo) {
      const marker = content.querySelector('[data-zoo]')
      if (marker && marker.dataset.zoo !== s.zoo.map(e=>e.id).join(',') && !content.querySelector('input:focus')) show(page,arg)
    }
    if (['home', 'jobs'].includes(page) && panelOpen()) {
      const exercise = content.querySelector('[data-exercise]')
      if (exercise) exerciseLabel(exercise)
    }
    if (confirmation.open && (s.forced || s.me.rehab || s.level !== update.level)) cancelConfirmation()
    if (followers.size && a === 'poll') {
      const ids = new Set(s.online.map((v) => v.id))
      for (const id of followers.keys()) if (!ids.has(id)) followers.delete(id)
    }
    syncCamp()
    syncMute()
    syncNotices()
    syncFriends()
    syncPlay()
    if (a === 'move' && s.feedback) $('status').textContent = s.feedback
    if (page === 'bag' && mode === 'live' && panelOpen() && !s.forced && a === 'poll') {
      const balance = content.querySelector('.characterName b span')
      if (balance) showStampAmount(balance, s.me.coins)
      if (
        !content.querySelector('input:focus,select:focus,textarea:focus,.readyToWear') &&
        characterSheet.state !== characterState()
      )
        show(page, arg)
    }
    if (page === 'townStats' && mode === 'live' && panelOpen() && !s.forced) {
      const board = content.querySelector('.townStats')
      if (board && board.dataset.snapshot !== statsKey()) {
        const top = content.scrollTop
        const fragment = document.createDocumentFragment()
        renderStats(fragment)
        board.replaceWith(fragment)
        content.scrollTop = top
      }
    }
    if (s.me.rehab && !s.forced) {
      if (box.open) box.close()
      return
    }
    if (
      (a === 'poll' || a === 'move') &&
      mode === 'live' &&
      panelOpen() &&
      ((['depot', 'secondhand'].includes(page) && depotPage.state !== depotState()) ||
        (['garage', 'repair'].includes(page) && garagePage.state !== garageState()))
    ) {
      show(page, arg)
    }
    if (
      a === 'poll' &&
      mode === 'live' &&
      panelOpen() &&
      ['homes', 'auction', 'market', 'board', 'news', 'chief', 'people', 'family'].includes(page) &&
      !content.contains(document.activeElement)
    ) {
      const data = JSON.stringify([
        s.listings,
        s.election,
        s.me.items.length,
        s.me.offer,
        s.me.engaged,
        s.weddings.length,
        s.posts.length,
      ])
      if (update.data && update.data !== data) show(page, arg)
      update.data = data
    }
    if (
      (a === 'poll' || a === 'move') &&
      mode === 'live' &&
      ['person', 'friends', 'inbox', 'quests', 'desk'].includes(page) &&
      panelOpen() &&
      (page === 'desk' ? deskPage.state !== deskState() : page === 'quests' ? questsPage.state !== questState() : page === 'inbox' ? inboxPage.state !== inboxState() : page === 'friends' ? friendsPage.state !== friendState() : personPage.state !== personState(arg)) &&
      !content.contains(document.activeElement)
    )
      show(page, arg)
    if (
      (a === 'poll' || a === 'move') &&
      mode === 'live' &&
      (page === 'party' ? partyPage.state !== partyState() : page === 'meeting' && meetingPage.state !== meetingState()) &&
      panelOpen() &&
      !content.querySelector('input:focus')
    )
      show(page, arg)
    if (s.chat.length) {
      const last = s.chat.at(-1)
      if (last.name === R.npcName(s.npc, 'police') && lastToast !== last.msg) {
        lastToast = last.msg
        $('status').textContent = last.msg
      }
    }
    $('howTo').hidden = false
    $('howTo').onclick = () => (page === 'guide' && squareLife.isOpen() && mode === 'live' ? squareLife.clear() : show('guide'))
    $('desk').hidden = false
    $('desk').onclick = () => {
      if (page === 'desk' && squareLife.isOpen() && mode === 'live') squareLife.clear()
      else show('desk')
    }
    for (const key of ['friends', 'inbox', 'quests']) {
      $(key).hidden = false
      $(key).onclick = () => {
        if (page === key && squareLife.isOpen() && mode === 'live') squareLife.clear()
        else show(key)
      }
    }
    const news = unreadNews()
    $('inboxCount').hidden = !news
    $('inboxCount').textContent = news > 99 ? '99+' : news
    $('inbox').setAttribute('aria-label', 'Hộp thư' + (news ? ', ' + news + ' tin mới' : ''))
    $('bag').onclick = () => {
      if (page === 'bag' && squareLife.isOpen() && mode === 'live') squareLife.clear()
      else show('bag')
    }
    syncHud()
    $('townName').textContent = R.townTitle(s.town)
    document.title = R.townTitle(s.town) + ' · Hapitown'
    $('desk').querySelector('span').textContent = s.me.offer ? 'Sổ phố 💌' : s.me.engaged ? 'Sổ phố 💍' : 'Sổ phố'
    box.oncancel = (e) => {
      if (s.forced) e.preventDefault()
    }
    if (s.level === 'shelter' && update.level && update.level !== 'shelter' && !s.forced) {
      update.level = s.level
      if (!district) leaveArea()
      show('home')
    }
    update.level = s.level
    if (s.forced && (!box.open || mode !== 'live' || page !== 'board')) show('board')
    else if (a === 'join' && s.level === 'shelter' && !s.forced) show('home')
  }
  // The face picker over the message box.
  {
    const form = $('chat'), open = document.createElement('button'), sheet = document.createElement('div')
    open.type = 'button'
    open.id = 'faceOpen'
    open.title = 'Biểu cảm'
    open.setAttribute('aria-label', 'Chọn biểu cảm')
    open.setAttribute('aria-expanded', 'false')
    sheet.id = 'faceSheet'
    sheet.hidden = true
    const toggle = (on) => {
      sheet.hidden = !on
      open.setAttribute('aria-expanded', String(on))
    }
    if (form?.insertBefore && open.append) {
      open.append(faceIcon(R.emoji[0]))
      for (const ch of R.emoji) {
        const b = document.createElement('button')
        b.type = 'button'
        b.title = ch
        b.append(faceIcon(ch))
        b.onclick = () => {
          const at = msg.selectionStart ?? msg.value.length, next = msg.value.slice(0, at) + ch + msg.value.slice(msg.selectionEnd ?? at)
          if (next.length > 180) return
          msg.value = next
          msg.focus()
          msg.setSelectionRange?.(at + ch.length, at + ch.length)
        }
        sheet.append(b)
      }
      open.onclick = () => toggle(sheet.hidden)
      form.insertBefore(open, $('send'))
      form.append(sheet)
      form.addEventListener('submit', () => toggle(false))
      addEventListener('pointerdown', (e) => !sheet.hidden && !sheet.contains(e.target) && !open.contains(e.target) && toggle(false))
      sheet.addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false))
    }
  }
  return { hasFace, chatLine, chatText, identity, show, play, locked, actors, visit, update, draw, dropSize, pickup, gear, touchPet }
})()
if (!offline || (solo && localStorage.kp2kToken)) {
  api('poll').then((v) => {
    if (v?.live) {
      join.close()
      if (v.level === 'shelter') townUI.show('home')
    }
  })
}
