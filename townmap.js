// The town map: which plot belongs to which place, so that every home the GM adds gets a real one.
// Places are counted in tiles (see map-iso-data.js). Pictures and clicks use the 1280 x 720 map before the camera.
const townMap = (() => {
  const D = isoMapData, EXTRA = 100
  const spot = (x, y) => ({ x: Math.round((x - y) * D.T / 2) + D.CX, y: Math.round((x + y) * D.T / 4) + D.CY })
  const tile = (x, y) => { const a = (x - D.CX) / (D.T / 2), b = (y - D.CY) / (D.T / 4); return [(a + b) / 2, (b - a) / 2] }
  // The first four houses and the two hotels on the map keep their own rooms to walk into. Site ids follow `sites` in district.js.
  const walkable = { 1: 2, 2: 3, 3: 7, 4: 8, 5: 4 }, first = { house: [2, 3, 7, 8], hotel: [4] }
  const samples = [1, 2, 3, 4, 5].map((id) => ({ id, kind: id === 5 ? 'hotel' : 'house' }))
  const settled = (lots) => lots?.some((l) => l.kind) ? lots : samples
  // Open grounds: left, right, top and bottom in tiles.
  const grounds = { 9: [18.4, 24.8, 7.2, 18.6], 13: [28, 33.6, 24.15, 28.2], 19: [16, 26.4, 27 + D.gap, D.M - .3], 11: [28.3, 33.2, 20.9, 24], 28: [25, 33.8, 13.6, 18.4], 29: [1.9, 12.7, 21.5, 27.75], 10: [15.5, 18.5, 20.6 + D.gap, 24.9 + D.gap], 27: [D.beach.x0, D.beach.x1 - .1, D.beach.y0, D.beach.y1] }
  // Lots shown on the map, in the order they were built.
  function homes(lots) {
    const shown = []
    let hidden = 0
    for (const kind of Object.keys(D.slots)) {
      const list = lots.filter((l) => l.kind === kind).sort((a, b) => a.id - b.id)
      hidden += Math.max(0, list.length - D.slots[kind].length)
      D.slots[kind].forEach(([x, y], n) => {
        const lot = list[n]
        shown.push({ x, y, kind, n, lot, site: lot ? walkable[lot.id] ?? (kind === 'hotel' && n === 1 ? 30 : EXTRA + lot.id) : -1 })
      })
    }
    return { shown, hidden }
  }
  const picture = ({ kind, lot }) => lot ? D.homes[kind][(lot.id - (kind === 'house' ? 1 : 0)) % D.homes[kind].length] : D.homes.empty[0]
  // Everything standing on the map, from the back to the front.
  // (x, y) is the front corner of a large plot. Things beside it stand in front of it although they are further back
  // than that corner, so a plot takes its turn as soon as everything behind it is painted.
  const place = (thing, x, y, more) => ({ ...thing, ...more, d: x + y - (more?.size || thing.size || 0), tx: x, ty: y, ...spot(x, y) })
  // The big plot in the middle and the statue of the chief beside it. Their site ids start at MARK.
  // stage: 0 waiting, 1 digging, 2 half way up, 3 standing.
  const MARK = 10000, marks = ['landmark', 'statue']
  let scene = { key: null, stage: 0 }
  // What stands on the festival square: the occasion, and whether the weekend market is on.
  let feast = { key: 'picnic', market: false }
  const celebrate = (next) => { feast = next }
  const festival = () => D.festival.kinds[feast.key]
  // The landmark that stands finished, if any: only that one is alive.
  const alive = () => (scene.stage === 3 ? scene.key : null)
  const raise = (next) => { scene = next || { key: null, stage: 0 } }
  const plot = ({ key, stage }) => !key || !stage ? D.landmarks.empty : stage === 1 ? D.landmarks.dig : D.landmarks.kinds[key][stage - 2]
  let pieces, key
  function standing(lots) {
    const list = settled(lots), next = list.map((l) => l.kind + l.id).join() + scene.key + scene.stage + feast.key + feast.market
    if (next === key) return pieces
    key = next
    pieces = [
      ...D.things.map((t) => place(t, t.x, t.y)),
      place(plot(scene), D.landmarks.x, D.landmarks.y, { site: MARK, mark: 'landmark', size: D.landmarks.size }),
      place(D.landmarks.statue.thing, D.landmarks.statue.x, D.landmarks.statue.y, { site: MARK + 1, mark: 'statue', size: D.landmarks.statue.size }),
      place(festival(), D.festival.x, D.festival.y, { site: 28, feast: true, size: 3 }),
      ...(feast.market ? D.festival.stalls.map((t) => place(t, t.x, t.y, { site: 28 })) : []),
      ...homes(list).shown.map((h) => h.lot ? place(picture(h), h.x + 1.05, h.y + 1.05 + (picture(h).deep || 0), { site: h.site, lot: h.lot.id }) : place(picture(h), h.x + .9, h.y + 1.2, { empty: spot(h.x, h.y) })),
    ].sort((a, b) => a.d - b.d)
    return pieces
  }
  const box = (p) => { const [cell, x, y] = p.f[0], [, , w, h] = D.at[cell]; return { x: p.x + x, y: p.y + y, w, h, cell } }
  // The resident in stone is about 20 wide and 30 high, above the pedestal.
  const TALL = 30
  function covers(p, x, y) {
    if (p.top && Math.abs(x - p.x - p.top[0]) < 10 && y <= p.y + p.top[1] && y > p.y + p.top[1] - TALL) return true
    const b = box(p), row = Math.floor(y - b.y), col = x - b.x, spans = D.spans[b.cell]
    return row >= 0 && row < b.h && col >= spans[row * 2] && col < spans[row * 2 + 1] + 1 && spans[row * 2] >= 0
  }
  // The place under a point of the map: first what stands there, then the ground. Homes without a room return 100 + lot id.
  function at(x, y, lots) {
    const all = standing(lots)
    for (let i = all.length - 1; i >= 0; i--) if (all[i].site !== undefined && covers(all[i], x, y)) return all[i].site
    const [u, v] = tile(x, y)
    for (const [site, [l, r, t, b]] of Object.entries(grounds)) if (u >= l && u <= r && v >= t && v <= b) return +site
    return all.find((p) => p.wall && !p.mark && Math.abs(u - p.tx + 1.05) < 1.5 && Math.abs(v - p.ty + 1.05) < 1.5)?.site ?? -1
  }
  // The building that stands for a place, and the point where its name hangs.
  function landmark(site, lots) {
    const own = standing(lots).filter((p) => p.site === site)
    if (site === 27) return own.find((p) => p.b === 'market-stall')
    if (site === 29) return own.filter((p) => p.b === 'glass')[3]
    return own.find((p) => p.wall) || own.sort((a, b) => box(b).h - box(a).h)[0]
  }
  function anchor(site, lots) {
    const p = landmark(site, lots)
    if (!p) { const [l, r, t, b] = grounds[site], q = spot((l + r) / 2, (t + b) / 2); return { x: q.x, top: q.y - 14, foot: q.y + 24 } }
    const b = box(p)
    return { x: Math.round(b.x + b.w / 2), top: p.top ? p.y + p.top[1] - TALL : b.y, foot: p.y }
  }
  // A point that surely belongs to each fixed place, clear of whatever stands in front.
  const addresses = Array.from({ length: 30 }, (_, id) => {
    const p = landmark(id)
    if (!p) { const [l, r, t, b] = grounds[id]; return spot((l + r) / 2, (t + b) / 2) }
    const b = box(p), cx = b.x + b.w / 2, cy = b.y + b.h / 2
    let best, near = Infinity
    for (let y = b.y; y < b.y + b.h; y += 2) for (let x = b.x; x < b.x + b.w; x += 2) {
      const far = Math.hypot(x - cx, y - cy)
      if (far < near && at(x, y) === id) { near = far; best = { x, y } }
    }
    return best
  })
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
  return { celebrate, feast: () => feast, alive, at, homes, standing, anchor, box, spot, tile, status, addresses, grounds, settled, raise, plot, marks, MARK, EXTRA }
})()
