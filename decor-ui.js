// Pictures of furniture on the grid, and the editor for homes and the square. Rules live in decor.js.
const homeDecor = (() => {
  const D = townDecor, CELL = D.CELL
  const art = Object.fromEntries(['a', 'b', 'c', 'out', 'rugs', 'wall-items', 'walls', 'floors', 'cabinets'].map((k) => [k, scenery('assets/retro/decor-' + k + '.png')]))
  // Where a piece stands on its sheet: [sheet, column, row, cell width, cell height, foot of the drawing].
  function cellOf(k, turn = 0) {
    const kind = D.kinds[k]
    if (!kind) return null
    if (kind.layer === 'wall') return ['wall-items', kind.at % 8, Math.floor(kind.at / 8), 96, 64]
    if (kind.layer === 'rug') return ['rugs', turn % 2, kind.at, 96, 96, 96]
    if (k.startsWith('cup')) return ['c', kind.at, 8, 96, 128, 124]
    const view = [0, 1, 2, 1][turn]
    // Pieces of the square are drawn for all four sides.
    if (kind.group === 'outdoor') return ['out', turn, kind.at, 96, 144, 116]
    return [['a', 'b', 'c'][Math.floor(kind.at / 10)], view, kind.at % 10, 96, 128, 124]
  }
  const sheetOf = (k) => (D.kinds[k] ? art[cellOf(k)[0]] : undefined)
  function sprite(g, k, turn, cx, edge) {
    const cell = cellOf(k, turn), sheet = cell && art[cell[0]]
    if (!sheet?.naturalWidth) return
    const [, col, row, w, h, foot] = cell
    const top = Math.round(foot === undefined ? edge : edge - foot), left = Math.round(cx - w / 2)
    if (turn === 3 && D.kinds[k].layer === 'floor' && D.kinds[k].group !== 'outdoor') {
      g.save()
      g.translate(left + w, top)
      g.scale(-1, 1)
      g.drawImage(sheet, col * w, row * h, w, h, 0, 0, w, h)
      g.restore()
    } else g.drawImage(sheet, col * w, row * h, w, h, left, top, w, h)
  }
  // The cells of a piece in the pixels of the picture.
  function area(o) {
    const plane = D.plane(o.k, false), [w, h] = D.size(o.k, o.placed[2])
    return [plane.x + o.placed[0] * CELL, plane.y + o.placed[1] * CELL, w * CELL, h * CELL]
  }
  // On the square a piece covers whole cells, four to a paving tile. Its corners, from the upper one round to the right.
  function outline(o) {
    const [x, y, turn] = o.placed, [w, h] = D.size(o.k, turn)
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => D.tile(a, b))
  }
  function diamond(g, points) {
    g.beginPath()
    points.forEach(({ x, y }, i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
  }
  function outdoorGroups() {
    const first = townEvents.host(gameNow(), s.show)?.key
    return Object.keys(D.seasons).sort((a, b) => Number(b === first) - Number(a === first))
  }
  const glints = { reindeerLight: 48, starLamp: 62, moonRabbit: 43, giftPile: 30, giftBig: 36 }
  function sparkle(g, k, x, y) {
    if (!glints[k] || motionPreference?.matches) return
    const phase = (Date.now() / 4200 + x * .013 + y * .017) % 1
    if (phase > .22) return
    g.save()
    g.globalAlpha *= .8 * Math.sin(phase * Math.PI / .22)
    g.fillStyle = '#fffad6'
    g.fillRect(x + 9, y - glints[k], 8, 2)
    g.fillRect(x + 12, y - glints[k] - 3, 2, 8)
    g.restore()
  }
  function piece(g, o, outside, live = false) {
    if (outside) {
      const at = D.middle(o.k, o.placed)
      sprite(g, o.k, o.placed[2], at.x, at.y)
      if (live) sparkle(g, o.k, at.x, at.y)
      return
    }
    const [x, y, w, h] = area(o)
    sprite(g, o.k, o.placed[2], x + w / 2, D.kinds[o.k].layer === 'wall' ? y : y + h)
  }
  const rank = { rug: 0, wall: 1, floor: 2 }
  const bottom = (o) => (D.kinds[o.k].group === 'outdoor' ? D.middle(o.k, o.placed).y : o.placed[1] + D.size(o.k, o.placed[2])[1])
  const ordered = (list) => (list || []).filter((o) => D.kinds[o.k] && Array.isArray(o.placed))
    .sort((a, b) => rank[D.kinds[a.k].layer] - rank[D.kinds[b.k].layer] || bottom(a) - bottom(b))
  // Where a piece of the yard touches the ground.
  const foot = (o) => D.middle(o.k, o.placed)
  function pieces(g, list, outside) {
    const smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    for (const o of ordered(list)) piece(g, o, outside, true)
    g.imageSmoothingEnabled = smooth
  }
  // Only the drawn part of a cell, so small things are not lost in an icon.
  const bounds = {}
  function boundsOf(k) {
    if (bounds[k]) return bounds[k]
    const [sheet, col, row, w, h] = cellOf(k), page = document.createElement('canvas')
    page.width = w
    page.height = h
    const g = page.getContext('2d')
    g.drawImage(art[sheet], col * w, row * h, w, h, 0, 0, w, h)
    let l = w, t = h, r = 0, b = 0
    let data
    try {
      data = g.getImageData(0, 0, w, h).data
    } catch {
      // A page opened straight from the disk may not read its own pictures.
      return (bounds[k] = [col * w, row * h, w, h])
    }
    for (let i = 3; i < data.length; i += 4)
      if (data[i] > 90) {
        const x = ((i - 3) / 4) % w, y = Math.floor((i - 3) / 4 / w)
        l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1)
      }
    return (bounds[k] = r > l ? [col * w + l, row * h + t, r - l, b - t] : [col * w, row * h, w, h])
  }
  function icon(g, k, x, y, size) {
    const sheet = sheetOf(k)
    if (!sheet?.naturalWidth) return
    const [l, t, w, h] = boundsOf(k), scale = size / Math.max(w, h)
    const smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = scale < 1
    g.drawImage(sheet, l, t, w, h, x + (size - w * scale) / 2, y + (size - h * scale), w * scale, h * scale)
    g.imageSmoothingEnabled = smooth
  }
  // Each address of the map starts with a colour of its own.
  const siteOf = (lot) => [2, 3, 7, 8].indexOf(lotIds.indexOf(lot?.id))
  const lookOf = (lot) => ({ wall: lot?.room?.wall ?? Math.max(0, siteOf(lot)) % 3, floor: lot?.room?.floor ?? 0 })
  function shell(g, look, site = -1) {
    g.imageSmoothingEnabled = false
    g.fillStyle = '#e2b37c'
    g.fillRect(0, 0, 800, 450)
    if (art.floors?.naturalWidth) for (let y = 96; y < 450; y += 64) for (let x = 0; x < 800; x += 64) g.drawImage(art.floors, look.floor * 64, 0, 64, 64, x, y, 64, 64)
    if (art.walls?.naturalWidth) g.drawImage(art.walls, 0, look.wall * 96, 800, 96, 0, 0, 800, 96)
    // The wall throws a soft shadow on the floor.
    for (let i = 0; i < 8; i++) {
      g.fillStyle = 'rgba(60,30,40,' + (0.2 - i * 0.024).toFixed(3) + ')'
      g.fillRect(0, 96 + i, 800, 1)
    }
    if (site >= 0 && art.cabinets?.naturalWidth) g.drawImage(art.cabinets, site * 72, 0, 72, 64, 234, 50, 72, 64)
  }
  function home(g, lot, list = lot.furniture, look = lookOf(lot)) {
    shell(g, look, siteOf(lot))
    pieces(g, list, false)
  }

  // --- The editor. It works on a copy and saves by itself a moment after each change.
  let ed = null
  const VIEW = { w: 640, h: 360 }
  const owned = (outside) => (outside ? s.outdoors : s.me.items).filter((o) => D.belongs(o.k, outside))
  const honours = () => (s.me.honours || []).flatMap((h) => [
    { id: 'w' + h.id, k: 'diploma' + (h.place + 1), honour: h, placed: h.wall },
    { id: 's' + h.id, k: 'cup' + (h.place + 1), honour: h, placed: h.shelf },
  ])
  const everything = (outside) => (outside ? owned(true) : [...owned(false), ...honours()])
  const copy = (list) => list.map((o) => ({ ...o, placed: [...o.placed] }))
  function start(outside, lot) {
    flush()
    return (ed = {
      outside, lot: lot?.id,
      list: copy(everything(outside).filter((o) => Array.isArray(o.placed))),
      look: outside ? null : lookOf(lot), sel: null, undo: [], group: '', drag: null, saving: null,
      cam: ed?.outside && outside ? ed.cam : { x: 180, y: 340 },
    })
  }
  function flush() {
    if (!ed?.timer) return
    clearTimeout(ed.timer)
    save(ed)
  }
  async function save(e) {
    e.timer = 0
    e.busy = (e.busy || 0) + 1
    const v = await api('arrange', { outside: e.outside, lot: e.lot, items: e.list.map((o) => [o.id, ...o.placed]), ...(e.look && { wall: e.look.wall, floor: e.look.floor }) })
    e.busy--
    // A newer change is already waiting to be saved.
    if (e !== ed || (v && e.timer)) return
    e.said = v ? 'Đã lưu ✓' : ''
    // Refused, so show what the town really has.
    if (!v) {
      const lot = s.lots.find((l) => l.id === e.lot), why = $('note').textContent
      start(e.outside, lot)
      ed.said = why || 'Chưa lưu được, đã trả về cách bày cũ.'
    }
    ed.refresh?.()
  }
  function changed() {
    ed.said = 'Đang lưu…'
    clearTimeout(ed.timer)
    ed.timer = setTimeout(save, 700, ed)
    ed.refresh?.()
  }
  const remember = () => {
    ed.undo.push({ list: copy(ed.list), look: ed.look && { ...ed.look } })
    if (ed.undo.length > 40) ed.undo.shift()
  }
  const chosen = () => ed.list.find((o) => o.id === ed.sel)
  const most = () => (ed.outside ? D.yard.limit.yard : D.room.limit[s.lots.find((l) => l.id === ed.lot)?.kind] || 20)

  function page(p, ui, view) {
    const outside = !!view.outside
    const lot = outside ? null : s.lots.find((l) => l.kind !== 'hotel' && l.owner === s.me.id)
    if (!ed || ed.outside !== outside || ed.lot !== lot?.id || (!ed.timer && !ed.busy)) start(outside, lot)
    if (view.finish && !outside) ed.group = 'finish'
    if (view.selected && ed.list.some((o) => o.id === view.selected)) ed.sel = view.selected
    const w = outside ? VIEW.w : D.room.width, h = outside ? VIEW.h : D.room.height
    const desk = ui.el(p, 'div', undefined, 'decorDesk')
    const left = ui.el(desk, 'div'), right = ui.el(desk, 'div', undefined, 'decorSide')
    // In a narrow window this part stays in sight while the shelf scrolls below it.
    const top = ui.el(left, 'div', undefined, 'decorTop')
    const stage = ui.el(top, 'div', undefined, 'decorStage')
    const canvas = ui.el(stage, 'canvas')
    canvas.width = w
    canvas.height = h
    canvas.tabIndex = 0
    canvas.setAttribute('role', 'application')
    canvas.setAttribute('aria-label', 'Phòng trang trí. Chọn món rồi dùng phím mũi tên để dời, R để xoay, Delete để cất.')
    const g = canvas.getContext('2d')
    const bar = ui.el(top, 'div', undefined, 'decorBar')
    const words = ui.el(bar, 'strong')
    words.setAttribute('role', 'status')
    const buy = !outside && ui.button(bar, '', () => buyTrial(), 'kpMain')
    const turn = ui.button(bar, '⟳ Xoay', () => rotate(), 'kpMain')
    const store = ui.button(bar, 'Cất', () => putAway())
    const undo = ui.button(bar, '↶ Hoàn tác', () => {
      // What is only being tried on goes first, nothing was saved for it.
      if (ed.trial) {
        ed.trial = null
        ed.said = 'Đã bỏ mẫu xem thử.'
        return refresh()
      }
      const last = ed.undo.pop()
      if (!last) return
      Object.assign(ed, last)
      changed()
    })
    const clear = ui.button(bar, 'Dọn hết', () => ui.askGame('Dọn hết đồ', 'Cất tất cả đồ đang bày? Đồ vẫn còn nguyên trong ' + (outside ? 'kho khu phố' : 'túi') + '.', () => {
      remember()
      ed.list = []
      ed.sel = null
      changed()
    }))
    const mini = outside && ui.el(stage, 'canvas', undefined, 'decorMini')
    if (mini) {
      mini.width = 160
      mini.height = 90
      mini.setAttribute('aria-label', 'Bản đồ sân, chạm để xem chỗ khác')
      const jump = (e) => {
        look(e.offsetX / mini.clientWidth * 1600 - VIEW.w / 2, e.offsetY / mini.clientHeight * 900 - VIEW.h / 2)
      }
      mini.onpointerdown = (e) => { mini.setPointerCapture(e.pointerId); jump(e) }
      mini.onpointermove = (e) => e.buttons && jump(e)
    }
    const score = !outside && ui.el(left, 'div', undefined, 'decorScore')
    const tabs = ui.el(right, 'div', undefined, 'deskTabs')
    const shelf = ui.el(right, 'div', undefined, 'decorShelf')
    const foot = ui.row(left)
    ui.errand(foot, outside ? 'outdoor' : 'indoor', null, 'Mua thêm đồ')
    if (!outside) {
      ui.el(foot, 'small', lot.shut ? 'Cửa đang khép, chỉ bạn bè vào chơi được.' : 'Cửa đang mở, cả phố vào chơi được.')
      ui.button(foot, lot.shut ? 'Mở cửa' : 'Khép cửa', () => { flush(); ui.send('homeDoor', { id: lot.id, shut: !lot.shut }, 'decor', {}) })
    }

    function look(x, y) {
      ed.cam = { x: Math.round(Math.max(0, Math.min(1600 - VIEW.w, x))), y: Math.round(Math.max(0, Math.min(900 - VIEW.h, y))) }
      paint()
    }
    const others = (o) => ed.list.filter((x) => x !== o)
    const good = (o) => D.fits(o, others(o), outside)
    function rotate() {
      const o = chosen()
      if (!o || D.kinds[o.k].layer === 'wall') return
      const next = [...o.placed]
      for (let i = 1; i < 4; i++) {
        const t = (o.placed[2] + i) % 4
        // Turned where it stands, or on the closest cells that have room.
        const spot = D.nearest(o.k, t, others(o), outside, next)
        if (!spot || Math.hypot(spot[0] - next[0], spot[1] - next[1]) > (outside ? 5 : 2.5)) continue
        remember()
        o.placed = spot
        return changed()
      }
      ed.said = 'Chỗ này chật quá, chưa xoay được.'
      refresh()
    }
    function putAway() {
      const o = chosen()
      if (!o) return
      remember()
      ed.list = others(o)
      ed.sel = null
      changed()
    }
    function nudge(dx, dy) {
      const o = chosen()
      if (!o) return
      const to = { ...o, placed: [o.placed[0] + dx, o.placed[1] + dy, o.placed[2]] }
      if (!D.fits(to, others(o), outside)) return
      remember()
      o.placed = to.placed
      changed()
    }
    canvas.onkeydown = (e) => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (step) nudge(...step)
      else if (e.key.toLowerCase() === 'r') rotate()
      else if (e.key === 'Delete' || e.key === 'Backspace') putAway()
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    const at = (e) => {
      const r = canvas.getBoundingClientRect(), cam = outside ? ed.cam : { x: 0, y: 0 }
      return [((e.clientX - r.left) / r.width) * w + cam.x, ((e.clientY - r.top) / r.height) * h + cam.y]
    }
    // The cells first, then the taller drawing above them.
    function under(x, y) {
      const list = ordered(ed.list).reverse()
      const hit = (o, tall) => {
        if (outside) {
          const [col, row] = D.tileAt(x, y), [a, b, turn] = o.placed, [cw, ch] = D.size(o.k, turn), at = D.middle(o.k, o.placed)
          return tall ? Math.abs(x - at.x) < 26 && y > at.y - 70 && y < at.y : col >= a && col < a + cw && row >= b && row < b + ch
        }
        const [l, t, ww, hh] = area(o)
        const up = tall && D.kinds[o.k].layer === 'floor' ? 34 : 0
        return x >= l && x < l + ww && y >= t - up && y < t + hh
      }
      const upright = list.filter((o) => D.kinds[o.k].layer !== 'rug')
      return upright.find((o) => hit(o)) || upright.find((o) => hit(o, true)) || list.find((o) => hit(o))
    }
    // The cell for a piece whose grip is held at this point.
    function snap(k, turnNow, x, y, grip) {
      const plane = D.plane(k, outside), [cw, ch] = D.size(k, turnNow)
      const clampTo = (n, max) => Math.max(0, Math.min(max, n))
      if (outside) {
        const [col, row] = D.tileAt(x, y)
        return [clampTo(Math.round(col - grip[0]), plane.cols - cw), clampTo(Math.round(row - grip[1]), plane.rows - ch), turnNow]
      }
      return [clampTo(Math.round((x - grip[0] - plane.x) / CELL), plane.cols - cw), clampTo(Math.round((y - grip[1] - plane.y) / CELL), plane.rows - ch), turnNow]
    }
    canvas.onpointerdown = (e) => {
      e.preventDefault()
      canvas.focus({ preventScroll: true })
      const [x, y] = at(e), o = under(x, y)
      ed.sel = o?.id ?? null
      ed.said = ''
      if (o) {
        // On the square the grip is counted in tiles, at home in pixels.
        const [l, t] = outside ? o.placed : area(o), [px, py] = outside ? D.tileAt(x, y) : [x, y]
        ed.drag = { o, from: [...o.placed], grip: [px - l, py - t], moved: false, before: copy(ed.list) }
      } else if (outside) ed.drag = { pan: [e.clientX, e.clientY], cam: { ...ed.cam } }
      canvas.setPointerCapture(e.pointerId)
      refresh()
    }
    canvas.onpointermove = (e) => {
      const d = ed.drag
      if (!d) return (canvas.style.cursor = under(...at(e)) ? 'grab' : outside ? 'move' : 'default')
      if (d.pan) {
        const k = w / canvas.clientWidth
        return look(d.cam.x - (e.clientX - d.pan[0]) * k, d.cam.y - (e.clientY - d.pan[1]) * k)
      }
      follow(d, e)
    }
    function follow(d, e) {
      const r = canvas.getBoundingClientRect()
      d.out = e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12
      const [x, y] = at(e), next = snap(d.o.k, d.o.placed[2], x, y, d.grip)
      if (String(next) !== String(d.o.placed)) d.moved = true
      d.o.placed = next
      canvas.style.cursor = 'grabbing'
      paint()
    }
    function drop() {
      const d = ed.drag
      ed.drag = null
      if (!d || d.pan) return paint()
      const away = d.out && (d.fresh || d.moved)
      if (away || !good(d.o)) {
        // Let go outside the room: back into the bag. On something else: back to where it was.
        if (away || d.fresh) {
          ed.list = others(d.o)
          ed.sel = null
        } else d.o.placed = d.from
        if (!away) ed.said = 'Chỗ đó đang vướng.'
        if (d.fresh || !away) return refresh()
      } else if (!d.moved && !d.fresh) return refresh()
      ed.undo.push({ list: d.before, look: ed.look && { ...ed.look } })
      changed()
    }
    canvas.onpointerup = canvas.onpointercancel = drop
    canvas.ondblclick = () => chosen() && rotate()

    // One more piece from the shelf: a tap finds room by itself, with a mouse it can be dragged right in.
    function take(o, e) {
      if (ed.list.length >= most()) {
        ed.said = 'Chỗ này bày được tối đa ' + most() + ' món.'
        return refresh()
      }
      const { w: cw, d: ch, layer } = D.kinds[o.k]
      const grip = outside ? [cw / 2, ch / 2] : [cw * CELL / 2, ch * CELL / 2], fresh = { ...o, placed: [0, 0, 0] }
      const before = copy(ed.list)
      const from = e && [e.clientX, e.clientY]
      let held = false
      const place = () => {
        const wish = outside ? D.cellsFor(o.k, 0, ed.cam.x + VIEW.w / 2, ed.cam.y + VIEW.h / 2) : [12 - cw / 2, layer === 'rug' ? 2 : 0]
        const spot = D.nearest(o.k, 0, ed.list, outside, wish)
        if (!spot) {
          ed.said = 'Hết chỗ trống cho món này.'
          return refresh()
        }
        remember()
        ed.list.push({ ...fresh, placed: spot })
        ed.sel = o.id
        changed()
      }
      if (!e || e.pointerType !== 'mouse') return place()
      const move = (ev) => {
        if (!held && Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) < 6) return
        if (!held) {
          held = true
          ed.list.push(fresh)
          ed.sel = o.id
          ed.drag = { o: fresh, fresh: true, grip, before, out: true }
        }
        follow(ed.drag, ev)
      }
      const up = () => {
        removeEventListener('pointermove', move)
        removeEventListener('pointerup', up)
        held ? drop() : place()
      }
      addEventListener('pointermove', move)
      addEventListener('pointerup', up)
    }

    // The sides being tried on and not bought yet.
    const trying = () => (ed.trial ? [['wall', D.paper], ['floor', D.tiles]].filter(([side]) => ed.trial[side] !== ed.look[side]).map(([side, rows]) => [side, ed.trial[side], ...rows[ed.trial[side]]]) : [])
    const cost = () => trying().reduce((n, row) => n + row[3], 0)
    async function buyTrial() {
      const e = ed, want = trying()
      if (!want.length || e.buying) return
      e.buying = true
      const look = { ...e.look }
      for (const [side, i, , price] of want) {
        if (!(await api('finishBuy', { key: side + i, price }))) break
        look[side] = i
      }
      e.buying = false
      if (e !== ed) return
      if (look.wall === e.look.wall && look.floor === e.look.floor) {
        e.said = $('note').textContent || 'Chưa mua được, bạn thử lại nhé.'
        return e.refresh?.()
      }
      remember()
      e.look = look
      if (!trying().length) e.trial = null
      changed()
    }
    function finishShelf() {
      for (const [side, rows] of [['wall', D.paper], ['floor', D.tiles]]) {
        ui.el(shelf, 'h4', side === 'wall' ? 'Giấy dán tường' : 'Sàn nhà')
        const grid = ui.el(shelf, 'div', undefined, 'decorTiles')
        rows.forEach(([label, price], i) => {
          const has = !price || s.me.finishes?.includes(side + i), on = (ed.look[side] ?? 0) === i, shown = ((ed.trial || ed.look)[side] ?? 0) === i
          const b = ui.button(grid, '', () => {
            if (!has) {
              // The other side keeps what is being tried on there. A second tap takes it off.
              ed.trial = { ...(ed.trial || ed.look), [side]: shown ? ed.look[side] : i }
              if (!trying().length) ed.trial = null
              ed.said = ''
              return refresh()
            }
            if (ed.trial) ed.trial[side] = i
            if (on) {
              if (!trying().length) ed.trial = null
              return refresh()
            }
            remember()
            ed.look = { ...ed.look, [side]: i }
            if (!trying().length) ed.trial = null
            changed()
          }, shown ? (on ? 'on' : 'on try') : '')
          b.setAttribute('aria-pressed', shown)
          b.append(swatch(side, i))
          ui.el(b, 'span', label)
          ui.el(b, 'small', on ? 'Đang dùng' : has ? 'Dùng' : (shown ? 'Đang thử · ' : 'Xem thử · ') + price + ' tem')
        })
      }
    }
    function refresh() {
      if (!canvas.isConnected) return
      const o = chosen(), kind = o && D.kinds[o.k]
      if (ed.group !== 'finish') ed.trial = null
      const label = o && (o.honour ? (o.k.startsWith('cup') ? 'Cúp ' : 'Bằng khen ') + townRanking.titles[o.honour.key] : townRules.supplies[o.k]?.[0])
      const tried = trying()
      words.textContent = ed.said || (tried.length ? 'Đang xem thử ' + tried.map((x) => (x[0] === 'wall' ? 'tường ' : 'sàn ') + x[2]).join(' và ') + ', chưa mua.' : o ? label + ' · kéo để dời' : ed.list.length ? 'Chạm một món để dời, xoay hoặc cất.' : 'Chạm một món bên dưới để bày.')
      turn.disabled = !o || kind.layer === 'wall'
      store.disabled = !o
      undo.disabled = !ed.undo.length && !ed.trial
      if (buy) {
        buy.hidden = !tried.length
        buy.disabled = s.me.coins < cost()
        buy.textContent = buy.disabled ? 'Cần ' + cost() + ' tem' : 'Mua và dùng · ' + cost() + ' tem'
        for (const b of [turn, store, clear]) b.hidden = !!tried.length
      }
      clear.disabled = !ed.list.length
      const spare = everything(outside).filter((x) => !ed.list.some((y) => y.id === x.id))
      const own = [...new Set(everything(outside).map((x) => D.kinds[x.k].group))]
      const names = outside ? [] : [...Object.keys(D.groups).filter((k) => own.includes(k)), 'finish']
      if (ed.group && !names.includes(ed.group)) ed.group = ''
      tabs.replaceChildren()
      if (names.length) for (const k of ['', ...names]) ui.button(tabs, k ? (k === 'finish' ? 'Tường & sàn' : D.groups[k]) : 'Tất cả', () => { ed.group = k; ed.said = ''; refresh() }, k === ed.group ? 'on' : '').setAttribute('aria-pressed', k === ed.group)
      shelf.replaceChildren()
      if (ed.group === 'finish') finishShelf()
      else {
        const grid = ui.el(shelf, 'div', undefined, 'decorTiles')
        const stacks = new Map()
        for (const x of spare.filter((v) => !ed.group || D.kinds[v.k].group === ed.group)) {
          const key = x.honour ? x.id : x.k
          if (!stacks.has(key)) stacks.set(key, [])
          stacks.get(key).push(x)
        }
        const groups = outside ? outdoorGroups() : []
        const index = (k) => groups.indexOf(D.kinds[k].season || 'year')
        const rows = [...stacks.values()]
        if (outside) rows.sort(([a], [b]) => index(a.k) - index(b.k) || D.kinds[a.k].at - D.kinds[b.k].at)
        let last
        for (const [x, ...more] of rows) {
          if (outside && last !== index(x.k)) {
            last = index(x.k)
            ui.el(grid, 'strong', D.seasons[groups[last]]).style.gridColumn = '1 / -1'
          }
          const b = ui.button(grid, '', () => {})
          b.onpointerdown = (e) => e.pointerType === 'mouse' && e.button === 0 && take(x, e)
          // Touch and keyboard arrive as a plain click, a mouse has been dealt with already.
          b.onclick = (e) => (e.pointerType !== 'mouse' || !e.detail) && take(x)
          b.append(itemIcon(x.k, 40))
          const [cw, ch] = D.size(x.k)
          ui.el(b, 'span', x.honour ? (x.k.startsWith('cup') ? 'Cúp ' : 'Bằng khen ') + townRanking.titles[x.honour.key] : townRules.supplies[x.k][0])
          ui.el(b, 'small', x.honour ? 'Tuần ' + x.honour.from.slice(5).split('-').reverse().join('/') : cw + '×' + ch + ' ô' + (more.length ? ' · còn ' + (more.length + 1) : ''))
        }
        if (!stacks.size) ui.line(shelf, everything(outside).length ? 'Mọi món đều đã được bày.' : outside ? 'Kho khu phố chưa có đồ ngoại thất.' : 'Bạn chưa có đồ nội thất. Mua vài món rồi quay lại nhé!')
      }
      if (score) {
        const judged = D.beauty(ed.list, ed.look), praise = s.lots.find((l) => l.id === ed.lot)?.praises || 0
        score.replaceChildren()
        ui.el(score, 'strong', 'Điểm Nhà Xinh ' + (judged.total + praise * townRanking.PRAISE))
        const meter = ui.el(score, 'progress')
        meter.max = 100
        meter.value = judged.total
        meter.setAttribute('aria-label', 'Điểm trang trí')
        const tip = judged.parts.filter((x) => x[1] < x[2]).slice(0, 2).map((x) => x[3])
        ui.el(score, 'small', 'Trang trí ' + judged.total + '/100' + (praise ? ' · khách khen ' + praise + ' lần' : '') + (tip.length ? ' · Thêm điểm: ' + tip.join(', ') : '') + ' · ' + ed.list.length + '/' + most() + ' món')
      }
      paint()
    }
    function paint() {
      const cam = outside ? ed.cam : { x: 0, y: 0 }
      g.setTransform(1, 0, 0, 1, -cam.x, -cam.y)
      g.imageSmoothingEnabled = false
      if (outside) g.drawImage(ground(), 0, 0)
      else shell(g, ed.trial || ed.look, siteOf(lot))
      const held = ed.drag?.o, o = chosen()
      if (o && (held || !ed.outside)) grid(g, o)
      else if (outside && o) grid(g, o)
      for (const x of ordered(ed.list)) if (x !== held) piece(g, x, outside)
      if (o) {
        const fine = good(o)
        g.fillStyle = held?.id === o.id && ed.drag.out ? '#00000040' : fine ? '#7ee06a66' : '#ff4a3a77'
        if (outside) diamond(g, outline(o))
        else {
          const [l, t, ww, hh] = area(o)
          g.beginPath()
          g.rect(l + 1, t + 1, ww - 2, hh - 2)
        }
        g.fill()
        g.lineWidth = 2
        g.strokeStyle = fine ? '#fff7c8' : '#ffb0a0'
        g.stroke()
        if (held) {
          g.globalAlpha = 0.85
          piece(g, o, outside)
          g.globalAlpha = 1
        } else if (D.kinds[o.k].layer !== 'rug') piece(g, o, outside)
      }
      if (mini) {
        const m = mini.getContext('2d')
        m.drawImage(ground(), 0, 0, 160, 90)
        m.fillStyle = '#ffcf53'
        for (const x of ed.list) {
          const at = D.middle(x.k, x.placed)
          m.fillRect(at.x / 10 - 2, at.y / 10 - 2, 4, 4)
        }
        m.strokeStyle = '#fff'
        m.strokeRect(cam.x / 10 + 0.5, cam.y / 10 + 0.5, VIEW.w / 10 - 1, VIEW.h / 10 - 1)
      }
    }
    function grid(g, o) {
      const plane = D.plane(o.k, outside)
      if (outside) {
        for (let row = 0; row < plane.rows; row++)
          for (let col = 0; col < plane.cols; col++) {
            const { x, y } = D.tile(col, row)
            if (x + 16 < ed.cam.x || x - 16 > ed.cam.x + VIEW.w || y + 16 < ed.cam.y || y > ed.cam.y + VIEW.h) continue
            diamond(g, [[col, row], [col + 1, row], [col + 1, row + 1], [col, row + 1]].map(([a, b]) => D.tile(a, b)))
            g.fillStyle = plane.blocked(col, row) ? '#c8322a55' : (col + row) % 2 ? '#ffffff30' : '#ffffff10'
            g.fill()
          }
        return
      }
      for (let y = 0; y < plane.rows; y++)
        for (let x = 0; x < plane.cols; x++) {
          const l = plane.x + x * CELL, t = plane.y + y * CELL
          const shut = plane.blocked?.(x, y)
          g.fillStyle = shut ? '#c8322a55' : (x + y) % 2 ? '#ffffff26' : '#ffffff0d'
          g.fillRect(l, t, CELL, CELL)
        }
    }
    ed.refresh = refresh
    refresh()
    // Sheets that arrive later are drawn then.
    for (const img of Object.values(art)) if (img && !img.naturalWidth) img.addEventListener?.('load', () => canvas.isConnected && refresh(), { once: true })
  }
  function swatch(side, i) {
    const node = document.createElement('canvas')
    node.width = 72
    node.height = 48
    const draw = () => {
      const g = node.getContext('2d')
      g.imageSmoothingEnabled = false
      if (side === 'wall') g.drawImage(art.walls, 60, i * 96, 144, 96, 0, 0, 72, 48)
      else for (const x of [0, 48]) g.drawImage(art.floors, i * 64, 0, 64, 64, x, 0, 48, 48)
    }
    const sheet = side === 'wall' ? art.walls : art.floors
    if (sheet?.naturalWidth) draw()
    else sheet?.addEventListener?.('load', draw, { once: true })
    return node
  }
  // The square without residents. Kept, because it is drawn at every step of a drag.
  let plain = null
  function ground() {
    const key = JSON.stringify([townSky.parts(gameNow()).month, skyNow().look, !!courtyard?.naturalWidth, propArt.ready()])
    if (plain?.key === key) return plain.page
    const page = document.createElement('canvas')
    page.width = 1600
    page.height = 900
    const g = page.getContext('2d')
    g.imageSmoothingEnabled = false
    const picture = squarePicture()
    if (picture) g.drawImage(picture, 0, 0, 1600, 900)
    propArt.yard(g)
    townMeeting.paint(g, {}, 0)
    // The other things that never move, so a piece can be lined up with them.
    const { awards, board, genie } = townRules
    propArt.iso(g, 'podium', awards.x, awards.y - 24)
    propArt.board(g, board.x, board.y)
    propArt.iso(g, 'genie', genie.x, genie.y)
    propArt.fair(g, false, false)
    propArt.fair(g, false, true)
    if (courtyard?.naturalWidth) plain = { key, page }
    return page
  }
  return { outdoorGroups, sheetOf, icon, pieces, foot, home, shell, page, flush, swatch, lookOf }
})()
