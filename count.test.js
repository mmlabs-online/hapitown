// Several at once: buying, throwing and taking from the junk yard's shelf.
const assert = require('node:assert/strict')
const R = require('./rules')
const real = Date.now
let now = Date.parse('2026-07-01T12:00:00+07:00')
Date.now = () => now
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => { now += 1000; return api({ token, a, ...args }) }, { id, user: () => db.users.find((u) => u.id === id) })
}
try {
  const an = join('An'), ba = join('Ba')
  for (const who of [an, ba]) {
    who.user().coins = 100000
    const l = who().lots.find((l) => l.kind === 'public')
    who('rent', { id: l.id, version: l.version, room: 0, days: 9 })
  }
  const at = ({ x, y }, who = an) => Object.assign(who.user(), { area: 9, x, y })
  const have = (who, k) => who.user().items.filter((o) => o.k === k)

  // Clothes by the dozen, and nothing half done when the purse is too small.
  const hat = R.goods.hat[2]
  let coins = an.user().coins
  an('buy', { key: 'hat', price: hat, count: 12 })
  assert.deepEqual([have(an, 'hat').length, coins - an.user().coins], [12, hat * 12])
  for (const count of [0, -1, 1.5, 101, '3']) assert.throws(() => an('buy', { key: 'hat', price: hat, count }))
  an.user().coins = hat * 3 - 1
  assert.throws(() => an('buy', { key: 'hat', price: hat, count: 3 }))
  assert.deepEqual([have(an, 'hat').length, an.user().coins], [12, hat * 3 - 1])
  an.user().coins = 100000

  // Furniture.
  const [, fan] = R.supplies.fan
  at(R.supplier)
  coins = an.user().coins
  an('supplyBuy', { key: 'fan', price: fan, count: 4 })
  assert.deepEqual([have(an, 'fan').length, coins - an.user().coins], [4, fan * 4])
  assert.throws(() => an('supplyBuy', { key: 'fan', price: fan, count: 101 }))

  // A handful lands inside the fence, also from the corner, and a throw has its limit.
  const { plaza } = require('./square')
  for (const spot of [{ x: plaza.left, y: plaza.bottom - 25 }, { x: 800, y: 600 }]) {
    at(spot)
    const before = db.drops.length, [first] = have(an, 'hat')
    an('drop', { id: first.id, place: 'ground', confirm: true, count: 5 })
    const fresh = db.drops.slice(before)
    assert.equal(fresh.length, 5)
    assert.equal(new Set(fresh.map((d) => d.o.id)).size, 5)
    assert(fresh.every((d) => d.x >= plaza.left && d.x <= plaza.right && d.y >= plaza.top && d.y <= plaza.bottom))
    assert.equal(new Set(fresh.map((d) => d.x + '/' + d.y)).size > 1, true)
    assert(fresh.every((d) => !an.user().items.includes(d.o)))
  }
  assert.equal(have(an, 'hat').length, 2)
  assert.throws(() => an('drop', { id: have(an, 'hat')[0].id, place: 'ground', confirm: true, count: 3 }), /Không đủ/)
  an('buy', { key: 'hat', price: hat, count: R.throwMax })
  assert.throws(() => an('drop', { id: have(an, 'hat')[0].id, place: 'ground', confirm: true, count: R.throwMax + 1 }))

  // Sold together, taken back together by somebody else.
  at(R.depot)
  an('depotSell', { id: have(an, 'hat')[0].id, price: R.depotQuote({ k: 'hat', grade: 0 }, db.cfg).offer, confirm: true, count: 6 })
  at(R.depot, ba)
  const [entry] = ba().depot, price = R.depotPrice(entry, [], db.cfg), left = db.depot.length
  coins = ba.user().coins
  assert.throws(() => ba('depotBuy', { id: entry.id, price, count: 7 }), /không còn đủ/)
  assert.deepEqual([db.depot.length, ba.user().coins], [left, coins])
  ba('depotBuy', { id: entry.id, price, count: 4 })
  assert.deepEqual([have(ba, 'hat').length, coins - ba.user().coins, db.depot.length], [4, price * 4, left - 4])
  console.log('Buying, throwing and taking several at once OK')
} finally {
  Date.now = real
}
