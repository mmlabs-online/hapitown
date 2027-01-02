// Out of the two-year playtest: old notices, letters and riddles make room, a lost room does not cost a running game,
// and the monthly list of the games in the square starts afresh.
const assert = require('node:assert/strict')
const seasons = require('./seasons')
const real = Date.now
let now = Date.parse('2026-07-01T12:00:00+07:00')
Date.now = () => now
const HOUR = 3600000
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
const pass = (ms, step = 60000) => {
  for (const end = now + ms; now < end; ) {
    now = Math.min(end, now + step)
    api.settle()
  }
}
const rent = (who, days) => {
  const l = who().lots.find((l) => l.kind === 'public')
  who('rent', { id: l.id, version: l.version, room: 0, days })
}
try {
  const mot = join('Một'), hai = join('Hai'), ba = join('Ba')
  rent(ba, 1)
  rent(hai, 1)
  rent(mot, 1)
  const until = db.lots.flatMap((l) => l.leases).find((l) => l.id === mot.id).until

  // A pair keeps its newest hundred letters. Letters of others are left alone.
  ba('letter', { id: mot.id, text: 'Thư của Ba' })
  for (let i = 0; i < 130; i++) {
    now += 1000
    hai('letter', { id: mot.id, text: 'Thư ' + i })
  }
  const texts = mot.user().mail.map((m) => m.text)
  assert.deepEqual([texts.length, texts[0], texts[99], texts[100]], [101, 'Thư 129', 'Thư 30', 'Thư của Ba'])
  assert.equal(hai.user().mail.length, 100)

  // The room runs out in the middle of a game: the result still counts, a new game does not start.
  pass(until - now - 15000)
  // The fountain has no rounds, so a festival is on.
  hai('gmLogin', { key: 'k' })
  hai('gmShow', { key: 'summer' })
  const key = seasons.center(now, db.show)
  mot('move', { area: 9, x: 800, y: 504 })
  const round = mot('seasonStart', { key }).me.seasonRound
  pass(require('./center').games[key].time + 1000, 1000)
  assert.equal(mot().level, 'shelter')
  assert.equal(mot('seasonPlay', { id: round.id, log: [] }).center.points, 0)
  hai('gmShow', { key: '' })
  assert.throws(() => mot('seasonStart', { key }), /chỗ ở/)
  assert.throws(() => mot('chat', { msg: 'Alo' }), /chỗ ở/)

  // Lists by week, month and year. Each starts afresh in its own time and names who led it.
  for (const span of ['week', 'month', 'year']) db.centerTops[span].best = { [key]: { id: mot.id, points: 9 } }
  assert.deepEqual(mot().centerTops.month[key], { points: 9, name: 'Một' })
  pass(8 * 24 * HOUR, HOUR)
  assert.deepEqual([mot().centerTops.week[key], mot().centerTops.month[key].points], [undefined, 9])
  assert(db.posts.some((p) => /tuần qua: .*Một 9 điểm/.test(p.body)))
  // Leading a week brings a platinum box, a month a diamond one, with something inside.
  const prize = (k) => { const l = db.users.find((u) => u.id === mot.id), all = [...l.items, ...(l.pending || [])].filter((o) => o.k === k); assert(all.every((o) => db.secrets[o.id])); return all.length }
  assert.deepEqual([prize('platinum'), prize('diamond')], [1, 0])
  pass(23 * 24 * HOUR, HOUR)
  assert.deepEqual([mot().centerTops.month[key], mot().centerTops.year[key].points], [undefined, 9])

  assert.deepEqual([prize('platinum'), prize('diamond')], [1, 1])

  // Eighty more days of town notices stay within the board.
  pass(80 * 24 * HOUR, HOUR)
  assert(db.posts.length >= 40 && db.posts.length <= 60, String(db.posts.length))
  assert.match(db.posts[0].body, /2026-10/)
  pass(80 * 24 * HOUR, HOUR)
  assert.deepEqual(mot().centerTops.year, {})
  assert.equal(db.centerTops.year.from, '2027')
  console.log('Long-run limits, unfinished games and the monthly list OK')
} finally {
  Date.now = real
}
