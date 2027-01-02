// The tailor: seasonal sets, their growing bonus, slay, the beauty race, and the actions row.
const assert = require('node:assert/strict')
const R = require('./rules'), P = require('./play'), sky = require('./sky')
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
  // Seven pieces a season: one for each place on the body, one in the hand, one to ride.
  assert.equal(R.suitKeys.length, 28)
  assert.deepEqual(R.suitSlots, ['Mũ', 'Áo', 'Quần', 'Giày', 'Sau lưng', 'Cầm tay', 'Xe'])
  assert.equal(R.suitSteps.length, 7)
  for (const season of Object.keys(R.suits)) assert.deepEqual(R.suitKeys.filter((k) => R.suitOf[k][0] === season).map((k) => R.goods[k][4]), R.suitSlots)
  const set = R.suitKeys.filter((k) => R.suitOf[k][0] === 'winter')
  // Every further piece gives more.
  let before = 0
  for (let n = 1; n <= 7; n++) {
    const sum = R.suitBonus(set.slice(0, n), R.defaults).reduce((x, y) => x + y, 0)
    assert(sum > before); before = sum
  }
  assert.equal(R.fullSuit(set.slice(0, 6)), undefined)
  assert.equal(R.fullSuit(set), 'winter')
  assert.equal(R.fullSuit([...set.slice(0, 6), 'springRide']), undefined)

  const an = join('An'), binh = join('Bình')
  const place = (who, x, y) => who('move', { area: 9, x, y })
  const price = (k) => R.suitPrice(k, db.cfg)
  for (const v of [an, binh]) v.user().coins = 5000
  db.lots.slice(0, 2).forEach((l, i) => (l.owner = [an, binh][i].id))
  place(an, 900, 500)
  assert.equal(an().suitSeason, 'winter')
  assert.throws(() => an('suit', { key: 'winterHat', price: price('winterHat') }), /tiệm may/)
  place(an, R.tailor.x, R.tailor.y + 8)
  assert.throws(() => an('suit', { key: 'summerHat', price: price('summerHat') }), /đúng mùa/)
  assert.throws(() => an('suit', { key: 'winterHat', price: 1 }), /Giá/)
  assert.throws(() => an('suit', { key: 'toString', price: 1 }))
  assert.throws(() => an('buy', { key: 'winterHat', price: 0 }))
  // The garage does not sell the ride of a set.
  assert.throws(() => an('buy', { key: 'winterRide', grade: 0, price: R.vehicleValue({ k: 'winterRide', grade: 0 }) }))
  const coins = an.user().coins
  for (const k of set) an('suit', { key: k, price: price(k) })
  assert.equal(coins - an.user().coins, set.reduce((n, k) => n + price(k), 0))
  // Selling to the depot never pays more than the shop asks.
  for (const rate of [10, 100, 1000]) assert(R.depotQuote({ k: 'winterBack', grade: 0 }, { ...R.defaults, suitPrice: rate }).offer < R.suitPrice('winterBack', { suitPrice: rate }))

  // Slay needs the whole set on, lasts as long as its show and rests ten.
  place(an, 900, 500)
  assert.throws(() => an('play', { kind: 'slay' }), /đủ 7 món/)
  const plain = an().me.stats.slice()
  for (const o of an.user().items) if (R.suitOf[o.k]) o.worn = true
  assert(an().me.stats.every((n, i) => n >= Math.min(plain[i] + 7, 100, an().me.base[i] + db.cfg.maxBonus)))
  an('emote', { what: 'dance' })
  an('play', { kind: 'slay' })
  assert.deepEqual(binh().fx.map((e) => e.kind), ['slay'], 'slay ends the dance')
  assert(P.slay(binh().fx, an.id, now + 4499) && !P.slay(binh().fx, an.id, now + 4500))
  // Every set has a show, and drawing any moment of it leaves the canvas as it was.
  const sheets = new Map()
  global.propArt = { cached(key, w, h, draw) { if (!sheets.has(key)) { draw((...a) => assert(a.slice(0, 4).every(Number.isFinite) && a[4], key)); sheets.set(key, { width: w, height: h }) } return sheets.get(key) } }
  const show = require('./slay')
  assert.equal(show.LIFE, P.kinds.slay.life)
  assert.deepEqual(Object.keys(show.shows).sort(), Object.keys(R.suits).sort())
  let depth = 0, drawn = 0, alpha = 1
  const g = new Proxy({}, { get: (_, k) => (k === 'globalAlpha' ? alpha : k === 'save' ? () => depth++ : k === 'restore' ? () => depth-- : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : (...a) => { drawn++; assert(a.every((n) => typeof n === 'string' || Number.isFinite(n) || n?.width || n === undefined), String(k)) }), set: (_, k, v) => { if (k === 'globalAlpha') { assert(v >= 0 && v <= 1, 'alpha ' + v); alpha = v } return true } })
  for (const suit of Object.keys(R.suits)) {
    for (let age = 0; age < show.LIFE; age += 50) for (const side of ['back', 'front']) show[side](g, { x: 100, ground: 200, size: 1.1 }, suit, age, false)
    drawn = 0
    show.back(g, { x: 0, ground: 0 }, suit, 2000, true)
    assert(drawn && !depth, suit)
  }
  // They turn round through all eight directions and end up facing us.
  const ways = Array.from({ length: show.LIFE }, (_, t) => show.facing(t, false))
  assert(new Set(ways).size === 8 && ways.at(-1) === 5 && show.facing(300, true) === 5)
  drawn = 0
  show.back(g, { x: 0, ground: 0 }, undefined, 2000, false)
  assert.equal(drawn, 0)
  assert.throws(() => an('play', { kind: 'slay' }), /Chờ/)
  now += 10001
  an('play', { kind: 'slay' })
  now += 13000

  // A piece from the tailor lies over the main item of the same slot: both count, one is seen, and it can be hidden.
  {
    const me = () => an().me, mine = (k) => an.user().items.find((o) => o.k === k), seen = () => binh().roster.find((v) => v.id === an.id)
    const give = (k) => an.user().items.push({ id: 990000 + an.user().items.length, k, grade: 0 })
    for (const k of ['fairyWings', 'car', 'springBack']) give(k)
    const alone = me().speed
    an('equip', { id: mine('fairyWings').id })
    assert(mine('winterBack').worn && mine('fairyWings').worn)
    assert(seen().gear.includes('winterBack') && !seen().gear.includes('fairyWings'))
    an('play', { kind: 'glide' })
    now += 60000
    const stats = me().stats
    an('look', { id: mine('winterBack').id, on: false })
    assert(!seen().gear.includes('winterBack') && seen().gear.includes('fairyWings'))
    assert.deepEqual(me().stats, stats, 'hiding keeps the bonus')
    assert.equal(seen().suit, 'winter', 'a hidden piece still belongs to the set')
    assert(R.inSuit(seen().gear, 'winter').includes('winterBack') && !R.inSuit(seen().gear, 'winter').includes('fairyWings'))
    an('look', { id: mine('winterBack').id, on: true })
    assert(seen().gear.includes('winterBack'))
    assert.throws(() => an('look', { id: mine('fairyWings').id, on: false }), /tiệm may/)
    // Pieces of two sets take turns, and a piece comes back visible.
    an('look', { id: mine('winterBack').id, on: false })
    an('equip', { id: mine('springBack').id })
    assert(!mine('winterBack').worn && !('off' in mine('winterBack')) && mine('fairyWings').worn)
    an('equip', { id: mine('winterBack').id })
    assert(seen().gear.includes('winterBack'))
    // Two rides: both add speed and wear out, the tailor's one is seen until it is hidden.
    an('equip', { id: mine('car').id })
    assert(Math.abs(me().speed - alone - R.vehicleSpeed(mine('car')) / 100) < 1e-9)
    assert.deepEqual(seen().gear.filter((k) => R.vehicleKeys.includes(k)), ['winterRide'])
    an('look', { id: mine('winterRide').id, on: false })
    assert.deepEqual(seen().gear.filter((k) => R.vehicleKeys.includes(k)), ['car'])
    const far = mine('car').distance || 0, own = mine('winterRide').distance || 0
    place(an, 960, 500)
    assert(mine('car').distance > far && mine('winterRide').distance > own)
    for (const k of ['fairyWings', 'car']) an('equip', { id: mine(k).id })
    an('look', { id: mine('winterRide').id, on: true })
    place(an, 900, 500)
    an.user().items = an.user().items.filter((o) => !['fairyWings', 'car', 'springBack'].includes(o.k))
  }

  // The beauty race counts clothes and the pet that is along.
  assert.equal(R.beauty(an.user().items).dress, 6 * (12 + 8) + 8 + 30)
  assert.equal(an().race.live.flower[0].id, an.id)

  // Actions: seen by everybody, once more stops it, walking stops it.
  assert.throws(() => an('emote', { what: 'constructor' }))
  assert.throws(() => an('play', { kind: 'emote' }))
  for (const what of Object.keys(P.emotes)) {
    an('emote', { what })
    assert.equal(P.emote(binh().fx, an.id, now)?.what, what)
    for (const still of [true, false]) assert(Number.isFinite(P.emotePose(P.emote(binh().fx, an.id, now), now + 500, still).up))
    now += 1000
  }
  an('emote', { what: 'angry' })
  assert.equal(P.emote(binh().fx, an.id, now), undefined)
  now += 1000
  an('emote', { what: 'sleep' })
  now += 120000
  assert.equal(P.emote(binh().fx, an.id, now)?.what, 'sleep', 'sleep goes on')
  place(an, 900, 500)
  assert.equal(P.emote(binh().fx, an.id, now)?.what, 'sleep', 'standing still is not walking')
  place(an, 905, 500)
  assert.equal(P.emote(binh().fx, an.id, now), undefined)

  // A selfie: three shots, then the pictures. Walking off in between means no picture, later it stays.
  now += 1000
  an('emote', { what: 'selfie' })
  assert.equal(P.photo(binh().fx, an.id, now), null)
  place(an, 900, 500)
  now += 5000
  assert.equal(P.photo(binh().fx, an.id, now), null)
  an('emote', { what: 'selfie' })
  now += 4600
  assert.equal(P.emote(binh().fx, an.id, now), undefined)
  assert.equal(P.photo(binh().fx, an.id, now).shot, 0)
  place(an, 905, 500)
  now += 5000
  assert.equal(P.photo(binh().fx, an.id, now).shot, 2)
  an('emote', { what: 'wave' })
  assert(P.photo(binh().fx, an.id, now))
  now += 1000
  an('emote', { what: 'selfie' })
  assert.equal(P.photo(binh().fx, an.id, now), null, 'a new one replaces the old pictures')
  now += 13000
  assert.equal(P.photo(binh().fx, an.id, now), null)

  // Faces travel as plain emoji.
  assert.equal(R.emoji.length, 32)
  an('chat', { msg: 'Chào 😂❤️' })
  assert.equal(db.chat.at(-1).msg, 'Chào 😂❤️')

  // The shop follows the season the GM puts on the square.
  assert.equal(sky.inSeason(now, 0), 'winter')
  assert.equal(sky.inSeason(now, 2), 'summer')
  // Songs vary between three instruments, other actions have none.
  const songs = new Set(Array.from({ length: 30 }, (_, i) => P.instrument({ what: 'sing', id: i + 1 })))
  assert.deepEqual([...songs].sort(), ['guitar', 'mic', 'stand'])
  assert.equal(P.instrument({ what: 'dance', id: 1 }), null)

  // Dances: chosen or left to the town, one may follow another, the same once more stops it.
  now += 1000
  assert.throws(() => an('emote', { what: 'dance', style: 'constructor' }))
  assert.throws(() => an('emote', { what: 'sing', style: 'robot' }))
  an('emote', { what: 'dance' })
  const chosen = P.emote(binh().fx, an.id, now).style
  assert(P.dances[chosen])
  // Stop it, or the loop below would when it starts with the same dance.
  now += 1000
  an('emote', { what: 'dance', style: chosen })
  for (const style of [...Object.keys(P.dances), 'moonwalk']) {
    now += 1000
    an('emote', { what: 'dance', style })
    const e = P.emote(binh().fx, an.id, now)
    assert.equal(e.style, style)
    // Every pose is a real one and stays on the carpet.
    for (let t = 0; t < 20000; t += 37) {
      const p = P.emotePose(e, now + t, false)
      assert([0, 1, 2, 3, 4, 5, 6, 7].includes(p.facing) && Number.isFinite(p.up) && Number.isFinite(p.stride) && Math.abs(p.dx || 0) <= 24 && Number.isFinite(p.tilt || 0), style + ' ' + t)
    }
  }
  now += 1000
  an('emote', { what: 'dance', style: 'moonwalk' })
  assert.equal(P.emote(binh().fx, an.id, now), undefined)
  // Every action has its own arms or face, toward us along the paving, and only known ones.
  for (const what of Object.keys(P.emotes))
    for (let t = 0; t < 4400; t += 53)
      for (const still of [true, false]) {
        const p = P.emotePose({ kind: 'emote', what, style: 'free', id: 7, at: 0 }, t, still)
        assert((p.act || p.facing > 5) && p.facing > 3, what + ' ' + t)
        for (const arm of p.act?.arms || []) assert(['down', 'up', 'upOut', 'in', 'apart', 'face', 'hip', 'gone'].includes(arm), what + ' ' + arm)
      }

  console.log('Tiệm may, slay, Hoa Khôi và hành động: ổn')
} finally {
  Date.now = real
}
