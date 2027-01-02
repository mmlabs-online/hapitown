const assert = require('node:assert/strict')
const create = require('./live')
const S = require('./seasons')
const R = require('./rules')
const C = require('./center')
// A very good player.
function moves(key, seed) {
  if (key === 'mai') return C.pops(seed).filter((o) => o.kind !== 'bad').map((o) => [o.at + 60, o.hook])
  const log = []
  if (key === 'pool') {
    for (let ms = 400; ms < C.games.pool.time; ms += 300) {
      const taken = C.play(key, seed, log).taken
      const i = C.swimmers(seed).findIndex((o, n) => o.kind !== 'bad' && !taken.has(n) && C.swim(o, ms) && C.swim(o, ms).x > 0)
      const at = i >= 0 && C.swim(C.swimmers(seed)[i], ms)
      if (at) log.push([ms, Math.round(at.x), Math.round(at.y)])
    }
  } else
    for (let ms = 300; ms < C.games[key].time; ms += 10) {
      const v = C.play(key, seed, log, ms)
      if (key === 'fire') { const i = v.plates.findIndex((p) => p.heat >= 1.02); if (i >= 0) log.push([ms, i]) }
      else if (ms > v.from + 200 && log.length < 24 && Math.abs(C.swing(seed, v.tower.length, ms - v.from) - v.tower[v.tower.length - 1].x) < 2.5) log.push([ms])
    }
  return log
}
const real = Date.now
let now
const time = (date, clock = '11:00:00') => Date.parse(date + 'T' + clock + '+07:00')
function start(date, clock) {
  now = time(date, clock)
  let db, api
  const restart = () => (api = create(db && JSON.parse(JSON.stringify(db)), (s) => (db = s), 'key'))
  restart()
  const { token } = api({ a: 'join', birth: '1999-03-03', name: 'An' }).me
  const a = (action = 'poll', b = {}) => api({ a: action, token, ...b })
  a('rent', { id: 6, version: a().lots.find((l) => l.id === 6).version, room: 0, days: 4 })
  assert.throws(() => a('seasonStart', { key: S.center(now) }), /giữa sân/)
  a('move', { area: 9, x: 800, y: 504 })
  return { a, restart }
}
try {
  Date.now = () => now
  for (const [date, name] of [
    ['2025-01-29', 'Tết Nguyên đán'],
    ['2026-02-17', 'Tết Nguyên đán'],
    ['2026-04-26', 'Giỗ Tổ Hùng Vương'],
    ['2026-09-25', 'Tết Trung thu'],
    ['2026-10-31', 'Halloween'],
    ['2027-02-06', 'Tết Nguyên đán'],
  ])
    assert(
      S.today(time(date)).some((e) => e.name === name),
      date,
    )
  for (let year = 2000; year <= 2100; year++)
    for (const event of S.calendar(year)) {
      assert(Number.isInteger(event.start))
      assert(R.goods[event.item])
      assert.equal(new Date(event.start * 86400000).getUTCFullYear(), year)
    }
  for (const [date, hour, key] of [
    ['2026-02-17', '09', 'mai'],
    ['2026-06-01', '12', 'pool'],
    ['2026-09-25', '21', 'fire'],
    ['2026-12-24', '14', 'pine'],
  ]) {
    const { a, restart } = start(date, hour + ':00:00')
    assert.equal(S.center(now), key)
    const event = S.today(now)[0]
    assert.equal(a().chat.filter((x) => x.airId && x.msg.includes(event.name)).length, 1)
    const before = a().me.coins
    const claim = a('festival', { start: event.start })
    assert.equal(claim.me.coins, before + claim.cfg.festivalGift)
    assert(claim.me.items.some((o) => o.k === event.item))
    assert.throws(() => a('festival', { start: event.start }), /đã nhận/)
    assert.throws(() => a('festival', { start: event.start - 10 }))
    const left = a().turns.well
    assert.throws(() => a('well'))
    assert.throws(() => a('seasonStart', { key: 'well' }))
    const round = a('seasonStart', { key }).me.seasonRound
    assert.throws(() => a('seasonStart', { key }))
    assert.equal(a().turns.well, left - 1)
    const play = (args) => a('seasonPlay', { id: round.id, at: now, ...args })
    restart()
    assert.equal(a().chat.filter((x) => x.airId && x.msg.includes(event.name)).length, 1)
    const balance = a().me.coins
    // The town plays the moves again: a perfect round is three stars, an empty one is nothing.
    const { time } = C.games[key]
    const log = moves(key, round.seed)
    assert.throws(() => play({ log }), /chưa kết thúc/)
    now += time
    assert.throws(() => play({ log: [[5, 1], [2, 1]] }))
    assert.throws(() => play({ log: 'x' }))
    const done = play({ log })
    assert.equal(done.center.stars, 3)
    assert.equal(done.center.lead, 'year')
    for (const span of ['week', 'month', 'year']) assert.equal(done.centerTops[span][key].name, 'An')
    assert.equal(done.me.centerYear.best[key], done.center.points)
    // Quests of the day may add a gift of their own.
    assert(a().me.coins >= balance + 3 * a().cfg.centerStar)
    assert.throws(() => play({ log }), /kết thúc/)
    const next = a('seasonStart', { key }).me.seasonRound
    now += time
    const poor = a('seasonPlay', { id: next.id, log: [] })
    assert.deepEqual([poor.center.stars, poor.center.amount, poor.center.lead], [0, 0, undefined])
    a('seasonStart', { key })
    now += time + 11000
    assert(!a().me.seasonRound)
    if (event.length > 1) {
      now += 86400000
      assert.throws(() => a('festival', { start: event.start }), /đã nhận/)
    }
  }
  // Ordinary days have the fountain, whatever the season and the hour. The days of a guest have its scene.
  for (const [date, key, art] of [
    ['2026-03-20', 'well', 'fountain'], ['2026-07-10', 'well', 'fountain'], ['2026-09-10', 'well', 'fountain'], ['2026-11-20', 'well', 'fountain'],
    ['2026-02-12', 'mai', 'tet'], ['2026-06-10', 'pool', 'pool'], ['2026-06-01', 'pool', 'kids'], ['2026-09-20', 'fire', 'moon'], ['2026-10-27', 'pool', 'ween'],
    ['2026-12-15', 'pine', 'pine'], ['2027-01-01', 'pine', 'newyear'], ['2027-01-05', 'pine', 'pine'], ['2027-01-06', 'well', 'fountain'], ['2026-09-02', 'well', 'flag'],
  ])
    for (const clock of ['09:00:00', '21:00:00']) assert.deepEqual([S.center(time(date, clock)), S.scene(time(date, clock)).art], [key, art], date)
  const { a } = start('2026-10-24', '23:59:00')
  a('well', { at: now })
  now += 3001
  assert(a().me.wellResult)
  const left = a().turns.well
  now = time('2026-10-25', '00:01:00')
  assert.throws(() => a('well'))
  const halloween = a('seasonStart', { key: 'pool' })
  assert(halloween.turns.well >= left)
  // A round that began before midnight still counts when the scene has changed.
  const autumn = start('2026-11-01', '23:59:58').a
  const r = autumn('seasonStart', { key: 'pool' }).me.seasonRound
  now += 30000
  assert.equal(S.center(now), 'well')
  autumn('seasonPlay', { id: r.id, log: moves('pool', r.seed) })
  assert(!autumn().me.seasonRound)
  console.log('Five seasonal games, festival dates, rewards, cooldowns, restart and season transition OK')
} finally {
  Date.now = real
}
