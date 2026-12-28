const assert = require('node:assert/strict')
const E = require('./events')
const R = require('./rules')
const create = require('./live')
const real = Date.now
const time = (date, clock = '09:00:00') => Date.parse(date + 'T' + clock + '+07:00')
let now
// Who visits on which day, both edges included.
for (const [date, key] of [
  ['2026-12-14', undefined], ['2026-12-15', 'noel'], ['2026-12-26', 'noel'], ['2027-01-05', 'noel'], ['2027-01-06', undefined],
  ['2027-01-30', 'tet'], ['2027-02-06', 'tet'], ['2027-02-12', 'tet'], ['2027-02-13', undefined],
  ['2026-09-18', 'moon'], ['2026-09-26', 'moon'], ['2026-09-27', undefined], ['2026-10-31', 'ween'], ['2026-07-01', undefined],
  ['2026-05-31', undefined], ['2026-06-01', 'cream'], ['2026-06-21', 'cream'], ['2026-06-22', undefined],
])
  assert.equal(E.host(time(date))?.key, key, date)
assert.equal(E.host(time('2026-12-31')).id, E.host(time('2027-01-02')).id)
for (const h of E.hosts) {
  assert(R.goods[h.prize] && h.pieces.length >= 6 && new Set(h.pieces.map((v) => v[0])).size === h.pieces.length)
  for (const k of h.stages) assert(E.games[k] && E.game(h, k).name && E.game(h, k).goals.length === 3)
}
// Every game can be played to three stars, and doing nothing earns none.
function perfect(kind, seed, count) {
  if (kind === 'catch') {
    const drops = E.deal(seed)
    return drops.map((d) => [d.at + E.fall - 200, d.coal ? (d.x > 160 ? 18 : 302) : d.x])
  }
  if (kind === 'pairs') {
    const table = E.cards(seed, count), log = []
    table.forEach((k, i) => { const j = table.indexOf(k, i + 1); if (j > 0) log.push([log.length * 400, i], [log.length * 400 + 400, j]) })
    return log
  }
  const log = [], filled = new Set()
  for (let ms = 0; ms < E.dropTime && filled.size < 5; ms += 10) {
    const i = E.chimneys.findIndex((c) => Math.abs(c - E.sleigh(ms).x) <= 6)
    if (i >= 0 && !filled.has(i) && ms > (log.at(-1)?.[0] ?? -999) + 400) { filled.add(i); log.push([ms, 0]) }
  }
  return log
}
for (let seed = 1; seed < 200; seed++) {
  assert.equal(E.score('catch', seed, 16, perfect('catch', seed)), 3, 'catch ' + seed)
  for (const n of [8, 16]) assert.equal(E.score('pairs', seed, n, perfect('pairs', seed, n)), 3)
}
assert.equal(E.score('drop', 1, 16, perfect('drop', 1)), 3)
for (const k of ['pairs', 'drop']) assert.equal(E.score(k, 5, 16, []), 0)
for (const bad of [null, {}, [[1]], [[1, -1]], [[5, 1], [4, 1]], [[1.5, 1]], Array(601).fill([1, 1])]) assert(!E.valid(bad))
try {
  Date.now = () => now
  now = time('2026-12-26')
  let db
  const api = create(null, (s) => (db = s), 'key')
  const { token } = api({ a: 'join', birth: '1999-03-03', name: 'An' }).me
  const a = (action = 'poll', b = {}) => api({ a: action, token, ...b })
  assert.throws(() => api({ a: 'join', birth: '1999-03-03', name: 'Ông già Noel' }))
  const rent = () => a('rent', { id: 6, version: a().lots.find((l) => l.id === 6).version, room: 0, days: 4 })
  rent()
  assert.throws(() => a('eventGift'), /Hãy đến gặp/)
  const near = () => a('move', { area: 9, x: E.spot.atX, y: E.spot.atY })
  near()
  const count = (v) => Object.values(v.me.event.have).reduce((x, y) => x + y, 0)
  let coins = a().me.coins
  let v = a('eventGift')
  assert.equal(v.me.coins, coins + v.cfg.eventGift)
  assert.equal(count(v), 1)
  assert.equal(v.eventResult.got.length, 1)
  assert.throws(() => a('eventGift'), /đã nhận quà/)
  assert.throws(() => a('eventReward'), /chưa đủ/)
  // A whole trip.
  const left = v.turns.event
  v = a('eventStart')
  assert.equal(v.turns.event, left - 1)
  assert.throws(() => a('eventStart'), /dở/)
  coins = v.me.coins
  for (const [i, kind] of E.hosts[0].stages.entries()) {
    const round = a().me.event.round
    const log = perfect(kind, E.seedOf(round), 16)
    assert.throws(() => a('eventStage', { id: round.id, stage: i, log }), /chưa kết thúc/)
    assert.throws(() => a('eventStage', { id: round.id, stage: i + 1, log }), /đã kết thúc/)
    now += 30000
    v = a('eventStage', { id: round.id, stage: i, log })
    assert.equal(v.eventResult.stars, 3)
  }
  assert.equal(v.me.coins, coins + 9 * v.cfg.eventStar)
  assert.equal(count(v), 3)
  assert(!v.me.event.round)
  // Swapping spares, finishing the set, and one reward only.
  const me = db.users.find((u) => u.name === 'An')
  me.event.have = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i, 1]))
  assert.throws(() => a('eventSwap', { piece: 15 }), /món dư/)
  me.event.have[0] = 3
  me.event.have[1] = 2
  assert.throws(() => a('eventSwap', { piece: 2 }), /đã có/)
  v = a('eventSwap', { piece: 15 })
  assert.equal(count(v), 16)
  assert(Object.values(v.me.event.have).every((n) => n === 1))
  coins = v.me.coins
  v = a('eventReward')
  assert.equal(v.me.coins, coins + v.cfg.eventSet)
  assert(v.me.items.some((o) => o.k === 'santaHat'))
  assert(v.me.awards['Treo tất đầu giường'])
  assert.throws(() => a('eventReward'), /đã nhận thưởng/)
  // A new day gives a new gift; after the holiday the guest is gone.
  now = time('2026-12-27')
  a(); near()
  assert.equal(a('eventGift').me.event.gift, a().date)
  now = time('2027-01-10')
  rent(); near()
  assert.throws(() => a('eventGift'), /rời phố/)
} finally {
  Date.now = real
}
console.log('Holiday guests, games, collections and rewards OK')
