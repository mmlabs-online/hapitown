const assert = require('node:assert/strict')
const R = require('./rules')
// The one-time welcome stamps are covered in welcome.test.js.
R.defaults.welcome = 0
let now = Date.parse('2026-07-05T08:00:00+07:00'),
  db
Date.now = () => now
const api = require('./live')(null, (s) => (db = s), 'key')
function join(name) {
  const token = api({ a: 'join', birth: '1999-03-03', name }).me.token
  return (a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token, ...args })))
}
const gm = join('GM')
gm('gmLogin', { key: 'key' })
gm('config', { cfg: { ...gm().cfg, start: 9000 } })
assert.throws(() => gm('config', { cfg: { ...gm().cfg, homeRate: 81 } }))
const [a, b, c] = ['An', 'Bình', 'Cúc'].map(join)
const lot = (u, id) => u().lots.find((l) => l.id === id)
const act = (u, name, id, args) => u(name, { id, version: lot(u, id).version, ...args })
const sell = (u, id, args) => act(u, 'sellHome', id, { price: R.homeQuote(lot(u, id).kind, u().cfg).offer, confirm: true, ...args })
function furnish(u, id) {
  u('move', { area: 9, x: R.supplier.x + 45, y: R.supplier.y + 8 })
  u('supplyBuy', { key: 'fan', price: R.supplies.fan[1] })
  const o = u().me.items.find((x) => x.k === 'fan')
  u('arrange', { lot: id, items: [[o.id, 0, 0, 0]] })
  return o.id
}

const house = a().lots.find((l) => l.kind === 'house').id
act(a, 'buyHome', house, { price: 1500 })
const fan = furnish(a, house)
act(a, 'rate', house, { room: 0, price: 5 })
act(b, 'rent', house, { room: 0, days: 3 })
assert.throws(() => sell(b, house), /không sở hữu/)
assert.throws(() => sell(a, house, { price: 1500 }), /thay đổi/)
assert.throws(() => sell(a, house, { confirm: false }), /xác nhận/)
const wallet = a().me.coins,
  budget = a().tax
sell(a, house)
assert.equal(a().me.coins, wallet + 1050)
assert.equal(a().tax, budget + 450)
assert.equal(a().budget.entries[0].amount, 450)
assert.equal(a().level, 'shelter')
assert.equal(lot(a, house).sale, 1500)
assert.equal(lot(a, house).furniture.length, 0)
// The seller keeps the furniture and the tenant keeps the paid room.
assert.equal(a().me.items.find((o) => o.id === fan).placed, undefined)
assert(lot(b, house).stay)
assert.throws(() => sell(a, house), /không sở hữu/)

// Returned flats go back on the shelf and follow the current base price.
const flat = a('flat', { tower: 2, price: 300 }).lots.find((l) => l.kind === 'flat').id
sell(a, flat)
gm('config', { cfg: { ...gm().cfg, flat: 400 } })
assert.equal(lot(c, flat).sale, 400)
act(c, 'buyHome', flat, { price: 400 })
assert.equal(lot(c, flat).owner, c().me.id)

// A listed home cannot also be sold to the office. A finished auction moves only the home.
const own = furnish(c, flat)
act(c, 'listHome', flat, { price: 50, minutes: 5 })
assert.throws(() => sell(c, flat), /thay đổi/)
a('trade', { id: c().listings.find((e) => e.lot === flat).id, action: 'bid', price: 50 })
now += 5 * 60000
assert.equal(lot(a, flat).owner, a().me.id)
assert.equal(lot(a, flat).furniture.length, 0)
const kept = c().me.items.find((o) => o.id === own)
assert(kept && kept.placed === undefined)

// Furniture itself can be auctioned or sold straight to the depot.
act(c, 'rent', 6, { room: 0, days: 1 })
c('sell', { id: own, price: 5, minutes: 5 })
a('trade', { id: a().listings.find((e) => e.o?.id === own).id, action: 'bid', price: 5 })
now += 5 * 60000
assert(a().me.items.some((o) => o.id === own))
a('move', { area: 9, x: R.depot.x, y: R.depot.y })
const fanItem = a().me.items.find((o) => o.id === own)
a('depotSell', { id: own, price: R.depotQuote(fanItem, a().cfg).offer })
assert(a().depot.some((e) => e.o.id === own))
// Even the strongest discount cannot profit from buying and selling back.
for (const base of [1, 7, 300, 1500, 7501]) {
  const cfg = { ...R.defaults, flat: base, homeRate: 80, property: 20 }
  assert(R.homeQuote('flat', cfg).offer <= R.discounted(base, { buffs: ['property'] }, 'property', cfg))
}
assert.equal(R.homeQuote('hotel', R.defaults), null)

// Only the buyback margin reaches the budget, so trading a home back and forth cannot create tem.
{
  const u = join('Dung')
  const lotId = u().lots.find((l) => l.kind === 'house' && !l.owner && l.id !== house).id
  const tax = u().tax,
    coins = u().me.coins
  act(u, 'buyHome', lotId, { price: 1500 })
  assert.equal(u().tax, tax)
  for (let i = 0; i < 3; i++) {
    sell(u, lotId)
    act(u, 'buyHome', lotId, { price: 1500 })
  }
  assert.equal(u().tax, tax + 3 * 450)
  assert.equal(coins - u().me.coins, 1500 + 3 * 450)

  // After selling by any route, the resident counts as not owning a home.
  assert.throws(() => u('flat', { tower: 1, price: 400 }), /đang sở hữu Nhà Dung/)
  sell(u, lotId)
  u('flat', { tower: 1, price: 400 })
  const mine = () => u().lots.find((l) => l.owner === u().me.id).id
  act(u, 'listHome', mine(), { price: 10, minutes: 0 })
  assert.throws(() => act(u, 'buyHome', lotId, { price: 1500 }), /đang sở hữu/)
  const buyer = join('Giang')
  buyer('trade', { id: u().listings.find((e) => e.seller === u().me.id).id, action: 'buy' })
  act(u, 'buyHome', lotId, { price: 1500 })
  act(u, 'listHome', lotId, { price: 10, minutes: 1 })
  const last = join('Hoa')
  last('trade', { id: u().listings.find((e) => e.seller === u().me.id).id, action: 'bid', price: 10 })
  // The leading bidder cannot take a second home, and the seller waits for the auction to end.
  assert.throws(() => last('flat', { tower: 1, price: 400 }), /dẫn giá/)
  assert.throws(() => u('flat', { tower: 1, price: 400 }), /đang sở hữu/)
  now += 60000
  assert.equal(u().level, 'shelter')
  u('flat', { tower: 1, price: 400 })
  assert.equal(u().level, 'resident')
}

// Owners name their home. The name goes away with the owner.
{
  const u = join('Kim')
  const home = u().lots.find((l) => l.kind === 'house' && !l.owner).id
  act(u, 'buyHome', home, { price: 1500 })
  const address = lot(u, home).address
  assert.equal(lot(u, home).name, 'Nhà Kim')
  assert.throws(() => act(a, 'homeName', home, { name: 'Trộm' }))
  assert.throws(() => act(u, 'homeName', home, { name: 'Mười ba ký tự' }), /tối đa 12/)
  act(u, 'homeName', home, { name: '  Tổ ấm Kim  ' })
  assert.equal(lot(a, home).name, 'Tổ ấm Kim')
  act(u, 'homeName', home, { name: '' })
  assert.equal(lot(a, home).name, 'Nhà Kim')
  act(u, 'homeName', home, { name: 'Vườn Mận' })
  sell(u, home)
  assert.equal(lot(a, home).name, address)
  act(u, 'buyHome', home, { price: 1500 })
  assert.equal(lot(a, home).name, 'Nhà Kim')
  sell(u, home)
}

// Gender and looks change at the registry only. Joining again keeps them.
{
  const token = api({ a: 'join', birth: '1999-03-03', name: 'Lam', hair: 0, color: '#38b8bd' }).me.token
  const call = (name, args) => api({ a: name, token, ...args })
  call('rent', { id: 6, room: 0, days: 1, version: call('poll').lots.find((l) => l.id === 6).version })
  assert.equal(call('join', { name: 'Lam', hair: 1, color: '#ffbf35' }).me.hair, 0)
  assert.equal(call('poll').me.color, '#38b8bd')
  const { coins, age } = call('poll').me
  const tax = call('poll').tax
  assert.throws(() => call('profile', { name: 'Lam', age }), /Chưa có/)
  assert.throws(() => call('profile', { name: 'Lam', age, gender: 2 }))
  assert.throws(() => call('profile', { name: 'Lam', age, gender: 1, fee: 0 }), /Lệ phí/)
  const after = call('profile', { name: 'Lam', age, gender: 1, fee: 20 })
  assert.equal(after.me.hair, 1)
  assert.equal(after.me.coins, coins - 20)
  assert.equal(after.tax, tax + 20)
  assert.equal(after.me.changes[0].gender, 1)
  assert.equal(after.roster.find((v) => v.name === 'Lam').hair, 1)
  call('profile', { name: 'Lam', age, color: '#ffbf35' })
  assert.equal(call('poll').me.color, '#ffbf35')
  assert.equal(call('poll').me.coins, coins - 20)
}

// The GM sets how many homes exist and how many rooms each one has.
{
  const count = (kind) => gm().lots.filter((l) => l.kind === kind)
  const set = (cfg) => gm('config', { cfg: { ...gm().cfg, ...cfg } })
  assert.deepEqual(['house', 'villa', 'hotel'].map((k) => count(k).length), [10, 7, 2])
  assert(count('house').every((l) => l.rates.length === 2))
  assert(count('hotel').every((l) => l.rates.length === 10))
  assert.equal(gm().listings.filter((e) => e.hotel).length, 2)

  const flats = count('flat').length
  set({ flats })
  const e = join('Em')
  assert.throws(() => e('flat', { tower: 1, price: 400 }), /hết căn mới/)
  assert.throws(() => set({ flats: count('flat').filter((l) => l.owner).length - 1 }), /đang được sử dụng/)
  set({ flats: flats + 1 })
  e('flat', { tower: 1, price: 400 })

  // Both hotels run their own auction. Shrinking removes the one nobody has bid on.
  set({ hotels: 1 })
  assert.equal(count('hotel').length, 1)
  assert.equal(gm().listings.filter((x) => x.hotel).length, 1)
  set({ hotels: 3 })
  assert.equal(count('hotel').length, 3)
  assert.equal(gm().listings.filter((x) => x.hotel).length, 3)
  assert.equal(new Set(gm().lots.map((l) => l.id)).size, gm().lots.length)

  set({ villas: 0 })
  assert.equal(count('villa').length, 0)
  set({ villas: 8, houses: 12, houseRooms: 3 })
  assert.equal(count('villa').length, 8)
  assert(count('villa').every((l) => l.sale === 7500 && l.rates.length === 4))
  assert(count('house').every((l) => l.rates.length === 3))

  // A paid room cannot disappear.
  const owned = count('house').find((l) => l.owner)
  const host = [a, b, c, e].find((u) => u().me.id === owned.owner)
  if (host) act(host, 'rate', owned.id, { room: 2, price: 5 })
  else db.lots.find((l) => l.id === owned.id).rates[2] = 5
  const guest = join('Khách')
  act(guest, 'rent', owned.id, { room: 2, days: 3 })
  assert.throws(() => set({ houseRooms: 2 }), /khách đang thuê/)

  // Old saves keep every occupied home even when the new default is lower.
  const saved = JSON.parse(JSON.stringify(db))
  for (const k of ['flats', 'hotels', 'houseRooms', 'villaRooms', 'chiefPay1']) delete saved.cfg[k]
  delete saved.budget.homes
  saved.cfg.chiefRate = 10
  const again = require('./live')(saved, () => {}, 'key')
  const view = again({ a: 'poll', token: saved.users[0].token })
  assert.equal(view.cfg.houseRooms, 3)
  assert.equal(view.cfg.chiefPay1, 100)
  assert(!('chiefRate' in view.cfg))
  assert.equal(view.budget.homes, 0)
  assert.equal(view.lots.filter((l) => l.owner).length, gm().lots.filter((l) => l.owner).length)
}

// The chief earns a fixed wage when the term ends, whatever the budget holds.
for (const pay of [100, 350]) {
  gm('config', { cfg: { ...gm().cfg, chiefPay1: pay } })
  const day = new Date(now + 7 * 3600e3)
  db.chief = a().me.id
  for (const l of db.lots) if (l.kind !== 'hotel') db.policy = { ...db.policy, [l.kind]: 0 }
  for (const x of db.users) x.policy = { ...x.policy }
  db.tax = 1000
  now = Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 1) - 7 * 3600e3 + 1000
  gm()
  assert.equal(db.history[0].salary, pay)
  assert.equal(db.history[0].fund, 1000 - pay)
}
{
  // An auction without bids comes back after an hour, one that is won only after the seven days.
  const HOUR = 3600e3, hotels = () => gm().lots.filter((l) => l.kind === 'hotel'), sale = (id) => gm().listings.find((x) => x.lot === id)
  const calls = () => db.chat.filter((m) => /Mở đấu giá/.test(m.msg))
  db.lots.filter((l) => l.kind === 'hotel').forEach((l) => { if (l.owner) l.end = now })
  now += 1000; gm(); now += 1000
  for (const l of hotels()) if (sale(l.id)) now = Math.max(now, sale(l.id).end + 1)
  gm()
  const [l] = hotels().filter((v) => !v.owner && !v.listing)
  assert(l.retry > now && l.retry <= now + HOUR)
  assert.throws(() => a('gmHotel', { id: l.id }), /GM/)
  const before = db.airSeq
  gm('gmHotel', { id: l.id })
  gm()
  assert(sale(l.id), 'the GM opens it at once')
  assert(!hotels().find((v) => v.id === l.id).retry)
  assert(db.airSeq > before && calls().length, 'and the loudspeaker calls')
  assert.throws(() => gm('gmHotel', { id: l.id }), /đang mở/)
  gm('config', { cfg: { ...gm().cfg, start: 9000 } })
  const buyer = join('Khách mua')
  buyer('rent', { id: 6, room: 0, days: 1, version: buyer().lots.find((v) => v.id === 6)?.version })
  buyer('trade', { id: sale(l.id).id, action: 'bid', price: sale(l.id).price })
  now = sale(l.id).end + 1
  assert.equal(hotels().find((v) => v.id === l.id).owner, buyer().me.id)
  assert.throws(() => gm('gmHotel', { id: l.id }), /kinh doanh/)
  now += 6 * 24 * HOUR
  assert(!sale(l.id), 'no auction while it is run by the winner')
  now += 24 * HOUR
  gm()
  assert(sale(l.id), 'open again when the seven days are over')
}
{
  // Only a home with an owner can be walked into.
  const homes = gm().lots.filter((l) => ['house', 'villa'].includes(l.kind)), area = (n) => { a('move', { area: n, x: 400, y: 250 }); return db.users.find((u) => u.id === a().me.id).area }
  const taken = homes.find((l) => l.owner) || homes[0], free = homes.find((l) => !l.owner)
  db.lots.find((l) => l.id === taken.id).owner ||= a().me.id
  area(9)
  assert.equal(area(100 + free.id), 9)
  assert.equal(area(100 + taken.id), 100 + taken.id)
  assert.equal(area(9), 9)
  assert.equal(area(99999), 9)
}
console.log('Estate buyback, budget margin, leases, furniture and auctions OK')
