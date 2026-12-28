const assert = require('node:assert/strict')
const create = require('./live')
const R = require('./rules')
let now = Date.parse('2026-12-20T08:00:00+07:00'),
  db
Date.now = () => now
const api = create(null, (s) => (db = s), 'key')
const token = {}
for (const name of ['Mai', 'Lan']) token[name] = api({ a: 'join', birth: '1999-03-03', name }).me.token
const act = (who, a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token: token[who], ...args })))
const [mai, lan] = db.users
mai.coins = lan.coins = 100000
for (const who of ['Mai', 'Lan']) act(who, 'rent', { id: 6, room: 0, days: 30, version: act(who).lots.find((l) => l.id === 6).version })
const cakes = (u) => u.items.filter((o) => o.k === 'cake')

// Buying several costs exactly that many times the price.
const price = R.goods.cake[2]
const before = mai.coins
act('Mai', 'buy', { key: 'cake', price, count: 12 })
assert.equal(cakes(mai).length, 12)
assert.equal(mai.coins, before - 12 * price)
assert.equal(new Set(mai.items.map((o) => o.id)).size, mai.items.length)
for (const count of [0, -1, 1.5, 101, '2']) assert.throws(() => act('Mai', 'buy', { key: 'cake', price, count }))
// A pile takes one place however tall it is, so a full bag still takes more of the same but nothing new.
const usage = () => act('Mai', 'poll').me.usage[0]
const full = usage()
db.cfg[R.capacityKeys[0]] = full
mai.coins += 1000
act('Mai', 'buy', { key: 'cake', price, count: 100 })
assert.equal(cakes(mai).length, 112)
assert.equal(usage(), full)
assert.throws(() => act('Mai', 'buy', { key: 'apple', price: R.goods.apple[2], count: 2 }), /không đủ chỗ/)
// Past pileMax a second place is needed.
const spare = cakes(mai)[0]
for (let i = 112; i < R.pileMax; i++) mai.items.push({ ...spare, id: 1e7 + i })
assert.equal(usage(), full)
assert.throws(() => act('Mai', 'buy', { key: 'cake', price }), /đầy|đủ chỗ/)
db.cfg[R.capacityKeys[0]] = 20
const kept = new Set(cakes(mai).slice(0, 12))
mai.items = mai.items.filter((o) => o.k !== 'cake' || kept.has(o))
assert.equal(cakes(mai).length, 12)

// Eating, throwing away and giving only touch items that are exactly alike.
const minutes = R.snacks.cake
act('Mai', 'eat', { id: cakes(mai)[0].id, count: 3 })
assert.equal(mai.snack, now + 3 * minutes * 60000)
assert.equal(cakes(mai).length, 9)
cakes(mai)[8].grade = 1
assert.throws(() => act('Mai', 'destroy', { id: cakes(mai)[0].id, confirm: true, count: 9 }), /Không đủ/)
act('Mai', 'destroy', { id: cakes(mai)[0].id, confirm: true, count: 2 })
assert.equal(cakes(mai).length, 7)
act('Mai', 'send', { id: cakes(mai)[0].id, to: lan.id, amount: 5, count: 4 })
assert.equal(cakes(mai).length, 3)
assert.equal(cakes(lan).length, 4)
const lanCakes = cakes(lan)
db.cfg[R.capacityKeys[0]] = 1
lan.items = [...lan.items.filter((o) => o.k !== 'cake'), { ...lanCakes[0], id: 9e6, k: 'apple' }]
assert.throws(() => act('Mai', 'send', { id: cakes(mai)[0].id, to: lan.id, count: 2 }), /không đủ chỗ/)
lan.items = [...lan.items.filter((o) => o.id !== 9e6), ...lanCakes]
db.cfg[R.capacityKeys[0]] = 40

// The depot pays for each and shelves each one.
Object.assign(lan, { area: 9, x: R.depot.x, y: R.depot.atY ?? R.depot.y })
const coins = lan.coins
const quote = R.depotQuote(cakes(lan)[0], db.cfg)
act('Lan', 'depotSell', { id: cakes(lan)[0].id, price: quote.offer, confirm: true, count: 4 })
assert.equal(lan.coins, coins + 4 * quote.offer)
assert.equal(db.depot.length, 4)
assert.equal(cakes(lan).length, 0)

// Tonics do not add up, so only one goes down at a time.
const tonic = R.tonics[0]
act('Mai', 'buy', { key: tonic, price: R.goods[tonic][2], count: 2 })
const bottle = mai.items.find((o) => o.k === tonic)
assert.throws(() => act('Mai', 'eat', { id: bottle.id, count: 2 }), /một bình/)
act('Mai', 'eat', { id: bottle.id })
console.log('stack ok')
