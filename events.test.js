const assert = require('node:assert/strict')
const E = require('./events')
const T = require('./trips')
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
  // Every trip has three games, and at least one that no other guest has or one in its own shape.
  assert.equal(new Set(h.stages).size, 3)
  for (const k of h.stages) assert(T.games[k] && E.game(h, k).name && E.game(h, k).tip)
}
assert.equal(new Set(E.hosts.map((h) => h.stages.join())).size, E.hosts.length)
assert.deepEqual(Object.keys(T.games).filter((k) => !E.hosts.some((h) => h.stages.includes(k))), [])
// Every game can be played to three stars, and doing nothing earns none.
for (const h of E.hosts)
  for (const kind of h.stages)
    for (let seed = 1; seed < 60; seed++) {
      const log = T.ideal[kind](seed, h.key)
      assert(T.valid(log), kind)
      assert.equal(T.score(kind, seed, log, h.key), 3, kind + ' ' + seed)
      const goals = T.goals(kind, seed, h.key)
      assert(goals.length === 3 && goals[0] > 0 && goals[0] < goals[1] && goals[1] < goals[2], kind + goals)
      if (kind !== 'kite') assert.equal(T.score(kind, seed, [], h.key), 0, kind)
      // What was scored by a moment never depends on later moves.
      if (kind !== 'deliver') { const half = log.filter((m) => m[0] <= 9000); assert.equal(T.play(kind, seed, log, 9000, h.key).points, T.play(kind, seed, half, 9000, h.key).points) }
    }
// Runners always have a free lane.
for (let seed = 1; seed < 60; seed++) {
  const bad = {}
  for (const o of T.rows(seed)) if (o.kind === 'bad') bad[o.row] = (bad[o.row] || 0) + 1
  assert(Object.values(bad).every((n) => n < 3))
}
// Pressing everything at once is no way to win.
const mash = (n, gap, top) => Array.from({ length: Math.min(600, Math.floor(30000 / gap)) }, (_, i) => [300 + i * gap, i % top])
assert.equal(T.score('deliver', 7, mash(1, 330, 1)), 0)
assert.equal(T.score('beat', 7, mash(4, 60, 4)), 0)
assert.equal(T.score('order', 7, mash(6, 60, 6)), 0)
assert.equal(T.play('bells', 7, mash(5, 200, 5)).wrong, 3)
for (const k of Object.keys(T.games)) T.play(k, 3, [[5, 199999], [6, 77777], [7, 0]], Infinity, 'tet')
for (const bad of [null, {}, [[1]], [[1, -1]], [[5, 1], [4, 1]], [[1.5, 1]], Array(601).fill([1, 1])]) assert(!T.valid(bad))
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
    const log = T.ideal[kind](E.seedOf(round), 'noel')
    assert.throws(() => a('eventStage', { id: round.id, stage: i, log }), /chưa kết thúc/)
    assert.throws(() => a('eventStage', { id: round.id, stage: i + 1, log }), /đã kết thúc/)
    now += 50000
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
