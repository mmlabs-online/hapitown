const assert = require('node:assert/strict')
const create = require('./live')
const original = Date.now
let now = Date.parse('2026-07-05T05:59:00+07:00')
let db, api
function restart() {
  api = create(db && JSON.parse(JSON.stringify(db)), (state) => (db = state), 'local-test')
}
function join(name) {
  const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
  const play = (a = 'poll', data = {}) => api({ a, token, ...data })
  play('rent', { id: 6, room: 0, days: 4, version: play().lots.find((l) => l.id === 6).version })
  return play
}
try {
  Date.now = () => now
  restart()
  const [a, b, c, d] = ['An', 'Bình', 'Chi', 'Dũng'].map(join)
  a('gmLogin', { key: 'local-test' })
  const setDuration = (exerciseSeconds) => a('config', { cfg: { ...a().cfg, exerciseSeconds } })
  for (const invalid of [0, 1.5, 3601]) assert.throws(() => setDuration(invalid))
  b('remind', { id: a().me.id })
  const before = b().sync
  const end = now + 120000
  assert.equal(a('exercise').me.workout.end, end)
  const observer = b('poll', { sync: before }).online.find((v) => v.id === a().me.id)
  assert.deepEqual(observer.workout, { start: now, end })
  assert.throws(() => a('exercise'), /đang tập/)
  setDuration(15)
  for (const other of [b, c, d]) assert.equal(other('exercise').me.workout.end, now + 15000)
  now += 15000
  assert.equal(b().townStats.exercise, 3)
  assert(!a().me.exercise)
  assert(!b().me.progression?.[21])
  restart()
  now = end - 1
  assert.equal(a().me.workout.end, end)
  const sync = b().sync
  now++
  const seen = b('poll', { sync })
  assert.equal(seen.townStats.exercise, 4)
  assert(!seen.online.find((v) => v.id === a().me.id).workout)
  assert.equal(seen.me.progression[21], 1)
  assert.equal(a().me.progression[5], 1)
  assert(a().exercised && a().me.early)
  assert.throws(() => a('exercise'), /đã tính điểm/)
  now = Date.parse('2026-07-06T11:59:55+07:00')
  assert(!a().exercised)
  a('exercise')
  now += 15000
  assert.equal(a().townStats.exercise, 5)
  assert.throws(() => b('exercise'), /buổi sáng/)
  console.log('Exercise timing, server restart, shared animation, reminders and daily limits OK')
} finally {
  Date.now = original
}
