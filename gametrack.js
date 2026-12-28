// Standalone, disposable town. Never load the server's save or change the host clock.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { performance } = require('node:perf_hooks')
const R = require('./rules')
const DAY = 86400000,
  HOUR = 3600000,
  start = Date.parse('2026-07-01T00:00:00+07:00')
const speed = (31 * DAY) / HOUR
const paced = process.argv.includes('--paced')
const began = performance.now()
let now = start,
  db,
  api,
  calls = 0
const residentNames = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Hải', 'Lan', 'Mai', 'Nam', 'Vy']
const results = { speed, mode: paced ? 'paced' : 'virtual', events: [], days: [], votes: [], probes: [] }
const stamp = () => new Date(now + 7 * HOUR).toISOString().slice(0, 16)
function advance(t) {
  assert(t >= now)
  if (paced) {
    const wait = (t - start) / speed - (performance.now() - began)
    if (wait > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, wait)
  }
  now = t
  api.settle()
}
function log(message) {
  results.events.push([stamp(), message])
}
function checkRefusal(f, pattern) {
  let rejected = false
  try {
    f()
  } catch (err) {
    if (!pattern.test(err.message)) throw err
    results.probes.push([stamp(), err.message])
    rejected = true
  }
  assert(rejected, 'Expected rejection')
}
function run() {
  Date.now = () => now
  api = require('./live')(null, (s) => (db = s), 'local-simulation')
  const actors = residentNames.map((name, i) => {
    const { id, token } = api({ a: 'join', birth: '1999-03-03', name, hair: i % 2 }).me
    function play(a = 'poll', args = {}) {
      calls++
      try {
        return api({ token, a, ...args })
      } catch (error) {
        error.message = stamp() + ' ' + name + ' ' + a + ' — ' + error.message
        throw error
      }
    }
    return Object.assign(play, { id })
  })
  const [an, binh, chi, dung] = actors
  const town = () => an()
  const lot = (id) => town().lots.find((l) => l.id === id)
  const own = (who) => town().lots.find((l) => l.owner === who.id && l.kind !== 'hotel')
  const property = (who, a, id, data = {}) => who(a, { id, version: lot(id).version, ...data })
  const rent = (who, days = 1, id = 6) => property(who, 'rent', id, { room: 0, days })
  const flat = (who) => who('flat', { tower: 1, price: db.cfg.flat })
  const supplier = (who) => who('move', { area: 9, x: R.supplier.x - 45, y: R.supplier.y + 8 })
  function decorate(who) {
    supplier(who)
    const o = who('supplyBuy', { key: 'fan', price: R.supplies.fan[1] }).me.items.find((o) => o.k === 'fan')
    who('arrange', { lot: own(who).id, items: [[o.id, 0, 0, 0]] })
    return o.id
  }
  function sellBack(who) {
    const l = own(who),
      q = R.homeQuote(l.kind, db.cfg),
      balance = who().me.coins,
      tax = db.tax
    const v = property(who, 'sellHome', l.id, { price: q.offer, confirm: true })
    assert.equal(v.tax - tax, q.margin)
    assert.equal(v.me.coins - balance, q.offer)
    assert.equal(v.level, 'shelter')
    log([l.kind, q.base, q.offer, q.margin, v.level])
  }
  an('gmLogin', { key: 'local-simulation' })
  for (const [i, coins] of [2500, 8500, 700, 1800].entries())
    an('gmEdit', { id: actors[i].id, coins, previousCoins: actors[i]().me.coins })
  results.initial = db.users.map((u) => [u.name, u.coins])
  property(an, 'buyHome', town().lots.find((l) => l.kind === 'house').id)
  property(binh, 'buyHome', town().lots.find((l) => l.kind === 'villa').id)
  flat(chi)
  property(an, 'rate', own(an).id, { room: 0, price: 4 })
  rent(dung, 14, own(an).id)
  const fan = decorate(an),
    other = decorate(chi)
  let auction
  for (let day = 0; day < 62; day++) {
    const midnight = start + day * DAY
    const at = (hour, ms = 0) => advance(midnight + hour * HOUR + ms)
    at(0)
    const election = db.election
    if (election && !election.locked && day % 31 === 25) {
      const ids = election.candidates.map((c) => c.id)
      checkRefusal(() => an('daily'), /bỏ phiếu/)
      actors.forEach((who, i) => who('vote', { id: ids[i % ids.length] }))
      actors[1]('vote', { id: ids[0] })
      log(['voted', ids])
    }
    at(7)
    for (const [i, who] of actors.entries()) {
      who('daily')
      if (who().level === 'shelter') rent(who)
      if (i === 9) continue
      if (i % 2 === 0) who('remind', { id: actors[i + 1].id })
      who('exercise')
      who('work')
    }
    at(7, 60000)
    actors.slice(0, 9).forEach((who) => who('work'))
    const author = actors[day % 9]
    const quiz = author('quiz', {
      question: 'Hôm nay là lượt thứ mấy? #' + (day + 1),
      answer: String(day + 1),
    }).quizzes[0]
    if (day === 31) {
      const chief = actors.find((x) => x.id === db.chief)
      checkRefusal(() => actors.find((x) => x !== chief)('townGift', { count: 10, amount: 1 }), /trưởng/)
      checkRefusal(() => chief('sponsor', { amount: 3, count: 4, game: 'solve' }), /không đủ tem/)
      an('donate', { amount: 100, budget: true })
      chief('sponsor', { amount: 3, count: 4, game: 'solve' })
      chief('townGift', { count: 10, amount: 2, gift: 'cake' })
      supplier(chief)
      const bench = chief('supplyBuy', { key: 'bench', price: R.supplies.bench[1] }).outdoors[0]
      chief('arrange', { outside: true, items: [[bench.id, 8, 12, 0]] })
      log(['chief spend', db.budget.spent])
    }
    for (const who of actors.slice(0, 9))
      if (who !== author) who('solve', { id: quiz.id, answer: String(day + 1) })
    assert(!db.contests.solve)
    at(8, 1000)
    actors.slice(0, 4).forEach((who) => who('kick'))
    const player = actors[day % 9]
    const task = player('challenge', { key: 'tea' }).challenge
    at(8, 6000)
    player('attempt', { seq: task.seq })
    const hotel = town().listings.find((e) => e.hotel)
    if (hotel) binh('trade', { id: hotel.id, action: 'bid', price: hotel.price })
    if (day === 1) {
      an('propose', { id: binh.id })
      binh('accept', { id: an.id, yes: true })
      actors.slice(2).forEach((who) => an('invite', { id: who.id }))
      checkRefusal(() => an('marry', { id: binh.id, price: db.cfg.marriage }), /mời ít nhất/)
      an('withdraw')
    }
    if (day === 4) {
      sellBack(chi)
      assert(chi().me.items.some((o) => o.id === other && o.placed == null))
      flat(chi)
      chi('sell', { id: other, price: 10, minutes: 0 })
      binh('trade', { id: town().listings.find((e) => e.o?.id === other).id, action: 'buy' })
      assert(binh().me.items.some((o) => o.id === other))
      log('fan via market')
    }
    if (day === 9) {
      const id = own(an).id
      property(an, 'listHome', id, { price: 1200, minutes: 30, step: 10, fee: 2 })
      auction = town().listings.find((e) => e.lot === id).id
      dung('trade', { id: auction, action: 'bid', price: 1200 })
    }
    at(10)
    if (day === 9) {
      assert(own(dung))
      assert(an().me.items.some((o) => o.id === fan && o.placed == null))
      flat(an)
      an('sell', { id: fan, price: 10, minutes: 5, step: 2, fee: 1 })
      const id = town().listings.find((e) => e.o?.id === fan).id
      chi('trade', { id, action: 'bid', price: 10 })
      binh('trade', { id, action: 'bid', price: 12 })
      log('house auction + fan auction')
    }
    if (day === 14) {
      sellBack(binh)
      flat(binh)
    }
    if (day === 19) {
      sellBack(dung)
      flat(dung)
    }
    if (day === 21) an('donate', { amount: 30, budget: true })
    if (day === 35) checkRefusal(() => an('daily'), /đã nhận/)
    at(16)
    if (day === 9) assert(binh().me.items.some((o) => o.id === fan))
    if (day % 31 === 30) {
      assert(db.election.winner)
      results.votes.push({
        at: stamp(),
        winner: db.election.winner.id,
        candidates: db.election.candidates.map((x) => [x.id, x.votes, x.final]),
      })
    }
    actors
      .slice(0, 9)
      .forEach((who, i) => who('lotto', { price: db.cfg.ticket, count: 1, number: String(111 * (i + 1)) }))
    at(17)
    const draw = db.results[0]
    assert.equal(draw.date, stamp().slice(0, 10))
    assert.equal(draw.total - draw.pool, (day === 7 ? 10 : 9) * db.cfg.ticket)
    at(18)
    if (day === 6) an('lotto', { price: db.cfg.ticket, count: 1, number: '123' })
    if (day === 6) log(['after cutoff', db.tickets.length])
    at(23)
    results.days.push({
      date: draw.date,
      draw: { ...draw },
      tax: db.tax,
      chief: db.chief,
      balances: db.users.map((x) => x.coins),
      work: db.users.map((x) => x.workCount || 0),
      hotelOwners: db.lots.filter((x) => x.kind === 'hotel').map((x) => x.owner || 0),
    })
    assert(db.users.every((u) => Number.isSafeInteger(u.coins) && u.coins >= 0))
    assert(db.tax >= 0)
    if (day === 30) {
      api = require('./live')(JSON.parse(JSON.stringify(db)), (s) => (db = s), 'local-simulation')
      log('reload')
    }
  }
  advance(start + 62 * DAY)
  results.history = db.history
  results.reserve = db.reserve || 0
  results.chief = db.chief
  results.calls = calls
  results.final = db.users.map((u) => [u.name, u.coins, u.workCount || 0])
  results.carry = db.carry
  results.residentCount = db.users.length
  results.minutes = (now - start) / speed / 60000
  assert.equal(results.minutes, 120)
  assert.equal(db.history.length, 2)
  assert.equal(db.users.length, 10)
  assert.equal(db.chief, results.votes[1].winner)
  assert.equal(db.outdoors[0].placed, 0)
  console.log(
    JSON.stringify({
      ...results,
      days: results.days.filter((d) => d.draw.count),
      history: results.history.map(({ leaders, policy, ...h }) => h),
    }),
  )
  if (process.argv.includes('--save'))
    fs.writeFileSync(
      paced ? 'gametrack-paced.json' : 'gametrack.json',
      JSON.stringify(results, null, 2) + '\n',
    )
}
const realNow = Date.now
try {
  run()
} finally {
  Date.now = realNow
}
