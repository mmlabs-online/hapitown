// Friends, daily hearts, hearts from shared activities and the pair of the week.
const assert = require('node:assert/strict')
const F = require('./friends')
const real = Date.now
let now = Date.parse('2026-07-06T07:00:00+07:00') // A Monday.
Date.now = () => now
let db
const start = (saved) => require('./live')(saved, (s) => (db = s), 'k')
let api = start(null)
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id })
}
const at = (text) => {
  now = Date.parse(text + ':00+07:00')
  api.settle()
}
try {
  // Weeks start on Monday, also before 1970.
  for (const d of ['2026-07-06', '2026-07-12', '1969-12-31']) assert.equal(new Date(F.monday(Date.parse(d) / 864e5) * 864e5).getUTCDay(), 1)
  assert.equal(F.level(19), 0); assert.equal(F.level(20), 1); assert.equal(F.next(0), 20); assert.equal(F.next(999), null)

  const an = join('An'), binh = join('Bình'), chi = join('Chi'), dung = join('Dũng')
  const list = (who) => who().friends.list
  const bond = (who, other) => list(who).find((x) => x.id === other.id)
  const befriend = (a, b) => { a('friendAsk', { id: b.id }); b('friendAnswer', { id: a.id, yes: true }) }

  // Asking, refusing, taking back.
  assert.throws(() => an('friendAsk', { id: an.id }))
  assert.throws(() => an('friendAsk', { id: 999 }))
  assert.throws(() => an('heart', { id: binh.id }), /chưa là bạn/)
  an('friendAsk', { id: binh.id })
  assert.throws(() => an('friendAsk', { id: binh.id }), /đã gửi/)
  assert.deepEqual(binh().friends.asks, [an.id])
  assert.throws(() => chi('friendAnswer', { id: an.id, yes: true }))
  binh('friendAnswer', { id: an.id, yes: false })
  assert.deepEqual(binh().friends.asks, [])
  assert.deepEqual(an().friends.waiting, [binh.id], 'the sender is not told')
  assert.throws(() => an('friendAsk', { id: binh.id }), /đã gửi/)
  assert.throws(() => an('friendCancel', { id: binh.id }), /ngày mai/)
  // The one who refused may still ask, which settles it.
  binh('friendAsk', { id: an.id })
  assert.equal(list(an).length, 1); assert.equal(list(binh).length, 1)
  assert.deepEqual([an().friends.waiting, binh().friends.asks], [[], []])
  assert.throws(() => an('friendAsk', { id: binh.id }), /đã là bạn/)
  chi('friendAsk', { id: dung.id }); chi('friendCancel', { id: dung.id })
  assert.deepEqual(dung().friends.asks, [])

  // One heart a day each way.
  an('heart', { id: binh.id })
  assert.throws(() => an('heart', { id: binh.id }), /đã thả tim/)
  assert.throws(() => an('heartAll'), /đã thả tim/)
  assert.deepEqual([bond(binh, an).hearts, bond(binh, an).got, bond(binh, an).sent], [1, true, false])
  binh('heartAll')
  assert.equal(bond(an, binh).hearts, 2)

  // Exercise on the same day: hearts for friends only, once a day.
  befriend(chi, dung)
  for (const who of [an, binh, chi]) {
    const home = who().lots.find((l) => l.kind === 'public')
    who('rent', { id: home.id, version: home.version, room: 0, days: 1 })
    who('exercise')
  }
  now += db.cfg.exerciseSeconds * 1000 + 1000
  api.settle()
  assert.equal(bond(an, binh).hearts, 3)
  assert.equal(bond(chi, dung).hearts, 0)
  assert.deepEqual(bond(an, binh).shared, ['workout'])

  // The daily limit for shared hearts. 0 turns them off.
  an('gmLogin', { key: 'k' })
  assert.equal(an().cfg.friendShared, 5)

  // Next day the hearts open again.
  at('2026-07-07T08:00')
  assert.equal(bond(an, binh).sent, false)
  // Other people's friendships stay private, the ranking does not.
  assert.equal(chi().friends.list.some((x) => x.id === an.id), false)
  assert.deepEqual(chi().friends.top, [{ ids: [an.id, binh.id].sort(), hearts: 3 }])

  // The week closes at midnight before Monday and needs the minimum.
  for (const d of ['07', '08']) { at('2026-07-' + d + 'T09:00'); an('heart', { id: binh.id }); binh('heart', { id: an.id }) }
  assert.equal(bond(an, binh).week, 7)
  at('2026-07-12T23:59')
  assert.equal(an().friends.duos.length, 0)
  at('2026-07-13T00:01')
  const [duo] = an().friends.duos
  assert.deepEqual([duo.from, duo.to, duo.hearts, duo.pairs[0].names], ['2026-07-06', '2026-07-12', 7, 'An & Bình'])
  assert.equal(an().me.awards[F.title], 1); assert.equal(binh().me.awards[F.title], 1); assert.equal(chi().me.awards[F.title], undefined)
  assert.deepEqual([bond(an, binh).week, bond(an, binh).hearts], [0, 7])
  assert(db.chat.some((x) => x.msg.includes('An & Bình')))

  // Nobody reaches the minimum: no pair. Two equal pairs: both win. A restart keeps everything.
  an('heart', { id: binh.id })
  at('2026-07-20T00:01')
  assert.equal(an().friends.duos.length, 1)
  api = start(JSON.parse(JSON.stringify(db)))
  for (let d = 20; d < 24; d++) {
    at('2026-07-' + d + 'T09:00')
    for (const [a, b] of [[an, binh], [chi, dung]]) { a('heart', { id: b.id }); b('heart', { id: a.id }) }
  }
  // The server slept for more than a week: the week is closed once.
  at('2026-08-05T09:00')
  assert.equal(an().friends.duos.length, 2)
  assert.deepEqual(an().friends.duos[0].pairs.map((x) => x.names), ['An & Bình', 'Chi & Dũng'])

  // Birthday party guests, capped by the daily limit.
  const bond0 = bond(an, binh).hearts
  const together = F.create({ w: db, users: db.users, check: assert, person: (id) => db.users.find((u) => u.id === id), award() {}, announce() {}, inform() {}, date: String })
  db.cfg.friendShared = 5
  for (const kind of ['party', 'party', 'meeting', 'event']) together.together([an.id, binh.id, chi.id], kind)
  assert.equal(db.friends.find((f) => f.ids.includes(an.id)).hearts - bond0, 5)

  // Ending a friendship, and a removed resident.
  api = start(JSON.parse(JSON.stringify(db)))
  an('friendDrop', { id: binh.id })
  assert.equal(list(binh).length, 0)
  befriend(an, chi)
  an('gmLogin', { key: 'k' })
  an('gmJudge', { id: chi.id, act: 'remove', reason: 'thử', confirm: 'Chi' })
  assert.equal(list(an).length, 0); assert.equal(list(dung).length, 0)
  // Working side by side: extra stamps for both, hearts for the pair, each friend once a day.
  {
    api = start(null)
    const a = join('Mai'), b = join('Nam'), c = join('Oanh')
    a('friendAsk', { id: b.id }); b('friendAnswer', { id: a.id, yes: true })
    assert.throws(() => a('workCall', { id: c.id }), /bạn bè/)
    a('workCall', { id: b.id })
    assert.throws(() => a('workCall', { id: b.id }), /đã rủ/)
    assert(b().me.inbox.some((x) => /rủ bạn cùng làm công ích/.test(x.text)))
    const wait = () => { for (let i = 0; i < 12; i++) { now += 3000; for (const who of [a, b, c]) who() } }
    const cfg = a().cfg
    // No welcome gift for the first job in the sums below.
    for (const u of db.users) delete u.welcome
    api = start(JSON.parse(JSON.stringify(db)))
    const job = () => { for (const who of [a, b, c]) who('work'); assert.deepEqual(a().workmates, [b.id]); wait() }
    job()
    const paid = (who) => { const old = who().me.coins; who('work'); return who().me.coins - old }
    assert.equal(paid(a), cfg.work + cfg.duoWork)
    assert.equal(paid(b), cfg.work + cfg.duoWork)
    assert.equal(paid(c), cfg.work, 'a stranger works alone')
    assert.equal(a().friends.list[0].hearts, F.kinds.work[1])
    job()
    assert.equal(paid(a), cfg.work, 'once a day for each friend')
    // Work left unclaimed for long is not company.
    now += F.NEAR + 5000
    assert.deepEqual(a().workmates, [])
  }
  console.log('friends ok')
} finally {
  Date.now = real
}
