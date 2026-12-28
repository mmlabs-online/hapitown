const assert = require('node:assert/strict')
const create = require('./live')
const feast = require('./party')
let now = Date.parse('2026-07-05T08:00:00+07:00'),
  db
Date.now = () => now
let api = create(null, (s) => (db = s), 'key')
const restart = () => (api = create(JSON.parse(JSON.stringify(db)), (s) => (db = s), 'key'))
function join(name) {
  const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
  const act = (a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token, ...args })))
  act('rent', { id: 6, room: 0, days: 5, version: act().lots.find((l) => l.id === 6).version })
  return act
}
const [mai, an, binh, cuc] = ['Mai', 'An', 'Bình', 'Cúc'].map(join)
const table = { area: 9, x: feast.site.atX, y: feast.site.atY }
const cakes = (u) => u().me.items.filter((o) => o.k === 'sponge').length

assert.throws(() => mai('partyOpen'), /đúng ngày/)
db.users[0].birth = '07-05'
assert.throws(() => mai('partyOpen'), /Công khai/)
mai('birth', { share: true })
mai('partyOpen')
assert.throws(() => mai('partyOpen'), /đang có người/)
const calls = () => mai().chat.filter((m) => m.airId && m.msg.includes('mở tiệc sinh nhật')).length
assert.equal(calls(), 1)

// An unblown party expires without using up the year or repeating the announcement.
now += mai().cfg.birthdayMinutes * 60000
assert.equal(mai().party, null)
assert.equal(mai().album.length, 0)
mai('partyOpen')
assert.equal(calls(), 1)

assert.throws(() => an('partyJoin'), /đến gần/)
for (const u of [an, binh, cuc]) {
  u('move', table)
  u('partyJoin')
}
assert.throws(() => an('partyJoin'), /có ghế/)
assert.throws(() => mai('partyJoin'), /có ghế/)
assert.deepEqual({ x: an().me.x, y: an().me.y }, feast.seat(1))
assert.throws(() => an('partyBlow'), /chủ tiệc/)
assert.throws(() => mai('partyBlow'), /đến gần/)
mai('move', table)
mai('partyBlow')
assert.throws(() => mai('partyBlow'), /đếm ngược/)
cuc('move', { area: 9, x: 1100, y: 600 })
now += feast.COUNTDOWN - 1
assert.equal(mai().party.blown, false)
// The result survives a restart during the countdown and is delivered once.
restart()
now += 1
assert.equal(mai().party.blown, true)
mai()
restart()
const [photo] = mai().album
assert.equal(mai().album.length, 1)
assert.equal(photo.day, '2026-07-05')
assert.equal(photo.host.name, 'Mai')
assert.deepEqual(photo.guests.map((x) => x.name), ['An', 'Bình'])
assert(!JSON.stringify(photo).includes('token'))
assert.deepEqual([an, binh, cuc, mai].map(cakes), [1, 1, 0, 0])
assert.throws(() => cuc('partyJoin'), /kết thúc|có ghế/)
now += 60000
assert.equal(mai().party, null)
assert.throws(() => mai('partyOpen'), /năm nay/)

// The album stays bounded.
const w = { album: [] }
for (let i = 0; i < 40; i++) feast.photograph(w, i)
assert.equal(w.album.length, 24)
assert.equal(w.album[0], 39)
for (let i = 0; i < 30; i++) feast.photograph(w, { kind: 'meeting', i })
assert.equal(w.album.length, 48, 'each kind keeps its own photos')
// Everyone gets a place inside the reach of the table, without sharing the first fifteen seats.
const spots = Array.from({ length: 200 }, (_, i) => feast.seat(i))
assert(spots.every((p) => feast.near({ ...p, area: 9 })))
assert.equal(new Set(spots.slice(0, 15).map((p) => p.x + ',' + p.y)).size, 15)
console.log('Birthday party, seating, countdown, album and restart OK')
