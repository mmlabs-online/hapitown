const assert = require('node:assert/strict')
const vm = require('node:vm')
const ctx = vm.createContext({})
for (const file of ['map-iso-data.js', 'townmap.js']) vm.runInContext(require('node:fs').readFileSync(__dirname + '/' + file, 'utf8') + (file === 'townmap.js' ? ';this.map = townMap' : ''), ctx)
const { map } = ctx
const api = require('./live')(null, () => {}, 'key')
const { token } = api({ a: 'join', birth: '1999-03-03', name: 'GM' }).me
api({ a: 'gmLogin', token, key: 'key' })
const view = () => api({ a: 'poll', token })
const middle = (h) => { const p = map.spot(h.x, h.y); return [p.x, p.y - 8] }

// Every fixed site can be reached, the middle of a roof belongs to its own building, and no two plots overlap.
map.addresses.forEach(({ x, y }, id) => assert.equal(map.at(x, y), id))
const plots = map.homes([]).shown
for (const [i, a] of plots.entries()) {
  for (const b of plots.slice(i + 1)) assert(Math.abs(a.x - b.x) >= 3 || Math.abs(a.y - b.y) >= 3)
  for (const [l, r, t, b] of Object.values(map.grounds)) assert(a.x + 1 < l || a.x - 1 > r || a.y + 1 < t || a.y - 1 > b)
}
assert.equal(map.at(5, 5), -1)
assert.equal(map.at(640, 700), -1)

// All default homes have a plot. The first five lead into rooms, the others open a window.
let { shown, hidden } = map.homes(view().lots)
assert.equal(hidden, 0)
assert.equal(shown.filter((h) => h.lot).length, 19)
for (const h of shown) {
  const { x, top } = map.anchor(h.site, view().lots)
  assert(top > 0 && x > 0 && x < 1280)
  // A step down from the ridge is still the same home.
  let hit = false
  for (let y = top; y < top + 60; y += 2) hit ||= map.at(x, y, view().lots) === h.site
  assert(hit, h.lot.name)
}
assert.deepEqual([1, 2, 3, 4, 5].map((id) => shown.find((h) => h.lot.id === id).site), [2, 3, 7, 8, 4])

// Extra homes are counted, and withdrawn ones leave an empty plot.
api({ a: 'config', token, cfg: { ...view().cfg, houses: 13, villas: 2 } })
;({ shown, hidden } = map.homes(view().lots))
assert.equal(hidden, 3)
const empty = shown.find((h) => h.kind === 'villa' && !h.lot)
assert.equal(map.at(...middle(empty), view().lots), -1)

const lot = { owner: 0, sale: 300, rates: [0, 0], occupied: [] }
assert.equal(map.status(lot, 1).tag, 'Bán')
assert.equal(map.status({ ...lot, owner: 1 }, 1).tag, 'Nhà bạn')
assert.equal(map.status({ ...lot, owner: 2, rates: [5, 0] }, 1).tag, 'Có phòng')
assert.equal(map.status({ ...lot, owner: 2, rates: [5, 0], occupied: [0] }, 1).tag, undefined)
assert.equal(map.status({ ...lot, owner: 2, listing: 9 }, 1, [{ id: 9, end: 5 }]).tag, 'Đấu giá')
// One big plot in the middle and the statue beside it: larger than any home, clear of all of them, found at every stage.
const D = vm.runInContext('isoMapData', ctx), L = require('./landmark'), P = D.landmarks
assert.deepEqual(Object.keys(P.kinds).sort(), Object.keys(L.kinds).sort())
assert(Math.hypot(P.x - P.size / 2 - D.M / 2, P.y - P.size / 2 - D.M / 2) < 3, 'the plot lies in the middle of the town')
for (const key of [null, ...Object.keys(L.kinds)]) for (const stage of key ? [1, 2, 3] : [0]) {
  map.raise({ key, stage })
  for (const [i, m] of [P, P.statue].entries()) {
    const p = map.spot(m.x - m.size / 2, m.y - .6)
    assert.equal(map.at(p.x, p.y, view().lots), map.MARK + i, key + ' at stage ' + stage)
    assert(map.anchor(map.MARK + i, view().lots).top > 0)
  }
  // Whatever stands there, every other place can still be pointed at.
  map.addresses.forEach((q, id) => { if (q && id !== 2) assert(map.standing(view().lots).some((p) => p.site === id) || map.grounds[id], 'place ' + id) })
}
const clear = (m, h) => h.x - 1 > m.x || h.x + 2.1 < m.x - m.size || h.y - 1 > m.y || h.y + 2.1 < m.y - m.size
for (const h of plots) assert(clear(P, h) && clear(P.statue, h))
assert(P.statue.x - P.statue.size >= P.x || P.statue.y - P.statue.size >= P.y, 'the statue has a plot of its own')
{
  // Both hotels on the map lead into a lobby. A third one has no plot, and the number of the second lot does not matter.
  const lots = [{ id: 5, kind: 'hotel' }, { id: 20, kind: 'hotel' }, { id: 31, kind: 'hotel' }]
  assert.deepEqual(JSON.parse(JSON.stringify(map.homes(lots).shown.filter((h) => h.kind === 'hotel').map((h) => [h.lot.id, h.site]))), [[5, 4], [20, 30]])
}
console.log('Town map plots, homes and status tags OK')
