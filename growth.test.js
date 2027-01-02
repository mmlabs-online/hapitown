// Features that came out of the six-month playtest: depot prices, renewals, Sunday draw, home swap, bag growth.
const assert = require('node:assert/strict')
const R = require('./rules')
const real = Date.now
let now = Date.parse('2026-07-01T08:00:00+07:00')
Date.now = () => now
const HOUR = 3600000
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
const pass = (hours, keep = []) => {
  for (let i = 0; i < hours * 60; i++) {
    now += 60000
    api.settle()
    if (i % 60 === 0) for (const who of keep) who()
  }
}
const total = () => db.users.reduce((n, u) => n + u.coins, 0)
try {
  const an = join('An'), binh = join('Bình')
  an('gmLogin', { key: 'k' })
  const give = (who, coins) => an('gmEdit', { id: who.id, coins, previousCoins: who().me.coins })
  const publicHome = (who) => who().lots.find((l) => l.kind === 'public')
  const rent = (who, days = 1) => who('rent', { id: publicHome(who).id, version: publicHome(who).version, room: 0, days })

  // Depot: a super-rare item and a medal no longer pay for a home.
  for (const k of R.relics) assert.equal(R.depotQuote({ k, grade: 5 }, R.defaults).offer, 160)
  assert.deepEqual([0, 1, 2, 3].map((grade) => R.depotQuote({ k: 'medal', grade }, R.defaults).offer), [12, 18, 24, 36])

  // Renewal: off by default, day by day when on, stops when the purse, the owner's price or the tenant is gone.
  rent(an); rent(binh)
  give(an, 500); give(binh, 7) // After the welcome gift for the first room.
  an('autoRent', { on: true }); binh('autoRent', { on: true })
  const rate = 5
  assert.equal(binh().me.coins, 12 - rate)
  pass(25, [an, binh])
  assert.equal(an().level, 'resident')
  assert.equal(binh().me.coins, 12 - 2 * rate)
  pass(24, [an, binh])
  assert.equal(an().level, 'resident')
  assert.equal(binh().level, 'shelter')
  assert.equal(binh().me.coins, 2)
  // Weekly prizes would hide what the rent takes.
  Object.assign(db.cfg, { race1: 0, race2: 0, race3: 0 })
  const before = an().me.coins
  pass(24 * 6)
  assert.equal(an.user().coins, before - 3 * rate) // Three days away, then the room is given up.
  assert.throws(() => an('autoRent', { on: 'x' }))

  // Bag growth: each step doubles, the room is really there. After five steps the price stays and the room ends at 200.
  give(an, 60000); rent(an)
  const price = (n) => R.bagPrice(n, db.cfg)
  assert.throws(() => an('bagGrow', { bag: 0, price: 1 }), /Giá nới túi/)
  for (const bag of [-1, 6, 1.5, '0', '__proto__']) assert.throws(() => an('bagGrow', { bag, price: price(0) }))
  let steps = 0
  for (let n = 0; R.bagMore(n, 0, db.cfg); n++) {
    steps++
    const coins = an().me.coins
    an('bagGrow', { bag: 0, price: price(n) })
    assert.equal(coins - an().me.coins, 100 * 2 ** Math.min(n, 4))
  }
  assert.throws(() => an('bagGrow', { bag: 0, price: price(steps) }), /hết cỡ/)
  assert(steps > R.bagSteps)
  assert.equal(an().me.bagLimits[0], R.bagMax)
  // Every part can reach 200, never shrinks on the way, and a larger setting of the town is kept.
  R.capacityKeys.forEach((k, i) => {
    let n = 0
    while (R.bagMore(n, i, R.defaults)) assert(R.bagMore(n++, i, R.defaults) > 0 && n < 30)
    assert.equal(R.bagLimit({ bagLevels: Array(6).fill(n) }, i, R.defaults), 200, k)
    assert.equal(R.bagLimit({}, i, { ...R.defaults, [k]: 300 }), 300)
  })
  // Cakes that differ in quality each take a place of their own.
  const room = an().me.bagLimits[0] - an().me.usage[0]
  const bag = db.users.find((u) => u.id === an.id).items
  for (let i = 0; i < room; i++) bag.push({ id: 5e6 + i, k: 'cake', grade: 100 + i })
  assert.equal(an().me.usage[0], an().me.bagLimits[0])
  assert.throws(() => an('buy', { key: 'cake', price: 2 }), /Túi/)
  assert.equal(binh().me.bagLimits[0], db.cfg.stuffLimit)

  // Swap: pays the difference, keeps the furniture in place, books the margin for the town.
  an('flat', { tower: 1, price: db.cfg.flat })
  const flat = an().lots.find((l) => l.owner === an.id)
  an('move', { area: 9, x: R.supplier.x - 45, y: R.supplier.y + 8 })
  const fan = an('supplyBuy', { key: 'fan', price: R.supplies.fan[1] }).me.items.find((o) => o.k === 'fan')
  an('arrange', { lot: flat.id, items: [[fan.id, 3, 2, 1]] })
  const house = an().lots.find((l) => l.kind === 'house' && l.sale > 0)
  const more = house.sale - R.homeQuote('flat', db.cfg).offer
  const swap = { id: house.id, version: house.version, price: more, confirm: true }
  assert.throws(() => an('swapHome', { ...swap, confirm: undefined }), /xác nhận/)
  assert.throws(() => an('swapHome', { ...swap, price: more - 1 }), /Số tem bù/)
  give(binh, 5000); rent(binh)
  assert.throws(() => binh('swapHome', swap), /sở hữu/)
  const [coins, tax] = [an().me.coins, db.tax]
  an('swapHome', swap)
  assert.equal(coins - an().me.coins, more)
  assert.equal(db.tax - tax, R.homeQuote('flat', db.cfg).margin)
  assert.deepEqual(an.user().items.find((o) => o.id === fan.id).placed, [3, 2, 1])
  assert.deepEqual(db.lots.filter((l) => l.owner === an.id).map((l) => l.id), [house.id])
  assert(db.lots.find((l) => l.id === flat.id).sale > 0)
  const other = an().lots.find((l) => l.kind === 'house' && l.sale > 0)
  const villa = an().lots.find((l) => l.kind === 'villa' && l.sale > 0)
  assert.throws(() => an('swapHome', { id: villa.id, version: villa.version, price: 5, confirm: true }), /Số tem bù/)
  give(an, 10)
  const gap = other.sale - R.homeQuote('house', db.cfg).offer
  assert.throws(() => an('swapHome', { id: other.id, version: other.version, price: gap, confirm: true }), /chưa đủ/)
  assert.equal(an().lots.find((l) => l.owner === an.id).id, house.id)

  // A buyer who saw another price is refused.
  const tea = binh('buy', { key: 'tea', price: R.goods.tea[2] }).me.items.find((o) => o.k === 'tea')
  binh('sell', { id: tea.id, price: 9, minutes: 0 })
  const chi = join('Chi')
  rent(chi)
  const sale = chi().listings.find((e) => e.o?.id === tea.id)
  assert.throws(() => chi('trade', { id: sale.id, action: 'buy', price: 6 }), /Giá đã thay đổi/)
  chi('trade', { id: sale.id, action: 'buy', price: 9 })

  // Sunday always has a winner when enough residents bought, other days stay a free draw.
  let sundays = 0, alone = 0
  for (let d = 0; d < 21; d++) {
    db.election = null // Voting days would hold everybody up.
    // One buyer alone would only be collecting the fund, so the last week is a free draw.
    binh('lotto', { price: db.cfg.ticket, count: 1, number: '123' })
    if (d < 14) for (const who of [an, chi]) db.tickets.push({ ...db.tickets[0], id: who.id })
    const sum = total()
    pass(24, [binh])
    const draw = db.results[0]
    if (R.isSunday(draw.date)) {
      sundays++
      if (d >= 14) { alone += draw.number === '123'; continue }
      assert.equal(draw.number, '123')
      assert.equal(draw.count, 3)
      assert(total() > sum)
    }
  }
  assert.equal(sundays, 3)
  assert(alone <= 1)

  // An odd wedding gift is shared without losing a stamp.
  const sum = total()
  db.weddings.push({ id: 999, ids: [an.id, binh.id], guests: [], cards: [], total: 5, end: now })
  pass(0.1)
  assert.equal(total() - sum, 5)
  console.log('Depot, renewal, bag growth, home swap, Sunday draw OK')
} finally {
  Date.now = real
}
