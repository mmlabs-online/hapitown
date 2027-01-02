// The festival square and the shared garden: turns, occasions, steps for the whole town, beds, watering and harvest.
const assert = require('node:assert/strict')
const C = require('./commons'), R = require('./rules'), real = Date.now
const HOUR = 3600000, at = (s) => Date.parse(s + 'T12:00:00+07:00')
// Every occasion has its things and steps, and the calendar picks it.
for (const v of Object.values(C.themes)) assert(v.gifts.length === 5 && v.goals.length === C.STEPS && R.goods[v.treat])
for (const [day, key, market] of [['2026-12-24', 'noel', false], ['2027-02-06', 'tet', false], ['2026-09-20', 'moon', false], ['2026-10-31', 'ween', false], ['2026-07-01', 'picnic', false], ['2026-07-03', 'picnic', false], ['2026-07-04', 'picnic', true], ['2026-07-05', 'picnic', true], ['2026-07-06', 'picnic', false]]) {
  const v = C.occasion(at(day))
  assert.deepEqual([v.key, v.market], [key, market], day)
}
assert.equal(C.occasion(at('2026-06-29')).id, C.occasion(at('2026-07-05')).id)
assert.notEqual(C.occasion(at('2026-07-05')).id, C.occasion(at('2026-07-06')).id)
// The GM may open another occasion.
assert.equal(C.occasion(at('2026-07-01'), { key: Object.keys(require('./seasons').shows).find((k) => require('./seasons').shows[k].guest === 'moon'), start: 1 }).key, 'moon')

let now = at('2026-07-01')
Date.now = () => now
try {
  let db
  const api = require('./live')(null, (s) => (db = s), 'k')
  const join = (name) => {
    const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
    const who = (a = 'poll', args = {}) => { now += 1000; return api({ token, a, ...args }) }
    return Object.assign(who, { id, user: () => db.users.find((u) => u.id === id) })
  }
  const town = ['An', 'Ba', 'Chi', 'Dung', 'Em', 'Phuc'].map(join), [an, ba, chi] = town
  town.forEach((who) => {
    who.user().coins = 100000
    const l = who().lots.find((v) => v.kind === 'house' && !v.owner && v.sale > 0)
    who('buyHome', { id: l.id, version: l.version })
  })
  const go = (area) => town.forEach((who) => { who.user().area = area })
  const id = () => C.occasion(now).id, give = (who, kind = 0) => who('festivalGive', { id: id(), kind })
  go(9)
  assert.throws(() => give(an), /Quảng trường/)
  go(28)
  for (const kind of [-1, 5, 1.5, '1', null]) assert.throws(() => give(an, kind))
  assert.throws(() => an('festivalGive', { id: 'noel:1', kind: 0 }), /dịp mới/)
  const purse = an.user().coins
  give(an, 2)
  assert.equal(an.user().coins, purse + R.defaults.festivalWage)
  assert.throws(() => give(an), /đã góp/)
  assert.deepEqual(an().festival.items, [[an.id, 2]])
  for (const who of town.slice(1, 4)) give(who)
  const before = ba.user().coins
  // The fifth thing reaches the first step: everybody who gave is paid, the sixth resident comes later and is paid too.
  give(town[4])
  assert.equal(ba.user().coins, before + R.defaults.festivalPrize)
  assert.equal(an.user().inbox.filter((m) => m.text.includes('Đủ món khai tiệc')).length, 1)
  const late = town[5].user().coins
  give(town[5])
  assert.equal(town[5].user().coins, late + R.defaults.festivalPrize + R.defaults.festivalWage)
  assert.equal(ba.user().coins, before + R.defaults.festivalPrize)
  // The last step adds the treat, once. More things than the square can show are still counted.
  db.cfg.festivalTurns = 100
  for (let i = 0; i < 45; i++) give(an, i % 5)
  const has = (who) => [...who.user().items, ...(who.user().pending || [])].filter((o) => o.k === 'melon').length
  assert.deepEqual([has(an), has(ba), db.festival.count, db.festival.items.length], [1, 1, 51, 40])
  assert.equal(ba.user().coins, before + 6 * R.defaults.festivalPrize)
  // A new week starts empty.
  now += 7 * 24 * HOUR
  an(); go(28)
  give(an)
  assert.equal(db.festival.count, 1)

  // ---- the garden
  assert.throws(() => an('gardenSow', { k: 'carrot' }), /Vườn chung/)
  go(29)
  for (const k of ['constructor', '', 'rice', undefined]) assert.throws(() => an('gardenSow', { k }), /hạt/)
  assert.throws(() => an('gardenPick'), /trống/)
  assert.throws(() => ba('gardenWater', { id: an.id }), /trống/)
  let coins = an.user().coins
  an('gardenSow', { k: 'carrot' })
  assert.equal(an.user().coins, coins - C.crops.carrot.seed)
  assert.throws(() => an('gardenSow', { k: 'corn' }), /đang có cây/)
  assert.throws(() => an('gardenPick'), /chưa chín/)
  const bed = db.garden[an.id], long = C.ready(bed, db.cfg) - bed.at
  an('gardenWater', { id: an.id })
  assert.equal(an.user().coins, coins - C.crops.carrot.seed)
  coins = ba.user().coins
  ba('gardenWater', { id: an.id })
  assert.equal(ba.user().coins, coins + R.defaults.gardenWage)
  assert.throws(() => ba('gardenWater', { id: an.id }), /đã tưới/)
  assert(Math.abs(C.ready(bed, db.cfg) - bed.at - long * .9) < 2)
  assert.equal(ba().turns.garden, R.defaults.gardenTurns - 1)
  bed.drops = C.MOST
  assert.throws(() => chi('gardenWater', { id: an.id }), /đủ nước/)
  assert.deepEqual([C.stage(bed, bed.at, db.cfg), C.stage(bed, C.ready(bed, db.cfg) - 1, db.cfg), C.stage(bed, C.ready(bed, db.cfg), db.cfg)], [0, 1, 2])
  now = C.ready(bed, db.cfg); go(29)
  assert.throws(() => chi('gardenWater', { id: an.id }), /chín/)
  coins = an.user().coins
  an('gardenPick')
  assert.equal(an.user().coins, coins + C.gain('carrot', db.cfg))
  assert.equal(db.garden[an.id], undefined)
  // Flowers come as flowers.
  an('gardenSow', { k: 'rose' })
  now += 40 * HOUR; go(29)
  an('gardenPick')
  assert([...an.user().items, ...(an.user().pending || [])].some((o) => o.k === 'rose'))
  console.log('Commons: occasions, steps, garden beds and watering OK')
} finally {
  Date.now = real
}
