// The town map: which plot belongs to which place, so that every home the GM adds gets a real one.
// Plots use a 640 × 360 grid, shown at twice that size. The pictures are drawn at 1280 × 720.
const townMap = (() => {
  const ROW = 72,
    BASE = 47
  const west = (col, row) => ({ x: 3 + col * 62, y: row * ROW, w: 62, h: 60 })
  const east = (col, row, cols = 1, rows = 1) => ({
    x: 272 + col * 61,
    y: row * ROW,
    w: 61 * cols,
    h: ROW * rows - 12,
  })
  // Site ids follow `sites` in district.js.
  const places = {
    1: west(3, 4),
    15: east(0, 0),
    16: east(1, 0),
    0: east(2, 0),
    26: east(3, 0),
    21: east(4, 0),
    22: east(5, 0),
    17: east(0, 1),
    9: east(1, 1, 2, 2),
    18: east(3, 1),
    14: east(4, 1),
    12: east(5, 1),
    20: east(0, 2),
    11: east(3, 2),
    13: east(4, 2, 2),
    10: east(0, 3),
    5: east(1, 3),
    6: east(2, 3),
    25: east(3, 3),
    23: east(4, 3),
    24: east(5, 3),
    19: east(0, 4, 6),
  }
  // The first four houses and the first hotel keep their own rooms to walk into.
  const slots = {
    villa: [west(0, 0), west(1, 0), west(2, 0), west(3, 0), west(0, 1), west(1, 1), west(2, 1)],
    hotel: [west(3, 1), west(2, 4)],
    house: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => west(n % 4, 2 + Math.floor(n / 4))),
  }
  const walkable = { 1: 2, 2: 3, 3: 7, 4: 8, 5: 4 }
  for (const [n, site] of [2, 3, 7, 8].entries()) places[site] = slots.house[n]
  places[4] = slots.hotel[0]
  const streets = [
    [128, 65, 'PHỐ BIỆT THỰ'],
    [128, 137, 'NGÕ HOA GIẤY'],
    [128, 209, 'XÓM NHÀ RIÊNG'],
    [128, 281, 'NGÕ CÂY KHẾ'],
    [455, 65, 'ĐƯỜNG ỦY BAN'],
    [455, 281, 'PHỐ CHỢ'],
  ]
  const EXTRA = 100
  const addresses = Array.from({ length: 27 }, (_, id) => {
    const p = places[id]
    return { x: Math.round((p.x + p.w / 2) * 2), y: (p.y + Math.min(26, p.h / 2)) * 2 }
  })
  // Lots shown on the map, in the order they were built.
  function homes(lots) {
    const shown = []
    let hiddenCount = 0
    for (const kind of Object.keys(slots)) {
      const list = lots.filter((l) => l.kind === kind).sort((a, b) => a.id - b.id)
      hiddenCount += Math.max(0, list.length - slots[kind].length)
      slots[kind].forEach((plot, n) => {
        const l = list[n]
        shown.push({ plot, kind, lot: l, site: l ? (walkable[l.id] ?? EXTRA + l.id) : -1 })
      })
    }
    return { shown, hidden: hiddenCount }
  }
  const inside = (p, x, y) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h
  // Takes coordinates on the 1280 × 720 map. Extra homes return 100 + lot id.
  function at(x, y, lots = []) {
    x /= 2
    y /= 2
    const live = lots.some((l) => l.kind)
    if (live) for (const h of homes(lots).shown) if (inside(h.plot, x, y)) return h.site
    for (const [id, p] of Object.entries(places)) if (inside(p, x, y)) return +id
    return -1
  }

  function canvas(w, h) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    return el
  }
  // map-places.png: 8 x 4 pictures of 122 x 100, standing on y = 96. The square, the pitch and the park are part of map-back.png.
  const order = [1, 15, 16, 0, 26, 21, 22, 17, 18, 14, 12, 20, 5, 6, 25, 23, 24]
  const kinds = { villa: [17, 18], hotel: [19, 20], house: [21, 22, 23, 24, 25] }
  const empty = [26, 27], market = 28, cinema = 29
  function homePicture(kind, lot, n) {
    if (!lot) return empty[n % 2]
    const list = kinds[kind]
    return list[(lot.id - (kind === 'house' ? 1 : 0)) % list.length]
  }
  let back, sheet, layer, layerKey
  function background(lots) {
    const { shown } = homes(lots)
    back ||= scenery('assets/retro/map-back.png')
    sheet ||= scenery('assets/retro/map-places.png')
    const ready = !!back?.naturalWidth && !!sheet?.naturalWidth
    const key = ready + shown.map((h) => h.lot?.id || 0).join()
    if (key === layerKey) return layer
    layerKey = key
    layer ||= canvas(1280, 720)
    const g = layer.getContext('2d')
    g.imageSmoothingEnabled = false
    g.fillStyle = '#8fbf5a'
    g.fillRect(0, 0, 1280, 720)
    if (!ready) return layer
    g.drawImage(back, 0, 0)
    const put = (plot, n) => g.drawImage(sheet, (n % 8) * 122, Math.floor(n / 8) * 100, 122, 100, plot.x * 2 + plot.w - 61, (plot.y + BASE) * 2 - 96, 122, 100)
    order.forEach((id, n) => put(places[id], n))
    put(places[10], market)
    put(places[11], cinema)
    shown.forEach((h, n) => put(h.plot, homePicture(h.kind, h.lot, n)))
    return layer
  }
  // What a passer-by should know about a home, from the resident's point of view.
  function status(l, me, listings = []) {
    const deal = l.listing && listings.find((e) => e.id === l.listing)
    if (deal?.end) return { tag: 'Đấu giá', color: '#b8322c', deal }
    if (deal) return { tag: 'Rao bán', color: '#2c7a5e', deal }
    if (l.owner && l.owner === me) return { tag: l.kind === 'hotel' ? 'Của bạn' : 'Nhà bạn', color: '#c77a16' }
    if (l.stay) return { tag: 'Đang ở', color: '#c77a16' }
    if (!l.owner && l.sale > 0) return { tag: 'Bán', color: '#2c7a5e' }
    if (l.rates?.some((v, i) => v && !l.occupied.includes(i))) return { tag: 'Có phòng', color: '#36697a' }
    return {}
  }
  return { at, homes, status, background, addresses, places, streets, BASE, EXTRA }
})()
