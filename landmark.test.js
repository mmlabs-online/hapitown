// Landmarks: only the chief opens a site, everybody pays and works, the days have to pass, and the gift is for all.
const assert = require('node:assert/strict')
const R = require('./rules')
const L = require('./landmark')
const S = require('./landmark-secrets')
const real = Date.now
let now = Date.parse('2026-07-02T12:00:00+07:00')
Date.now = () => now
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => { now += 1000; return api({ token, a, ...args }) }, { id, user: () => db.users.find((u) => u.id === id) })
}
try {
  const an = join('An'), ba = join('Ba')
  for (const who of [an, ba]) {
    who.user().coins = 100000
    const l = who().lots.find((l) => l.kind === 'public')
    who('rent', { id: l.id, version: l.version, room: 0, days: 28 })
  }
  for (const key of Object.keys(L.kinds)) assert(L.stories[key]?.length > 80, key + ' has a story')
  assert.equal(Object.keys(L.stories).length, Object.keys(L.kinds).length)
  // Every kind has its own moving details, and all of them can be painted at any moment.
  const life = require('./landmark-life'), pen = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createRadialGradient' ? () => ({ addColorStop: (at, c) => assert(/^#[0-9a-f]{8}$/.test(c), c) }) : (...v) => { for (const n of v) assert(typeof n !== 'number' || Number.isFinite(n), k) }) })
  assert.deepEqual(Object.keys(life.kinds).sort(), Object.keys(L.kinds).sort())
  for (const key of Object.keys(L.kinds)) for (const dark of [0, 1]) for (const pass of ['back', 'front', 'light']) for (let t = 0; t < 20; t += .5) life.draw(pen, key, pass, 0, 0, t, dark, 1)
  const pick = (who, key) => who('landmarkPick', { key }), up = (who, level) => who('landmarkUpgrade', { level })
  const chief = (who) => { db.chief = who.id; db.chiefFrom = (db.chiefFrom || 0) + 1 }
  assert.throws(() => pick(an, 'pagoda'), /khu phố trưởng/)
  chief(an)
  // From the map, without going to the contractor.
  an.user().area = -1
  for (const key of ['constructor', '', null, 'eiffel', 'statue']) assert.throws(() => pick(an, key), /Không có/)
  assert.throws(() => ba('landmarkGive', { amount: 5 }), /Chưa có/)
  assert.throws(() => up(an, 2), /đã xây xong/)
  assert.deepEqual(L.scene(an().landmarks), { key: null, stage: 0, level: 0 })
  pick(an, 'pagoda')
  // One choice for each term, whatever became of it.
  assert.equal(an().landmarks.left, 0)
  assert.throws(() => pick(an, 'khue'), /hết lượt/)
  // The GM allows more or none. A town saved before the count has used one.
  db.cfg.landmarkPicks = 3
  delete db.landmarks.picks
  assert.equal(an().landmarks.left, 2)
  pick(an, 'khue')
  pick(an, 'pagoda')
  assert.throws(() => pick(an, 'khue'), /hết lượt/)
  delete db.landmarks.sites.khue
  db.cfg.landmarkPicks = 1
  assert.equal(an().landmarks.left, 0)
  const site = db.landmarks.sites.pagoda, need = L.needs('pagoda', 1, R.defaults)
  assert.deepEqual(site.need, need)
  assert.equal(L.scene(an().landmarks).stage, 1)

  // Money: from the budget by the chief alone, from anybody's purse, and never more than is missing.
  db.tax = 1000
  assert.throws(() => ba('landmarkFund', { amount: 10 }), /khu phố trưởng/)
  assert.throws(() => an('landmarkFund', { amount: 1001 }), /không đủ/)
  for (const amount of [0, -5, 1.5, '7']) assert.throws(() => ba('landmarkGive', { amount }))
  an('landmarkFund', { amount: 1000 })
  assert.deepEqual([db.tax, site.given, site.by[an.id]], [0, 1000, undefined])
  const purse = ba.user().coins
  ba('landmarkGive', { amount: 999999 })
  assert.equal(ba.user().coins, purse - (need.tem - 1000))
  assert.throws(() => ba('landmarkGive', { amount: 1 }), /đủ tem/)

  // Shifts take time, are limited each day and pay a little.
  const stats = an().me.stats
  const work = (who) => { who('landmarkWork'); assert.throws(() => who('landmarkWork'), /chưa xong/); now += R.defaults.landmarkShift * 60000; return who('landmarkWork') }
  const before = an.user().coins
  work(an)
  assert.deepEqual([site.work, site.by[an.id], an.user().build], [1, [0, 1], undefined])
  assert(an.user().coins >= before + R.defaults.landmarkWage)
  for (let i = 1; i < R.defaults.landmarkTurns; i++) work(an)
  assert.throws(() => an('landmarkWork'), /đủ ca/)
  assert.equal(an().turns.landmark, 0)

  // Money and shifts are there, the days are not.
  site.work = need.work - 1
  work(ba)
  assert.throws(() => ba('landmarkWork'), /đủ công/)
  assert.equal(L.site(db.landmarks), site)
  assert.equal(L.scene(db.landmarks).stage, 2)
  assert.equal(an().me.stats[0], stats[0])
  now = site.until + 1000
  an()
  assert.equal(L.site(db.landmarks), undefined)
  assert.deepEqual([db.landmarks.built.pagoda.level, db.landmarks.built.pagoda.names], [1, ['Ba', 'An']])
  assert(db.posts.some((p) => /Khánh thành Chùa Một Cột/.test(p.body)))
  assert.equal(L.scene(db.landmarks).stage, 3)
  assert.equal(an().me.stats[0], stats[0] + 3)

  // Raising it: the gifts it has stay, the next one opens at the end.
  chief(an)
  assert.throws(() => up(ba, 2), /khu phố trưởng/)
  assert.throws(() => up(an, 3), /vừa thay đổi/)
  const wells = an().turns.well
  up(an, 2)
  assert.throws(() => up(an, 2), /đang được nâng cấp/)
  const next = db.landmarks.sites.pagoda
  assert(next.need.tem > need.tem && next.need.work > need.work)
  assert.equal(an().me.stats[0], stats[0] + 3)
  assert.deepEqual([L.scene(db.landmarks).stage, an().turns.well], [3, wells])
  Object.assign(next, { given: next.need.tem, work: next.need.work, until: now })
  an()
  assert.equal(db.landmarks.built.pagoda.level, 2)
  assert.equal(an().turns.well, wells + 2)

  // Another landmark takes the plot: its gifts stop, it stays unlocked, and a half done site waits with its money.
  chief(ba)
  pick(ba, 'khue')
  assert.equal(an().me.stats[0], stats[0])
  ba('landmarkGive', { amount: 70 })
  ba.user().turns = {}
  ba('landmarkWork')
  chief(an)
  pick(an, 'pagoda')
  assert.equal(an().me.stats[0], stats[0] + 3)
  assert.equal(db.landmarks.sites.khue.given, 70)
  // The shift that began on the other site still counts there.
  now += R.defaults.landmarkShift * 60000
  ba('landmarkWork')
  assert.equal(db.landmarks.sites.khue.work, 1)
  chief(ba)
  pick(ba, 'khue')
  assert.equal(L.site(db.landmarks).given, 70)
  assert.throws(() => pick(ba, 'khue'), /đang ở giữa/)

  // The GM sets any landmark with any stars at once, without using the choice of the chief.
  assert.throws(() => an('gmLandmark', { key: 'market', level: 3 }), /GM/)
  const gm = join('GM')
  gm('gmLogin', { key: 'k' })
  for (const [key, level] of [['market', 0], ['market', 8], ['eiffel', 1]]) assert.throws(() => gm('gmLandmark', { key, level }))
  chief(an)
  gm('gmLandmark', { key: 'market', level: 7 })
  assert.deepEqual([db.landmarks.spot, db.landmarks.built.market.level, an().landmarks.left], ['market', 7, 1])
  const fee = R.listingFee(60, R.defaults)
  assert.equal(L.listingFee(fee, db.landmarks), Math.ceil(fee / 4))
  assert.throws(() => up(an, 8), /cao nhất/)
  gm('gmLandmark', { key: 'landmark81', level: 6 })
  assert.equal(an().me.pay.next, 1)
  gm('gmLandmark', { key: 'landmark81', level: 7 })
  assert.equal(an().me.pay.next, 2)
  gm('gmLandmark', { key: '' })
  assert.deepEqual([db.landmarks.spot, L.bonus(db.landmarks, 'online'), db.landmarks.built.landmark81.level], [null, 0, 7])

  // The hidden tasks: every landmark has one, with a gift the town knows. An empty site solves none but the one without budget.
  assert.deepEqual(Object.keys(L.secrets).sort(), Object.keys(L.kinds).sort())
  const blank = { from: 0, by: {}, need: { tem: 1, work: 1 } }
  assert.deepEqual(Object.keys(S.tasks).sort(), Object.keys(L.kinds).sort())
  for (const [key, [riddle, [k, n]]] of Object.entries(L.secrets)) {
    const [tip, answer] = S.tasks[key]
    assert(riddle.length > 20 && tip.length > 20 && !/\d/.test(tip) && answer.length > 10 && L.gifts[k] && n > 0, key)
    assert.equal(S.solved(key, blank, {}), key === 'ngomon', key)
  }
  const f = S.facts({ from: 0, full: 3 * L.HOUR, by: { 1: [5, 2], 2: [0, 1], 3: [9, 0] }, tally: { ...L.newTally(), goods: { rose: 2, wood: 1 }, days: { a: [1, 2], b: [1] } } }, { 1: true, 2: false, 3: true })
  assert.deepEqual([f.hours, f.people, f.payers, f.both, f.men, f.women, f.flowers, f.days, f.crowd], [3, 3, 2, 1, 1, 1, 2, 2, 2])

  // Nine lotus flowers open the special gift of the pagoda, and it stays through the next levels.
  delete db.landmarks.built.pagoda
  delete db.landmarks.sites.pagoda
  db.landmarks.spot = null
  db.cfg.landmarkPicks = 100
  pick(an, 'pagoda')
  const lot = db.landmarks.sites.pagoda
  an.user().items = [...Array(10)].map((_, i) => ({ id: 900000 + i, k: 'lotus', grade: 0 }))
  for (const args of [{ k: 'ring', n: 1 }, { k: 'constructor', n: 1 }, { k: 'lotus', n: 0 }, { k: 'lotus', n: 11 }]) assert.throws(() => an('landmarkGoods', args))
  an('landmarkGoods', { k: 'lotus', n: 9 })
  assert.deepEqual([lot.given, lot.tally.goods, an.user().items.filter((o) => o.k === 'lotus').length], [90, { lotus: 9 }, 1])

  // The short game is played again on the server. A round cannot end early, be sent twice or be made up.
  const B = require('./build'), play = (who, perfect) => {
    who.user().turns = {}
    who('landmarkPlay', { game: 'bricks' })
    const { id, seed } = who.user().buildRound, log = []
    assert.throws(() => who('landmarkPlay', { game: 'bricks' }), /lượt khác/)
    if (perfect) for (let ms = 0; ms < 30000; ms += 20) {
      const v = B.play('bricks', seed, log, ms)
      if (!v.target) break
      if (ms >= v.ready && Math.abs(v.cursor - v.target.x) <= 6) log.push([ms])
    }
    assert.throws(() => who('landmarkPlayed', { id, log }), /chưa kết thúc/)
    now += 30000
    const got = who('landmarkPlayed', { id, log }).build.got
    assert.throws(() => who('landmarkPlayed', { id, log }), /đã kết thúc/)
    return got
  }
  assert.throws(() => an('landmarkPlay', { game: 'constructor' }), /Không có/)
  assert.deepEqual([play(an, true), lot.work, lot.tally.perfect], [3, 3, 1])
  assert.deepEqual([play(ba, false), lot.work, lot.tally.perfect], [1, 4, 1])
  // Three of fifty shifts are three hundredths of the whole: the first box.
  assert.deepEqual(lot.paid, { [an.id]: 1 })
  assert(an.user().items.some((o) => o.k === 'wood'))
  const lucky = L.bonus(db.landmarks, 'luck')
  Object.assign(lot, { given: lot.need.tem, work: lot.need.work, until: now })
  an()
  assert(db.landmarks.built.pagoda.secret)
  assert.equal(L.bonus(db.landmarks, 'luck'), lucky + 3 + 6)
  assert(db.posts.some((p) => /giải được nhiệm vụ ẩn của Chùa Một Cột/.test(p.body)))
  const finish = () => { const v = L.site(db.landmarks); Object.assign(v, { given: v.need.tem, work: v.need.work, until: now }); an() }
  up(an, 2)
  finish()
  assert(db.landmarks.built.pagoda.secret && db.landmarks.built.pagoda.tries === 2)

  // With all its stars a landmark can still be restored, for the first price, until the task is solved.
  gm('gmLandmark', { key: 'lungcu', level: 7 })
  chief(an)
  up(an, 7)
  assert.deepEqual(L.site(db.landmarks).need, L.needs('lungcu', 1, R.defaults))
  finish()
  assert.deepEqual([db.landmarks.built.lungcu.level, db.landmarks.built.lungcu.secret], [7, undefined])
  up(an, 7)
  L.site(db.landmarks).by = Object.fromEntries([1, 2, 3, 4].map((n) => { const v = join('Nam' + n); v.user().hair = 0; return [v.id, [0, 1]] }))
  finish()
  assert(db.landmarks.built.lungcu.secret)
  assert.throws(() => up(an, 7), /cao nhất/)

  // The other way: right answers of the whole town. Answers stay on the server, a wrong one waits for the next day.
  const Q = require('./landmark-quiz'), ask = (who) => who('landmarkAsk').quiz.next
  const answer = (who, right) => {
    const now = ask(who), pick = now.options.findIndex((v) => (v === Q[now.key][now.q][1][0]) === right)
    assert.equal(who().me.landmarkAsk, undefined)
    return who('landmarkAnswer', { q: now.q, pick }).quiz
  }
  gm('gmLandmark', { key: 'bridge', level: 1 })
  db.cfg.landmarkQuizEach = 2.4 // five residents at least, so 12 points
  assert.equal(an().landmarks.quizGoal, 12)
  db.cfg.landmarkQuizDaily = 10
  assert.deepEqual([ask(an).q, ask(an).options], [0, ask(an).options])
  assert.throws(() => an('landmarkAnswer', { q: 5, pick: 0 }), /đã đổi/)
  const first = answer(an, false)
  assert.deepEqual([first.right, first.answer, first.next.q], [false, undefined, 1])
  assert.equal(first.more, undefined)
  const bag = an.user().coins
  for (let i = 1; i < 10; i++) assert(answer(an, true).right)
  assert.equal(an.user().coins, bag + 9 * R.defaults.landmarkQuizTem)
  assert.equal(ask(an), null)
  assert.throws(() => an('landmarkAnswer', { q: 0, pick: 0 }), /đã đổi/)
  assert.deepEqual([L.points(db.landmarks, 'bridge'), L.open(db.landmarks, 'bridge', an.id, db.date, 10), L.open(db.landmarks, 'bridge', an.id, 'mai', 10)], [9, [], [0]])
  // Three a day: the third answer leaves nothing for today, the next day has three again.
  db.cfg.landmarkQuizDaily = 3
  answer(ba, true); assert.equal(answer(ba, true).next.q, 2)
  assert.equal(answer(ba, false).next, null)
  assert.throws(() => ba('landmarkAnswer', { q: 3, pick: 0 }), /đã đổi/)
  assert.deepEqual(L.open(db.landmarks, 'bridge', ba.id, 'mai', 3), [2, 3, 4])
  assert.equal(db.landmarks.built.bridge.secret, undefined)
  db.cfg.landmarkQuizDaily = 10
  answer(ba, true)
  assert(db.landmarks.built.bridge.secret)
  assert.equal(L.bonus(db.landmarks, 'duo'), 5)
  assert(db.posts.some((p) => /đủ 12 điểm đố vui về Chùa Cầu/.test(p.body)))

  // The goal follows the residents with a home who came by this week. Those without one do not count.
  db.cfg.landmarkQuizEach = R.defaults.landmarkQuizEach
  for (let i = 0; i < 5; i++) {
    const who = join('Dan' + i)
    who.user().coins = 100000
    const l = who().lots.find((l) => l.kind === 'public'), room = [0, 1, 2, 3, 4, 5, 6, 7].find((n) => { try { who('rent', { id: l.id, version: who().lots.find((x) => x.id === l.id).version, room: n, days: 28 }); return true } catch { return false } })
    assert(room !== undefined)
  }
  for (const l of db.lots) for (const v of l.leases) v.until = now + 1e10
  for (const u of db.users) u.seen = now
  const goal = () => an().landmarks.quizGoal
  assert.equal(goal(), 7 * R.defaults.landmarkQuizEach)
  ba.user().seen = now - 8 * 24 * L.HOUR
  assert.equal(goal(), 6 * R.defaults.landmarkQuizEach)
  ba.user().seen = now

  // The reworked hidden tasks.
  const tally = (v) => ({ from: 0, by: {}, tally: { ...L.newTally(), ...v } })
  assert.deepEqual([S.solved('terraces', tally({ goods: { trash: 99 } }), {}), S.solved('terraces', tally({ wet: 8 }), {}), S.solved('dragon', tally({ wet: 8 }), {}), S.solved('dragon', tally({ fire: 6 }), {})], [false, true, false, true])

  // Another chief may leave a site that has just begun. It waits with a stopped clock, and so do the points of the quiz.
  const home = (who) => { for (const l of db.lots) for (const v of l.leases) v.until = now + 1e10; chief(who) }, day = 24 * L.HOUR, started = now
  gm('gmLandmark', { key: '' })
  db.cfg.landmarkPicks = 100
  for (const key of ['station', 'bitexco']) { delete db.landmarks.built[key]; delete db.landmarks.sites[key] }
  for (const who of [an, ba]) who.user().coins = 1e6
  chief(an)
  pick(an, 'station')
  const dock = db.landmarks.sites.station, [from, until] = [dock.from, dock.until]
  ba('landmarkGive', { amount: dock.need.tem - 1 })
  assert(L.given(dock) < .5 && !L.held(db.landmarks, now, db.cfg))
  chief(ba)
  pick(ba, 'bitexco')
  assert(dock.rest)
  now += 9 * day; home(ba)
  pick(ba, 'station')
  assert(!dock.rest && Math.abs(dock.from - from - 9 * day) < 60000 && Math.abs(dock.until - until - 9 * day) < 60000)
  assert.equal(dock.given, dock.need.tem - 1)
  // From half of it on, it has to be finished, unless nobody gives for a week.
  ba('landmarkGive', { amount: 1 })
  assert(L.held(db.landmarks, now, db.cfg))
  assert.throws(() => pick(ba, 'bitexco'), /50%.*xây xong/)
  now += 6 * day; home(ba)
  assert.throws(() => pick(ba, 'bitexco'), /xây xong/)
  now += day + 60000; home(ba)
  pick(ba, 'bitexco')
  assert.equal(db.landmarks.spot, 'bitexco')
  // Points enough while it was away: the gift opens as it comes back.
  gm('gmLandmark', { key: 'khue', level: 1 })
  db.landmarks.quiz.khue = { [an.id]: { right: [0], wrong: [], day: 0 } }
  delete db.landmarks.built.khue.secret
  db.cfg.landmarkQuizEach = .1
  an()
  assert(db.landmarks.built.khue.secret)
  db.cfg.landmarkQuizEach = R.defaults.landmarkQuizEach
  now = started
  chief(an)

  // The fire counts at nine on weekend evenings only. 2026-08-01 is a Saturday; the town is UTC+7.
  const clock = now
  gm('gmLandmark', { key: 'dragon', level: 1 })
  up(an, 2)
  db.cfg.landmarkTurns = 100
  for (const l of db.lots) for (const v of l.leases) v.until = now + 1e10
  const end = (iso) => { now = Date.parse(iso) - R.defaults.landmarkShift * 60000; an('landmarkWork'); now = Date.parse(iso); an('landmarkWork'); return L.site(db.landmarks).tally.fire }
  const fires = ['2026-07-31T21:30+07:00', '2026-08-01T20:50+07:00', '2026-08-01T21:30+07:00', '2026-08-01T22:15+07:00', '2026-08-02T21:30+07:00', '2026-08-03T21:30+07:00'].map(end)
  assert(fires[0] === 0 && fires[1] === 0 && fires[2] > 0 && fires[3] === fires[2] && fires[4] === 2 * fires[2] && fires[5] === fires[4], fires.join())
  now = clock

  // Residents read the riddles only. The chief has a tip, and the answer after two buildings without success.
  chief(an)
  Object.assign(db.landmarks.built, { khue: { level: 1, at: now, names: [], tries: 1 }, market: { level: 2, at: now, names: [], tries: 2 }, golden: { level: 1, at: now, names: [], secret: now } })
  const mine = an(), theirs = ba()
  assert.deepEqual([mine.landmarkTips.khue, mine.landmarkTips.market], [{ tip: S.tasks.khue[0] }, { answer: S.tasks.market[1] }])
  assert.deepEqual([theirs.landmarkTips.khue, theirs.landmarkTips.market, theirs.landmarkTips.golden], [undefined, undefined, { answer: S.tasks.golden[1] }])
  const seen = JSON.stringify(theirs)
  assert(!seen.includes(S.tasks.khue[0]) && !seen.includes(S.tasks.market[1]) && !seen.includes('"tally"'))

  // Every landmark has a ladder of its own, made of gifts the town knows.
  const ladders = Object.values(L.kinds).map((v) => JSON.stringify(v.opens))
  assert.equal(new Set(ladders).size, ladders.length)
  for (const v of Object.values(L.kinds)) { assert.equal(v.opens.length, L.MOST); for (const [k, n] of v.opens) assert(L.gifts[k] && n > 0) }
  assert.equal(L.bonus({ spot: 'gone', built: { gone: { level: 3 } }, sites: {} }, 'luck'), 0)
  console.log('Landmarks: choice of the term, site, shifts, levels, GM and gifts OK')
} finally {
  Date.now = real
}
