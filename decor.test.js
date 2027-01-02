const assert = require('assert')
const D = require('./decor'), R = require('./rules'), W = require('./ranking')
// Fit: edges, turning, layers.
const at = (k, ...placed) => ({ k, placed })
assert(D.fits(at('sofa', 21, 0, 0), []))
assert(!D.fits(at('sofa', 22, 0, 0), []))
assert(D.fits(at('sofa', 23, 7, 1), []), 'a turned sofa is one cell wide')
assert(!D.fits(at('sofa', 23, 8, 1), []))
assert(!D.fits(at('stool', 1, 0, 0), [at('teaSet', 0, 0, 0)]))
assert(D.fits(at('teaSet', 0, 0, 0), [at('rugRound', 0, 0, 0)]), 'furniture stands on a rug')
assert(D.fits(at('clock' in D.kinds ? 'clock' : 'wallClock', 23, 0, 0), []))
assert(!D.fits(at('wallClock', 23, 1, 0), []), 'the wall has two rows')
assert(!D.fits(at('bench', 1, 1, 0), [], true), 'the office row stays free')
assert(D.fits(at('bench', 60, 32, 0), [], true))
for (const [k, kind] of Object.entries(D.kinds)) assert(kind.group === 'honour' || !!R.supplies[k][2] === (kind.group === 'outdoor'), k)
// Old towns: numbers of spots become cells, nothing overlaps.
const old = Array.from({ length: 18 }, (_, i) => ({ id: i, k: i % 2 ? 'bed' : 'fan', placed: i }))
D.upgrade(old, R.roomSpots, false)
const kept = old.filter((o) => o.placed)
assert(kept.length >= 12 && kept.every((o) => D.fits(o, kept)))
const yard = Array.from({ length: 16 }, (_, i) => ({ id: i, k: 'bench', placed: i }))
D.upgrade(yard, R.streetSpots, true)
assert(yard.every((o) => !o.placed || D.fits(o, yard, true)) && yard.filter((o) => o.placed).length === 16)

// The square: four cells make one paving tile. Upright cells and whole tiles of older towns move to the nearest cells, once.
for (const [x, y] of [[0, 0], [27, 27], [30, 16], [40, 21]]) {
  const p = D.tile(x, y)
  assert.deepEqual(D.tileAt(p.x, p.y), [x, y])
}
const upright = [at('statue', 12, 14, 0), at('swing', 30, 9, 1), at('bench', 20, 20, 2)]
const was = upright.map((o) => [...o.placed])
D.pave(upright, true)
const whole = [at('bench', 26, 44, 0), at('pond', 38, 26, 1)]
D.pave(whole)
assert.deepEqual(whole.map((o) => D.middle(o.k, o.placed)).map((p, i) => [[240, 730], [1168, 650]][i].map((v, j) => Math.abs(v - [p.x, p.y][j]) <= 16)).flat(), [true, true, true, true])
const former = { statue: [2, 2], swing: [1, 3], bench: [2, 1] }
upright.forEach((o, i) => {
  const [w, h] = former[o.k], p = D.middle(o.k, o.placed)
  assert(Math.abs(p.x - (was[i][0] + w / 2) * 32) <= 32 && Math.abs(p.y - (was[i][1] + h) * 32 + 12) <= 16, o.k)
})
{
  // Everybody stands in the middle of a tile, and every stall covers whole ones: [columns, rows] on the ground.
  const { yardObjects } = require('./square'), E = require('./events')
  const half = (n, size) => Math.abs((((n - size / 2) % 1) + 1.5) % 1 - 0.5) < 0.001
  const on = (x, y, w = 1, h = 1) => { const [col, row] = D.tileAt(x, y).map((n) => n / 2); assert(half(col, w) && half(row, h), [x, y, w, h].join()) }
  for (const p of [R.garage, R.zoo, R.vet, R.depot, R.supplier, R.contractor, R.tailor, R.salon, E.spot]) on(p.x, p.y)
  for (const [x, y] of require('./meeting').seats) on(x, y)
  for (const o of yardObjects.filter((v) => v.id !== 'well')) on(o.atX, o.atY)
  on(R.fair.atX, R.fair.atY)
  on(R.board.x, R.board.y - 32, 1, 3)
  on(R.awards.x, R.awards.y - 24, 1, 3)
  on(R.genie.x, R.genie.y - 26, 2, 2)
}

// Rooms grew by five cells on each side; the old layout stays in the middle, once.
const grown = [{ items: [at('sofa', 0, 0, 0), { k: 'cake' }], honours: [{ wall: [13, 0, 0] }, { shelf: [2, 4, 0] }] }]
D.widen(grown)
assert.deepEqual([grown[0].items[0].placed, grown[0].honours[0].wall, grown[0].honours[1].shelf], [[5, 0, 0], [18, 0, 0], [7, 4, 0]])

// A town of three.
let now = Date.UTC(2026, 0, 5)
const realNow = Date.now
Date.now = () => now
let db
const api = require('./live')(null, (v) => (db = v), 'k')
const join = (name) => {
  const { token, id } = api({ a: 'join', birth: '1999-03-03', name }).me
  const who = (a, data) => api({ token, a: a || 'poll', ...data })
  who.id = id ?? who().me.id
  if (!db) who('move', { area: 9, x: 400, y: 400 })
  who.user = () => db.users.find((u) => u.id === who.id)
  who.user().coins = 5000
  return who
}
const [a, b, c] = ['An', 'Bình', 'Cúc'].map(join)
a('flat', { tower: 1, price: db.cfg.flat })
const lot = () => b().lots.find((l) => l.owner === a.id)
a('move', { area: 9, x: R.supplier.x + 45, y: R.supplier.y + 8 })
const buy = (k) => a('supplyBuy', { key: k, price: R.supplies[k][1] }).me.items.filter((o) => o.k === k).at(-1).id
const [sofa, tea, rug] = [buy('sofa'), buy('teaSet'), buy('rugFlower')]
const save = (items, more) => a('arrange', { lot: lot().id, items, ...more })
save([[sofa, 0, 0, 0], [tea, 0, 2, 0], [rug, 0, 1, 0]])
assert.equal(lot().furniture.length, 3)
const before = JSON.stringify(a.user().items)
for (const bad of [
  [[sofa, 0, 0, 0], [tea, 1, 0, 0]], [[sofa, 0, 0, 0], [sofa, 5, 0, 0]], [[sofa, -1, 0, 0]], [[sofa, 0, 0, 4]], [[sofa, 0.5, 0, 0]],
  [[999999, 0, 0, 0]], [['w1', 0, 0, 0]], [['__proto__', 0, 0, 0]], 'x', [null], Array(41).fill([sofa, 0, 0, 0]),
]) assert.throws(() => save(bad))
assert.equal(JSON.stringify(a.user().items), before, 'a refused layout changes nothing')
assert.throws(() => b('arrange', { lot: lot().id, items: [] }))
// Wallpaper must be bought.
assert.throws(() => save([], { wall: 3 }), /chưa mua/)
// Ordered from the decorating window, anywhere in town.
a('finishBuy', { key: 'wall3', price: D.paper[3][1] })
assert.throws(() => a('finishBuy', { key: 'wall3', price: D.paper[3][1] }))
save([[sofa, 0, 0, 0], [tea, 0, 2, 0], [rug, 0, 1, 0]], { wall: 3, floor: 1 })
assert.deepEqual(lot().room, { wall: 3, floor: 1 })
assert.equal(lot().charm, D.beauty(['sofa', 'teaSet', 'rugFlower'].map((k) => ({ k })), { wall: 3, floor: 1 }).total)

for (const who of [b, c]) {
  const inn = who().lots.find((l) => !l.owner && l.rates.some((v, i) => v && !l.occupied.includes(i))) || who().lots.find((l) => l.id === 6)
  const room = Math.max(0, inn.rates.findIndex((v, i) => v && !inn.occupied.includes(i)))
  who('rent', { id: inn.id, version: inn.version, room, days: 7 })
}
// Flowers come out of the giver's own bag, one gift a day for each person.
const pocket = (id) => db.users.find((u) => u.id === id).items
const grow = (id, ...keys) => keys.forEach((k, i) => pocket(id).push({ id: 'f' + k + i, k, grade: 0 }))
assert(R.flowerKeys.every((k) => !R.goods[k][2]), 'the shop never sells flowers')
assert.throws(() => b('flower', { id: a.id, kind: 'daisy' }))
grow(b.id, 'daisy', 'daisy')
b('flower', { id: a.id, kind: 'daisy' })
assert.equal(pocket(b.id).filter((o) => o.k === 'daisy').length, 1)
assert.throws(() => b('flower', { id: a.id, kind: 'daisy' }))
assert.throws(() => b('flower', { id: b.id, kind: 'daisy' }))
assert.throws(() => b('flower', { id: c.id, kind: 'constructor' }))
// Five kinds make a bouquet.
assert.throws(() => b('wrap'))
grow(b.id, 'phoenix', 'sunflower', 'rose', 'lotus')
b('wrap')
assert.deepEqual(pocket(b.id).filter((o) => R.flowers[o.k]).map((o) => o.k), ['bouquet'])
b('flower', { id: c.id, kind: 'bouquet' })
assert.equal(b().roster.find((u) => u.id === c.id).bloom, R.flowers.bouquet[3])
// The morning roll call gives a daisy, planting a bed gives half the stamps and a flower.
const flowersOf = (id) => pocket(id).filter((o) => R.flowers[o.k]).length
let had = flowersOf(c.id)
c('daily')
assert.equal(flowersOf(c.id), had + 1)
c('work', { plant: true })
assert.equal(c.user().wage, Math.max(1, Math.floor(db.cfg.work / 2)))
now = c.user().work + 1
c('work')
assert.equal(flowersOf(c.id), had + 2)
// Praise: once a day, not one's own home.
b('praise', { id: lot().id })
assert.throws(() => b('praise', { id: lot().id }))
assert.throws(() => a('praise', { id: lot().id }))
b('visitHouse', { id: lot().id })
const race = b().race
// Beauty goes by clothes and pet, whatever flowers were given.
const dressed = (u) => { const { dress, pet } = R.beauty(u.items); return dress + pet }
assert.equal(race.live.flower.length, 0)
for (const k of ['crown', 'silk']) c.user().items.push({ id: 9e8 + k.length, k, grade: 1, worn: true })
a.user().items.push({ id: 9e8 + 77, k: 'hat', grade: 0, worn: true })
assert.deepEqual([dressed(c.user()), dressed(a.user())], [20, 6])
now += 4000
assert.deepEqual(b().race.live.flower.map((x) => [x.id, x.n]), [[c.id, 20], [a.id, 6]])
assert.equal(race.live.house[0].n, lot().charm + W.PRAISE)
assert.equal(race.live.host[0].id, a.id)
assert(race.live.rich.length && race.live.rich.every((x) => x.n === undefined), 'nobody else sees the wealth')

// Monday: prizes, titles and certificates, then a clean sheet.
const [ca, cc] = [a.user().coins, c.user().coins]
const start = db.race.from
for (let i = 0; i < 200 && db.race.from === start; i++) { now += 3600000; api.settle?.(); b() }
assert(db.race.from > start)
assert.equal(db.podiums.length, 1)
const won = db.podiums[0].won
assert.equal(won.flower[0].id, c.id)
assert.equal(won.house[0].id, a.id)
assert(won.rich.every((x) => x.n === undefined))
const cup = c.user().honours.find((h) => h.key === 'flower')
assert.equal(cup.place, 0)
assert(c.user().coins > cc && a.user().coins > ca)
assert(c().roster.find((u) => u.id === c.id).awards && JSON.stringify(c.user()).includes('Hoa Khôi'))
assert.equal(b().race.live.flower[0].id, c.id)
assert.equal(b('podiums').podiums.length, 1)
// The certificate and the cup go on show at home, the bag is not touched.
const mine = a.user().honours.find((h) => h.key === 'house'), bag = a.user().items.length
save([[sofa, 0, 0, 0], ['w' + mine.id, 5, 0, 0], ['s' + mine.id, 5, 0, 0]])
assert.deepEqual(lot().furniture.map((o) => o.k), ['sofa', 'diploma1', 'cup1'])
assert.equal(a.user().items.length, bag)
save([])
assert(!mine.wall && !mine.shelf && !lot().furniture.length)
// Outside the holiday, all four views can still be placed and the town can resell them.
{
  const seasonal = Object.entries(D.kinds).filter(([, kind]) => kind.season)
  assert.equal(seasonal.length, 18)
  const sheet = require('./tools/png').read(__dirname + '/assets/retro/decor-out.png')
  assert.deepEqual([sheet.w, sheet.h], [384, 31 * 144])
  db.chief = a.id
  db.tax = 2000
  a('move', { area: 9, x: R.contractor.x + 40, y: R.contractor.y })
  for (const [i, [key, kind]] of seasonal.entries()) {
    assert(D.seasons[kind.season])
    assert.equal(kind.at, i + 13)
    const price = R.supplies[key][1], start = db.tax
    const { id } = a('supplyBuy', { key, price }).outdoors.at(-1)
    assert.equal(db.tax, start - price)
    for (let turn = 0; turn < 4; turn++) {
      const x = turn * 96, y = kind.at * 144
      let pixels = 0
      for (let v = y; v < y + 144; v++) for (let u = x; u < x + 96; u++)
        if (sheet.data[(v * sheet.w + u) * 4 + 3] === 255) pixels++
      assert(pixels > 100, key)
      const placed = [60, 32, turn]
      const piece = at(key, ...placed)
      D.pave([piece], true)
      assert.deepEqual(piece.placed, placed)
      assert.deepEqual(a('arrange', { outside: true, items: [[id, ...placed]] }).outdoors.at(-1).placed, placed)
    }
    a('arrange', { outside: true, items: [] })
    const refund = R.townResale(price, db.cfg)
    a('townSell', { id, price: refund })
    assert.equal(db.tax, start - price + refund)
    assert(!db.outdoors.some((o) => o.id === id))
  }
}
Date.now = realNow
console.log('Grid, moving old towns, layouts, wallpaper, flowers, praise and weekly prizes OK')

{
  // The square was laid out anew: old towns load once more, whatever is missing in them, and keep every piece.
  const create = require('./live'), square = require('./square')
  let db, saves = 0
  const api = create(null, (state) => (db = state), 'local-test')
  api({ a: 'join', birth: '1999-03-03', name: 'Mai' })
  const old = JSON.parse(JSON.stringify(db))
  delete old.isoSquare
  delete old.drops
  Object.assign(old.users[0], { area: 9, x: 100, y: 150, sx: 50 })
  delete old.users[0].sy
  old.outdoors = [{ id: 501, k: 'streetLight', placed: [5, 7, 0] }, { id: 502, k: 'streetLight', placed: [60, 32, 0] }, { id: 503, placed: [5, 7, 0] }, { id: 504, k: 'bench' }]
  create(old, (state) => { saves++; db = JSON.parse(JSON.stringify(state)) }, 'local-test')
  assert(saves > 0 && db.isoSquare)
  assert.deepEqual(db.outdoors.map((o) => o.id), [501, 502, 503, 504])
  assert(D.fits(db.outdoors[0], [], true))
  assert.deepEqual(db.outdoors[1].placed, [60, 32, 0])
  assert.deepEqual([db.users[0].x, db.users[0].y], [100, 260])
  assert(!Number.isNaN(db.users[0].sy) && db.users[0].sy !== null)
  // Nothing may be placed where the stools go, and every stool can be walked to.
  for (const [x, y] of require('./meeting').seats) {
    assert(D.yard.blocked(...D.tileAt(x, y).map(Math.floor)), [x, y].join())
    assert.deepEqual(square.keepInSquare(x, y), { x, y })
  }
}
