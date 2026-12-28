// Water guns, snowballs, the snow globe, gliding and the shared snowman.
const assert = require('node:assert/strict')
const P = require('./play'), sky = require('./sky'), R = require('./rules')
const real = Date.now
let now = Date.parse('2026-12-07T09:00:00+07:00')
Date.now = () => now
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
try {
  const an = join('An'), binh = join('Bình'), chi = join('Chi')
  const all = [an, binh, chi]
  const place = (who, x, y) => who('move', { area: 9, x, y })
  const wear = (who, k) => who.user().items.push({ id: Math.floor(Math.random() * 1e9), k, grade: 0, worn: true })
  an('gmLogin', { key: 'k' })
  const weather = (mode) => { db.cfg.weatherMode = mode }
  weather(1)
  place(an, 600, 500); place(binh, 700, 500); place(chi, 1300, 500)

  // Only with the thing in hand, only near, only on the square.
  assert.throws(() => an('play', { kind: 'splash', id: binh.id }), /mang món đồ/)
  wear(an, 'waterGun')
  assert.throws(() => an('play', { kind: 'splash', id: chi.id }), /gần hơn/)
  assert.throws(() => an('play', { kind: 'splash', id: an.id }))
  assert.throws(() => an('play', { kind: 'toString', id: binh.id }))
  an('play', { kind: 'splash', id: binh.id })
  const [e] = chi().fx
  assert.deepEqual([e.kind, e.from, e.to, e.at], ['splash', an.id, binh.id, now])
  // A short pause for the thrower, a longer one for whoever was hit.
  assert.throws(() => an('play', { kind: 'splash', id: binh.id }), /Chờ một chút/)
  now += 2000
  assert.throws(() => an('play', { kind: 'splash', id: binh.id }), /tha cho/)
  now += 4000
  an('play', { kind: 'splash', id: binh.id })
  // Effects reach the light poll too, and go away.
  const sync = chi().sync
  assert.equal(chi('poll', { sync }).fx.length, 2)
  now += 13000
  assert.equal(chi().fx.length, 0)

  // Turning it off works both ways.
  binh('playAllow', { on: false })
  assert.throws(() => an('play', { kind: 'splash', id: binh.id }), /không muốn chơi/)
  wear(binh, 'waterGun')
  assert.throws(() => binh('play', { kind: 'splash', id: an.id }), /đang tắt/)
  binh('playAllow', { on: true })

  // Snowballs need snow. Friends get one heart a day for it.
  assert.throws(() => an('play', { kind: 'snow', id: binh.id }), /tuyết/)
  weather(3)
  an('friendAsk', { id: binh.id }); binh('friendAnswer', { id: an.id, yes: true })
  an('play', { kind: 'snow', id: binh.id }); now += 7000; an('play', { kind: 'snow', id: binh.id })
  assert.equal(an().friends.list[0].hearts, 1)

  // Globe and wings.
  assert.throws(() => chi('play', { kind: 'glide' }))
  wear(chi, 'fairyWings'); wear(chi, 'snowGlobe')
  chi('play', { kind: 'glide' }); chi('play', { kind: 'globe' })
  now += 5000
  chi('play', { kind: 'glide' })
  assert.throws(() => chi('play', { kind: 'globe' }), /Chờ/)
  const glide = [{ kind: 'glide', from: 1, at: 1000 }]
  assert.equal(P.lift(glide, 1, 1000), 0); assert(P.lift(glide, 1, 1850) > 45); assert.equal(P.lift(glide, 2, 1850), 0); assert.equal(P.lift(glide, 1, 9000), 0)

  // Bought pranks: used up, one card each, one at a time, and a mirror sends them back.
  const has = (who, k) => who.user().items.filter((o) => o.k === k).length
  const give = (who, k, n = 1) => { for (let i = 0; i < n; i++) who.user().items.push({ id: Math.floor(Math.random() * 1e9), k, grade: 0 }) }
  const later = (ms) => { now += ms; all.forEach((who) => who()) }
  const throwIt = (who, kind, to) => who('play', { kind, id: to.id })
  later(60000)
  assert.throws(() => throwIt(an, 'glue', binh), /không còn/)
  give(an, 'glue', 9); give(an, 'iceBall', 9)
  const cards = an.user().strikes || 0
  throwIt(an, 'glue', binh)
  assert.equal(has(an, 'glue'), 8); assert.equal(an.user().strikes, cards + 1)
  assert.equal(P.hold(binh().fx, binh.id, now), null)
  now += 500
  assert.equal(P.hold(binh().fx, binh.id, now).slow, 0.5)
  now += 2000
  assert.throws(() => throwIt(an, 'iceBall', binh), /tha cho/)
  assert.equal(has(an, 'iceBall'), 9)
  assert.throws(() => binh('playClean'), /Khăn/)
  give(binh, 'towel'); binh('playClean')
  assert.equal(has(binh, 'towel'), 0); assert.equal(P.hold(binh().fx, binh.id, now), null)
  assert.throws(() => throwIt(an, 'iceBall', binh), /tha cho/)
  later(61000)
  throwIt(an, 'iceBall', binh); now += 500
  const stood = binh.user().x
  place(binh, 900, 500); assert.equal(binh.user().x, stood)
  later(15000)
  place(binh, 700, 500); assert.equal(binh.user().x, 700)
  later(61000)
  give(binh, 'mirror'); throwIt(an, 'iceBall', binh); now += 500
  assert.equal(has(binh, 'mirror'), 0)
  assert.equal(P.hold(an().fx, binh.id, now), null); assert.equal(P.hold(an().fx, an.id, now).slow, 0)
  assert.equal(an.user().strikes, cards + 3)
  // Five hits a day at most, and the GM decides how many cards are too many.
  binh.user().pranked = { day: db.date, n: P.HITS }; later(80000)
  assert.throws(() => throwIt(an, 'glue', binh), /đủ 5 lần/)
  binh.user().pranked = null; db.cfg.cardLimit = cards + 4
  throwIt(an, 'glue', binh)
  assert(an.user().rehab); assert.equal(an.user().jailed.n, 1)
  an.user().rehab.end = now; api.settle(); an()
  later(400000)
  place(an, 600, 500)

  // Snowman: three scoops each, six in all, melts after the next day.
  assert.throws(() => an('snowman'), /gần/)
  place(an, P.spot.atX, P.spot.atY); place(binh, P.spot.atX, P.spot.atY)
  for (let i = 0; i < 3; i++) an('snowman')
  assert.throws(() => an('snowman'), /góp đủ/)
  for (let i = 0; i < 3; i++) binh('snowman')
  assert.equal(chi().snowman.done, true)
  assert.throws(() => binh('snowman'), /đã xong/)
  assert.equal(an().friends.list[0].hearts, 3)
  const next = (days) => { now += days * 864e5; api.settle() }
  next(1); assert(chi().snowman)
  next(1); assert.equal(chi().snowman, null)

  // Showers last 10 to 15 real minutes at any calendar speed, unless the block itself is shorter.
  const MIN = 60000, first = Date.parse('2026-01-01T00:00:30+07:00')
  let bows = 0
  for (const speed of [1, 6, 24]) {
    let run = 0, showers = 0
    const step = MIN * speed
    for (let i = 0; i < (365 * 1440) / speed; i++) {
      const t = first + i * step
      const v = sky.view(t, 0, speed)
      if (v.weather === 'rain') run++
      else if (run) {
        // Snow may cut a shower short, and two fast blocks may touch.
        if (v.weather === 'clear' && speed < 24) assert(run <= 16, speed + ': ' + run)
        showers++
        run = 0
      }
      if (v.rainbow) {
        bows++
        assert(v.weather === 'clear' && v.dark < 0.4)
        assert.equal(sky.view(t, 1, speed).rainbow, 0)
      }
    }
    assert(showers > 100, speed + ' showers a year: ' + showers)
    if (speed === 1) console.log('showers a year', showers)
  }
  assert(bows > 100)
  console.log('play ok')

  // A plain attack holds both for two seconds, and nobody walks into a brawl that is going on.
  later(400000)
  for (const u of [an, binh, chi]) { u.user().area = 9; u.user().strikes = 0; u.user().items = [] }
  const rent = (who, room) => who('rent', { id: 6, room, days: 5, version: who().lots.find((l) => l.id === 6).version })
  for (const u of [an, binh, chi]) { u.user().coins = 500; rent(u, 0) }
  place(an, 600, 500); place(binh, 640, 500); place(chi, 620, 520)
  assert.throws(() => an('play', { kind: 'brawl', id: binh.id }))
  // Equal strength first: a draw.
  for (const u of [an, binh, chi]) { u.user().base[1] = 30; u.user().tonics = []; u.user().training = [] }
  db.cfg.dodgeMax = 0
  an('attack', { id: binh.id })
  const fight = chi().fx.find((e) => e.kind === 'brawl')
  assert.deepEqual([fight.from, fight.to, fight.x, fight.y], [an.id, binh.id, 620, 500])
  place(an, 700, 600); place(binh, 700, 600)
  assert.deepEqual([an.user().x, binh.user().x], [600, 640])
  assert.throws(() => an('attack', { id: chi.id }), /cử động/)
  assert.throws(() => binh('attack', { id: an.id }), /cử động/)
  assert.throws(() => chi('attack', { id: binh.id }), /ẩu đả/)
  assert.equal(P.hold([fight], chi.id, now), null)
  // They are drawn inside the cloud, then back where they stand.
  const spotOf = (age) => P.tumble([fight], { id: an.id, x: 600, y: 500 }, fight.at + age)
  assert(Math.abs(spotOf(1000).x - 620) < 20)
  assert.equal(spotOf(2300), null)
  now += 2000
  place(an, 700, 600)
  assert.equal(an.user().x, 700)
  // Now the weaker one stays dizzy five seconds more, whoever started it, and glue does not free anybody.
  for (const [weak, strong, from, to] of [[binh, chi, chi, binh], [chi, binh, chi, binh]]) {
    now += 8000
    for (const u of [an, binh, chi]) { u(); u.user().strikes = 0 }
    weak.user().base[1] = 20; strong.user().base[1] = 40
    place(chi, 620, 520); place(binh, 640, 500)
    from('attack', { id: to.id })
    const e = an().fx.filter((x) => x.kind === 'brawl').pop()
    assert.equal(e.loser, weak.id)
    now += 2100
    place(strong, 660, 540); place(weak, 660, 540)
    assert.equal(strong.user().x, 660)
    assert.notEqual(weak.user().x, 660)
    place(an, 640, 520)
    assert.throws(() => an('attack', { id: weak.id }), /choáng/)
    assert.equal(P.hold([e, { kind: 'glue', from: an.id, to: weak.id, at: e.at }], weak.id, now).slow, 0)
    now += 5000
    place(weak, 660, 540)
    assert.equal(weak.user().x, 660)
  }

  // Quick hands step aside: no brawl, nobody held, but the card is given. Frozen feet cannot.
  now += 8000
  for (const u of [an, binh, chi]) { u(); u.user().strikes = 0 }
  db.cfg.dodgeMax = 100; binh.user().base[4] = 100
  place(an, 600, 500); place(binh, 640, 500)
  assert.match(an('attack', { id: binh.id }).feedback, /né được! Thẻ vàng 1/)
  assert.equal(an.user().strikes, 1)
  place(an, 610, 510); place(binh, 645, 510)
  assert.deepEqual([an.user().x, binh.user().x], [610, 645])
  binh.user().pranked = null; binh.user().prankSafe = 0
  an.user().items.push({ id: 899, k: 'iceBall', grade: 0 })
  an('play', { kind: 'iceBall', id: binh.id })
  now += 1000
  assert(!/né được/.test(an('attack', { id: binh.id }).feedback))
  db.cfg.dodgeMax = 0
  assert.deepEqual([5, 30, 100].map((n) => R.dodgeOdds(n, R.defaults)), [1, 9, 30])
  assert.deepEqual([5, 60, 100].map((n) => R.campCut(n)), [0, 18, 30])
  assert.equal(R.petPace(60), 1.3)
  assert.equal(R.statNotes([1, 2, 3, 4, 5], R.defaults).length, 5)
  // The hex charm halves luck for three minutes and holds nobody down.
  later(400000)
  for (const u of [an, binh, chi]) { u.user().area = 9; u.user().strikes = 0; u.user().items = [] }
  place(an, 600, 500); place(binh, 640, 500)
  binh.user().base[0] = 40
  const luck = binh().me.stats?.[0] ?? binh().me.attributes?.[0]
  an.user().items.push({ id: 900, k: 'hexCharm', grade: 0 })
  an('play', { kind: 'hexCharm', id: binh.id })
  now += 1000
  const after = binh().me.stats?.[0] ?? binh().me.attributes?.[0]
  assert.equal(after, Math.floor(luck / 2))
  place(binh, 700, 600)
  assert.equal(binh.user().x, 700)
  later(181000)
  assert.equal(binh().me.stats?.[0] ?? binh().me.attributes?.[0], luck)
  // The thunder god: never from 50 up, more often the less luck there is, twice as often in the rain.
  const cfg = R.defaults
  assert.equal(P.thunderOdds(50, cfg), 0)
  assert(P.thunderOdds(5, cfg) > P.thunderOdds(20, cfg) && P.thunderOdds(20, cfg) > P.thunderOdds(40, cfg))
  assert.equal(P.thunderOdds(20, cfg, true), 2 * P.thunderOdds(20, cfg))
  assert.equal(P.thunderOdds(1, { ...cfg, thunderMax: 0 }), 0)
  const bolt = { id: 1, kind: 'bolt', from: 7, to: 7, at: 1000 }
  assert.equal(P.hold([bolt], 7, 2000), null)
  assert.equal(P.hold([bolt], 7, 2600).slow, 0)
  assert.equal(P.hold([bolt], 7, 5400).slow, 0)
  assert.equal(P.hold([bolt], 7, 5600), null)
  assert.equal(P.burnt([bolt], 7, 2000), 0)
  assert.equal(P.burnt([bolt], 7, 4600), 1)
  assert.throws(() => an('play', { kind: 'bolt', id: binh.id }))
  // For real: the unlucky one is struck, the lucky one is not.
  const random = Math.random
  Math.random = () => 0
  try {
    for (const u of [an, binh, chi]) { u.user().area = 9; u.user().items = []; u.user().base[0] = u === binh ? 10 : 60 }
    // Everybody stays online by asking every few seconds.
    later(400000)
    later(5000)
    later(5000)
    now += 1600
    api.settle()
    const bolts = an().fx.filter((e) => e.kind === 'bolt')
    assert.deepEqual(bolts.map((e) => e.to), [binh.id])
    assert.equal(binh.user().awards['Cột thu lôi khu phố'], 1)
    const x = binh.user().x
    place(binh, 900, 640)
    assert.equal(binh.user().x, x)
    now += 3000
    place(binh, 900, 640)
    assert.equal(binh.user().x, 900)
    now += 11000
    api.settle()
    assert(!an().fx.some((e) => e.kind === 'bolt'))
    // Two short of luck are struck at the same moment, and the GM sets how long until the next time.
    chi.user().base[0] = 10
    const struck = () => { later(5000); later(5000); later(5000); return an().fx.filter((e) => e.kind === 'bolt') }
    later(400000)
    const both = struck()
    assert.deepEqual(both.map((e) => e.to).sort(), [binh.id, chi.id].sort())
    assert.equal(both[0].at, both[1].at)
    const again = (minutes) => { for (let i = 0; i < minutes * 12; i++) later(5000); return an().fx.filter((e) => e.kind === 'bolt').length }
    assert.equal(again(3), 0)
    db.cfg.thunderGap = 0; db.cfg.thunderWave = 0
    assert(again(1) > 0)
  } finally {
    Math.random = random
  }
} finally {
  Date.now = real
}
