// Season events opened by a GM on any day.
const assert = require('node:assert/strict')
const S = require('./seasons'), E = require('./events'), square = require('./square')
const real = Date.now
let now = Date.parse('2026-12-20T09:00:00+07:00') // Santa is in town.
Date.now = () => now
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
try {
  for (const [key, x] of Object.entries(S.shows)) {
    assert(S.sites[x.center], key)
    assert(S.scene(Date.UTC(2026, 6, 1), { key, start: 1 }).label)
    assert(!x.guest || E.hosts.some((h) => h.key === x.guest), key)
    assert(S.calendar(2026).some((e) => e.name === x.festival), key)
  }
  const an = join('An'), binh = join('Bình')
  const rent = () => {
    for (const who of [an, binh]) {
      const home = who().lots.find((l) => l.kind === 'public')
      who('rent', { id: home.id, version: home.version, room: 0, days: 1 })
    }
  }
  rent()
  const toGuest = () => binh('move', { area: 9, x: E.spot.atX, y: E.spot.atY })
  const site = square.yardObjects.find((o) => o.id === 'well')
  const toCenter = () => binh('move', { area: 9, x: site.atX, y: site.atY })
  assert.throws(() => binh('gmShow', { key: 'tet' }))
  an('gmLogin', { key: 'k' })
  assert.throws(() => an('gmShow', { key: 'toString' }), /Không có/)
  assert.throws(() => an('gmShow', { key: '' }), /Không có/)

  toGuest(); binh('eventGift')
  const santa = JSON.stringify(binh.user().event)
  // Tết in December: new guest, new game in the middle, its own gifts. Santa's collection waits.
  an('gmShow', { key: 'tet' })
  assert.equal(binh().show.key, 'tet')
  assert.match(binh.user().event.id, /^tet:gm/)
  assert.throws(() => an('gmShow', { key: 'tet' }), /đang diễn ra/)
  toGuest(); binh('eventGift')
  assert.throws(() => binh('eventGift'), /đã nhận/)
  toCenter()
  const [special] = S.today(now, binh().show)
  assert.equal(special.name, 'Tết đặc biệt')
  binh('festival', { start: special.start })
  assert.throws(() => binh('festival', { start: special.start }), /đã nhận/)
  assert.throws(() => binh('seasonStart', { key: 'pine' }), /đổi trò/)
  binh('seasonStart', { key: 'mai' })
  now += 11000; api.settle()

  // Back to the calendar, nothing lost.
  an('gmShow', { key: '' })
  assert.equal(binh().show, null)
  assert.equal(JSON.stringify(binh.user().event), santa)
  toGuest(); assert.throws(() => binh('eventGift'), /đã nhận/)
  assert.throws(() => binh('festival', { start: special.start }))
  // Opened again on the same day: the same event, no second gifts.
  an('gmShow', { key: 'tet' })
  toGuest(); assert.throws(() => binh('eventGift'), /đã nhận/)
  toCenter(); assert.throws(() => binh('festival', { start: special.start }), /đã nhận/)

  // Christmas while Santa is already here keeps him, and the real holiday still has its own gift.
  an('gmShow', { key: 'noel' })
  assert.equal(JSON.stringify(binh.user().event), santa)
  now = Date.parse('2026-12-24T09:00:00+07:00'); api.settle(); rent()
  toCenter()
  const both = S.today(now, binh().show)
  assert.deepEqual(both.map((e) => e.name), ['Giáng sinh đặc biệt', 'Giáng sinh'])
  for (const e of both) binh('festival', { start: e.start })
  // The summer guest takes over, with a whole collection of its own. It runs until the GM ends it.
  an('gmShow', { key: 'summer' })
  assert.equal(E.host(now, binh().show).name, 'Chú Cà Rem')
  toGuest(); binh('eventGift')
  assert.match(binh.user().event.id, /^cream:gm/)
  binh.user().event.have = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, 1]))
  binh('eventReward')
  assert(binh.user().awards['Tuổi thơ mùa hạ'])
  assert(binh.user().eventBags.some((e) => JSON.stringify(e) === santa))
  // An event without a guest would leave the stall empty.
  const { guest } = S.shows.summer
  delete S.shows.summer.guest
  assert.equal(E.host(now, binh().show), null)
  S.shows.summer.guest = guest
  assert.equal(E.host(now, null).key, 'noel')
  assert.equal(S.center(now, binh().show), 'pool')
  now = Date.parse('2027-02-20T09:00:00+07:00'); api.settle()
  assert.equal(binh().show.key, 'summer')
  assert.equal(S.center(now, null), 'well')
  console.log('shows ok')
} finally {
  Date.now = real
}
