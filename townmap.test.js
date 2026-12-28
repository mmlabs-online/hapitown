const assert = require('node:assert/strict')
const vm = require('node:vm')
const ctx = vm.createContext({})
vm.runInContext(require('node:fs').readFileSync(__dirname + '/townmap.js', 'utf8') + ';this.map = townMap', ctx)
const { map } = ctx
const api = require('./live')(null, () => {}, 'key')
const { token } = api({ a: 'join', birth: '1999-03-03', name: 'GM' }).me
api({ a: 'gmLogin', token, key: 'key' })
const view = () => api({ a: 'poll', token })
const centre = (plot) => [(plot.x + plot.w / 2) * 2, (plot.y + 26) * 2]

// Every fixed site can be reached, and no two plots overlap.
map.addresses.forEach(({ x, y }, id) => assert.equal(map.at(x, y), id))
const plots = [...map.homes([]).shown.map((h) => h.plot), ...Object.entries(map.places).filter(([id]) => ![2, 3, 4, 7, 8].includes(+id)).map(([, p]) => p)]
for (const [i, a] of plots.entries())
  for (const b of plots.slice(i + 1))
    assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)

// All default homes have a plot. The first five lead into rooms, the others open a window.
let { shown, hidden } = map.homes(view().lots)
assert.equal(hidden, 0)
assert.equal(shown.filter((h) => h.lot).length, 19)
for (const h of shown) assert.equal(map.at(...centre(h.plot), view().lots), h.site)
assert.deepEqual([1, 2, 3, 4, 5].map((id) => shown.find((h) => h.lot.id === id).site), [2, 3, 7, 8, 4])

// Extra homes are counted, and withdrawn ones leave an empty plot.
api({ a: 'config', token, cfg: { ...view().cfg, houses: 13, villas: 2 } })
;({ shown, hidden } = map.homes(view().lots))
assert.equal(hidden, 3)
const empty = shown.find((h) => h.kind === 'villa' && !h.lot)
assert.equal(map.at(...centre(empty.plot), view().lots), -1)

const lot = { owner: 0, sale: 300, rates: [0, 0], occupied: [] }
assert.equal(map.status(lot, 1).tag, 'Bán')
assert.equal(map.status({ ...lot, owner: 1 }, 1).tag, 'Nhà bạn')
assert.equal(map.status({ ...lot, owner: 2, rates: [5, 0] }, 1).tag, 'Có phòng')
assert.equal(map.status({ ...lot, owner: 2, rates: [5, 0], occupied: [0] }, 1).tag, undefined)
assert.equal(map.status({ ...lot, owner: 2, listing: 9 }, 1, [{ id: 9, end: 5 }]).tag, 'Đấu giá')
console.log('Town map plots, homes and status tags OK')
