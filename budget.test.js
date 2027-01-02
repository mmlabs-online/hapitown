const assert = require('node:assert/strict')
const R = require('./rules')
let db
Date.now = () => Date.parse('2026-07-05T08:00:00+07:00')
const api = require('./live')(null, (s) => (db = s), 'key')
function join(name) {
  const token = api({ a: 'join', birth: '1999-03-03', name }).me.token
  return (a = 'poll', args = {}) => api({ a, token, ...args })
}
const gm = join('Quản lý')
gm('gmLogin', { key: 'key' })
gm('config', { cfg: { ...gm().cfg, start: 5000, bidStep: 4, auctionFee: 3 } })
const a = join('An'),
  b = join('Bình'),
  c = join('Cúc')
const flat = a('flat', { tower: 1, price: 300 }).lots.find((l) => l.kind === 'flat')
for (const u of [b, c])
  u('rent', { id: 6, room: 0, days: 2, version: u().lots.find((l) => l.id === 6).version })
db.chief = a().me.id
// Public items are sold by the contractor, private ones by the supply shop.
const buy = (who, key) => {
  const { x, y } = R.supplies[key][2] ? R.contractor : R.supplier
  who('move', { area: 9, x: x - 45, y: y + 8 })
  return who('supplyBuy', { key, price: R.supplies[key][1] })
}
assert.throws(() => buy(a, 'bench'))
for (const who of [a, b]) who('move', { area: 9, x: 163, y: 480 })
// Buying a home does not feed the budget. Only the buyback margin does.
assert.equal(a().tax, 0)
const balance = a().me.coins
b('donate', { amount: 200, budget: true })
assert.equal(a().tax, 200)
assert.throws(() => buy(b, 'bench'))
buy(a, 'bench')
assert.equal(a().tax, 160)
assert.equal(a().me.coins, balance)
buy(a, 'teaSet')
assert.equal(a().me.coins, balance - 18)
assert.equal(a().tax, 160)
const bench = { outside: true, items: [[a().outdoors[0].id, 60, 32, 0]] }
a('arrange', bench)
assert.throws(() => b('arrange', bench))
const tea = { id: a().me.items.find((o) => o.k === 'teaSet').id }
a('arrange', { lot: flat.id, items: [[tea.id, 1, 1, 0]] })
assert.deepEqual(b().lots.find((l) => l.id === flat.id).furniture, [{ k: 'teaSet', placed: [1, 1, 0] }])
const sell = (minutes, step, fee) => a('sell', { id: tea.id, minutes, step, fee, price: 10 })
assert.throws(() => sell(0))
a('arrange', { lot: flat.id, items: [] })
assert.throws(() => sell(5, 3))
assert.throws(() => sell(1441, 4))
assert.throws(() => sell(30, 4, 3))
assert.equal(a().tax, 160)
assert.equal(R.listingFee(1440, a().cfg), 288)
const e = sell(30, 5, 6).listings.find((l) => l.o?.id === tea.id)
assert.equal(e.step, 5)
assert.equal(a().tax, 166)
assert.equal(a().budget.auctionFees, 6)
const bid = (who, price) => who('trade', { id: e.id, price, action: 'bid' })
assert.throws(() => bid(b, 11))
bid(b, 10)
assert.throws(() => bid(c, 11))
assert.throws(() => bid(c, 16))
bid(c, 20)
const gift = { amount: 2, count: a().recipients }
assert.throws(() => b('townGift', gift))
assert.throws(() => a('townGift', { ...gift, amount: 1000 }))
const before = c().me.coins
a('townGift', gift)
assert.equal(c().me.coins, before + 2)
a('sponsor', { amount: 10, count: 1, game: 'solve' })
assert.equal(a().tax, 166 - 2 * gift.count - 10)
assert.throws(() => a('sponsor', { amount: 1, count: 1, game: 'solve' }))
assert.equal(b('solve', { id: 1, answer: 'cái hố' }).contests.solve, undefined)
a('townGift', { ...gift, gift: 'cake' })
assert(c().me.items.some((o) => o.k === 'cake'))
db.chief = b().me.id
assert.throws(() => a('arrange', bench))
b('arrange', { outside: true, items: [[a().outdoors[0].id, 62, 34, 1]] })
assert.deepEqual(a().outdoors[0].placed, [62, 34, 1])
const startBalance = a().me.coins
const office = ['pcDesk', 'studyDesk', 'swivelChair', 'fileCabinet', 'printer', 'coffeeBar', 'waterCooler', 'washBasin', 'fan']
const layout = office.map((key, i) => [buy(a, key).me.items.find((o) => o.k === key).id, (i % 5) * 2, i > 4 ? 3 : 0, 0])
a('arrange', { lot: flat.id, items: layout })
assert.equal(a().me.coins, startBalance - office.reduce((sum,k) => sum + R.supplies[k][1], 0))
assert.equal(b().lots.find(l => l.id === flat.id).furniture.length, office.length)
const sale = a('listHome', { id: flat.id, version: flat.version, price: 10, minutes: 0 }).listings.find(
  (l) => l.lot === flat.id,
)
b('trade', { id: sale.id, action: 'buy' })
assert.equal(a().me.items.find((o) => o.k === 'fan').placed, undefined)
for (const key of office) assert.equal(a().me.items.find(o => o.k === key).placed, undefined)
console.log('Auction fees, public spending, prizes, furniture, succession and home resale OK')
