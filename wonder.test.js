// The wishing spirit's well, eggs, shared works and the packed item list.
const assert = require('node:assert/strict')
const fs = require('fs')
const R = require('./rules')
const W = require('./wonder')
const real = Date.now
let now = Date.parse('2026-07-01T12:00:00+07:00')
Date.now = () => now
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => { now += 1000; return api({ token, a, ...args }) }, { id, user: () => db.users.find((u) => u.id === id) })
}
let uid = 900000
const put = (who, k, grade = 0, more = {}) => {
  const o = { id: ++uid, k, grade, ...more }
  who.user().items.push(o)
  return o
}
try {
  const an = join('An'), ba = join('Ba')
  for (const who of [an, ba]) {
    who.user().coins = 1000000
    const l = who().lots.find((l) => l.kind === 'public')
    who('rent', { id: l.id, version: l.version, room: 0, days: 9 })
  }
  const at = ({ x, y }, who = an) => Object.assign(who.user(), { area: 9, x, y })
  const fee = R.defaults.fuseFee
  const fuse = (list, price) => an('wellFuse', { ids: list.map((o) => o.id), price })
  const offer = (list, price = W.offerFee(list, R.defaults)) => an('wellOffer', { ids: list.map((o) => o.id), price })
  const three = (k, grade, more) => [1, 2, 3].map(() => put(an, k, grade, more))
  const four = (k, grade) => [...three(k, grade), put(an, k, grade)]
  const high = (grade) => fee * 2 ** grade * (grade >= 3 ? R.defaults.fuseHigh : 1)

  // Sure results first: every chance at 100%.
  const usual = { ...db.cfg }
  const sure = () => Object.assign(db.cfg, { fuseRate: 100, fuseHard: 0, fuseLuck: 100, fuseMax: 100 })
  const never = () => Object.assign(db.cfg, { fuseMax: 1 })
  sure()
  an.user().base[0] = 60

  // The first thing climbs a star, the two that go along are gone. Only at the well.
  let list = four('hat', 0)
  at({ x: 200, y: 400 })
  assert.throws(() => fuse(list, fee), /Giếng Thần/)
  at(R.genie)
  const purse = an.user().coins, size = an.user().items.length
  assert.throws(() => fuse(list, fee - 1), /Phí đã thay đổi/)
  const done = fuse(list, fee).wonder
  assert.deepEqual([done.won, done.o.id, done.o.grade, done.o.star, an.user().coins, an.user().items.length], [true, list[0].id, 0, 1, purse - fee, size - 3])
  // Three stars, then the next grade without a star; what the stars gave stays. A thing just as good and a jar of bones may go along.
  const hat = list[0], path = []
  for (let i = 0; i < 23; i++) {
    path.push(hat.grade + '.' + (hat.star || 0))
    if (i === 22) break
    fuse([hat, put(an, 'hat', hat.grade, { star: hat.star || 0 }), put(an, 'hat'), put(an, 'fishBone')], high(hat.grade))
  }
  assert.deepEqual(path.slice(0, 5), ['0.1', '0.2', '0.3', '1.0', '1.1'])
  assert.deepEqual([path[22], hat.plus], ['5.3', 18])
  assert.throws(() => fuse([hat, ...three('hat', 5)], high(5)), /cao nhất/)
  // Mixed kinds, the wrong number, the same thing twice, souvenirs, worn and foreign things are refused.
  assert.throws(() => fuse([put(an, 'hat'), put(an, 'shirt'), put(an, 'hat'), put(an, 'hat')], fee), /cùng loại/)
  assert.throws(() => fuse(three('hat', 0), fee), /đủ 4 món/)
  assert.throws(() => fuse([{ id: -1 }, ...three('hat', 0)], fee), /đủ 3 món/)
  const one = put(an, 'hat')
  assert.throws(() => fuse([one, one, one, one], fee), /đủ 4 món/)
  for (const bad of [put(an, 'hat', 0, { worn: true }), put(an, 'medal'), put(an, 'ring'), put(an, 'hat', 0, { signed: 'An' }), put(an, 'hat', 0, { broken: true }), put(ba, 'hat')])
    assert.throws(() => offer([bad, put(an, 'hat'), put(an, 'hat')], 20), /không ném/)
  // Nothing better than the first thing goes along, by grade or by star. Nothing is lost when it is refused.
  for (const [main, other] of [[[0], [1]], [[1], [1, 1]], [[1, 2], [2]], [[0, 3], [1]]]) {
    const all = [put(an, 'shirt', main[0], { star: main[1] }), put(an, 'shirt', other[0], { star: other[1] }), put(an, 'fishBone'), put(an, 'fishBone')], coins = an.user().coins
    assert.throws(() => fuse(all, high(main[0])), /không được cao hơn/)
    assert(all.every((o) => an.user().items.includes(o)) && an.user().coins === coins)
  }
  // Bones do not stand in for keys, boxes, eggs, flowers and super-rare things, and lead nothing themselves.
  for (const k of ['keyBronze', 'bronze', 'eggGrass', 'daisy', 'cassette'].filter((k) => R.goods[k])) {
    const main = put(an, k, k === 'cassette' ? 5 : 0)
    assert.throws(() => fuse([main, put(an, 'fishBone'), put(an, 'fishBone')], W.fuseFee(main, R.defaults)), /Hũ xương cá chỉ/)
  }
  assert.throws(() => fuse([1, 2, 3].map(() => put(an, 'fishBone')), fee), /cao nhất/)
  // Taking apart: one grade lower with the same stars, three jars, and the points of three stars go.
  const split = (o, grade = o.grade) => an('wellSplit', { id: o.id, grade })
  const bones = () => an.user().items.filter((o) => o.k === 'fishBone').length
  const coat = put(an, 'shirt', 3, { star: 2, plus: 11 }), had3 = bones(), money = an.user().coins
  assert.throws(() => split(coat, 2), /thay đổi/)
  assert(split(coat).wonder.split)
  assert.deepEqual([coat.grade, coat.star, coat.plus, bones() - had3, an.user().coins], [2, 2, 8, 3, money])
  split(coat); split(coat)
  assert.deepEqual([coat.grade, coat.star, coat.plus], [0, 2, 2])
  assert.throws(() => split(coat), /không phân rã/)
  for (const bad of [put(an, 'fox', 3, { pet: { level: 1 } }), put(an, 'cassette', 5), put(an, 'bronze'), put(an, 'fishBone')]) assert.throws(() => split(bad), /không phân rã/)
  for (const bad of [put(an, 'shirt', 2, { worn: true }), put(an, 'shirt', 2, { signed: 'An' }), put(ba, 'shirt', 2)]) assert.throws(() => split(bad), /không phân rã/)
  const far = put(an, 'shirt', 2)
  at({ x: 200, y: 400 })
  assert.throws(() => split(far), /Giếng Thần/)
  at(R.genie)
  // Up a grade and down again always costs more bones than it brings, also for rides.
  for (const k of ['shirt', 'car']) assert((W.need({ k, grade: 0 }, R.defaults) - 1) * (W.STARS + 1) > W.BONES, k)
  // Points never grow by going round.
  const round = put(an, 'hat')
  for (let i = 0; i < 3; i++) { for (let j = 0; j < 4; j++) fuse([round, ...[1, 2, 3].map(() => put(an, 'fishBone'))], high(round.grade)); assert.deepEqual([round.grade, round.plus], [1, 3]); split(round); assert.deepEqual([round.grade, round.star, round.plus], [0, undefined, undefined]) }
  // The depot takes a jar for next to nothing, no shop sells it.
  assert.equal(R.depotQuote({ k: 'fishBone', grade: 0 }, R.defaults).offer, 1)
  assert.throws(() => an('buy', { key: 'fishBone', price: 0 }))
  an.user().items = an.user().items.filter((o) => !['fishBone', 'keyBronze', 'bronze', 'eggGrass', 'daisy', 'cassette'].includes(o.k) && o !== round)
  // Super-rare things climb stars as well, three points each.
  const tape = put(an, 'cassette', 5)
  for (const n of [1, 2, 3]) {
    fuse([tape, put(an, 'cassette', 5), put(an, 'cassette', 5)], R.defaults.fuseRelic * n)
    assert.deepEqual([tape.grade, tape.star, tape.plus], [5, n, 3 * n])
  }
  assert.throws(() => fuse([tape, put(an, 'cassette', 5), put(an, 'cassette', 5)], 4000), /cao nhất/)
  const before = an().me.stats[2]
  tape.worn = true
  assert.equal(an().me.stats[2] - before, 7 + 5 + 9)
  tape.worn = false
  // Rides are faster and stars are worth a little at the depot, less than a grade.
  assert.equal(R.vehicleSpeed({ k: 'car', grade: 1, plus: 2 }) - R.vehicleSpeed({ k: 'car', grade: 1 }), 2)
  const worth = (grade, star) => R.depotQuote({ k: 'car', grade, star }, R.defaults).offer
  assert(worth(0, 3) > worth(0) && worth(0, 3) < worth(1))
  // Boxes, eggs and flowers have no stars, they climb from kind to kind.
  for (const [from, to] of [['wood', 'bronze'], ['eggGrass', 'eggCloud'], ['daisy', 'sunflower'], ['lotus', 'orchid']]) {
    list = three(from, 0)
    const got = fuse(list, W.fuseFee(list[0], R.defaults)).wonder.o
    assert.deepEqual([got.k, got.star], [to, undefined])
    assert(!an.user().items.some((o) => list.includes(o)))
  }
  assert(db.secrets[an.user().items.find((o) => o.k === 'bronze').id], 'a fused box has something inside')
  assert.deepEqual(W.above({ k: 'gold', grade: 0 }), ['platinum', 0, 0])
  assert.equal(W.above({ k: 'diamond', grade: 0 }), null)
  assert.deepEqual(W.above({ k: 'keyGold', grade: 0 }), ['keyPlatinum', 0, 0])
  assert.equal(W.above({ k: 'apple', grade: 0 }), null)

  // A pet stays itself: name, level, wins and buffs, only stronger.
  const pet = (level, name) => ({ pet: { name, level, xp: 5, hp: 100, stats: [level, 20, 99], wins: level, losses: 0, bonuses: [1, 0, 0, 0, 0], buffs: ['tamer', 'bargain'] } })
  const cam = put(an, 'fox', 2, pet(9, 'Cam')), stat = R.goods.fox[5], had = cam.pet.bonuses[stat]
  for (let i = 0; i < 4; i++) fuse([cam, i % 2 ? put(an, 'fishBone') : put(an, 'fox', 1, pet(1, ''))], fee * 4)
  assert.deepEqual([cam.grade, cam.star, cam.pet.level, cam.pet.name, cam.pet.wins, cam.pet.stats, cam.pet.bonuses[stat] - had], [3, undefined, 9, 'Cam', 9, [17, 28, 100], 4])
  assert.deepEqual([cam.pet.buffs.slice(0, 2), new Set(cam.pet.buffs).size], [['tamer', 'bargain'], 3])

  // Failure: the first thing is untouched, the others, the clover and the fee are gone.
  never()
  let lost
  for (let i = 0; i < 9 && !lost; i++) {
    const main = put(an, 'shirt', 1, { star: 2, plus: 2 }), rest = three('shirt', 0), leaf = put(an, 'clover4'), coins = an.user().coins
    const reply = an('wellFuse', { ids: [main, ...rest].map((o) => o.id), price: fee * 2, clover: 'clover4' })
    assert(!an.user().items.some((o) => rest.includes(o) || o === leaf))
    assert.equal(an.user().coins, coins - fee * 2)
    if (reply.wonder.won) continue
    lost = true
    assert.match(reply.feedback, /thất bại/)
    assert(an.user().items.includes(main))
    assert.deepEqual([main.grade, main.star, main.plus], [1, 2, 2])
  }
  assert(lost)
  Object.assign(db.cfg, usual)
  list = four('shirt', 0)
  assert.throws(() => an('wellFuse', { ids: list.map((o) => o.id), price: fee, clover: 'cloverUS' }), /chưa có/)
  assert.throws(() => an('wellFuse', { ids: list.map((o) => o.id), price: fee, clover: 'hat' }), /Không có/)
  assert(list.every((o) => an.user().items.includes(o)))
  // The chance: harder higher up, better with luck and clovers, never certain.
  const odds = (grade, star, luck = 0, leaf) => W.fuseOdds({ k: 'hat', grade, star }, luck, leaf, R.defaults).total
  assert.deepEqual([odds(0), odds(0, 1), odds(0, 3), odds(1), odds(5, 2)], [90, 85, 75, 82, 40])
  assert.deepEqual([odds(5, 2, 50), odds(5, 2, 50, 'clover3'), odds(5, 2, 50, 'cloverUS'), odds(0, 0, 100, 'cloverUS')], [50, 55, 80, 95])
  an.user().base[0] = 50
  let wins = 0
  for (let i = 0; i < 400; i++) {
    an.user().items = []
    wins += fuse([put(an, 'hat', 5, { star: 2 }), ...three('hat', 0)], high(5)).wonder.won
    an.user().coins = 1000000
  }
  assert(wins > 145 && wins < 255, 'about half of 400: ' + wins)

  // Offerings: chances add up, follow the mean and never fall below it.
  const g = (...v) => v.map((grade) => ({ k: 'hat', grade }))
  assert.deepEqual(W.offerOdds(g(0, 0, 0)), [9000, 700, 200, 70, 20, 10])
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let c = 0; c < 6; c++) {
    const odds = W.offerOdds(g(a, b, c))
    assert.equal(odds.reduce((x, y) => x + y, 0), 10000)
    assert(odds.every((n) => n >= 0) && odds.slice(0, Math.floor((a + b + c) / 3)).every((n) => !n))
  }
  let common = 0
  for (let i = 0; i < 300; i++) {
    an.user().items = []
    const o = offer([put(an, 'apple'), put(an, 'hat'), put(an, 'daisy')]).wonder.o
    assert(R.goods[o.k][4])
    if (!o.grade) common++
  }
  assert(common > 245 && common < 292, 'nine in ten stay common: ' + common)
  for (let i = 0; i < 40; i++) {
    an.user().items = []
    assert(R.festive[offer([put(an, 'zodRat'), put(an, 'ghostPal'), put(an, 'conePal')]).wonder.o.k])
    an.user().items = []
    assert(R.pets.includes(offer(three('cat', 5)).wonder.o.k))
  }
  // Bones count as plain things. With a pet among them a pet comes back.
  assert.deepEqual(W.offerOdds([{ k: 'hat', grade: 3 }, { k: 'fishBone' }, { k: 'fishBone' }]), W.offerOdds(g(1, 1, 1)))
  for (let i = 0; i < 20; i++) {
    an.user().items = []
    assert(R.pets.includes(offer([put(an, 'cat'), put(an, 'fishBone'), put(an, 'fishBone')]).wonder.o.k))
    an.user().items = []
    assert(!R.pets.includes(W.pool([{ k: 'fishBone' }], 50)[0]) && R.goods[offer(three('fishBone', 0)).wonder.o.k][4])
  }
  an.user().items = []
  assert.throws(() => (an.user().coins = 0, offer(three('hat', 0))), /chưa đủ tem/)
  assert.equal(an.user().items.filter((o) => o.k === 'hat').length, 3, 'nothing is lost without the fee')
  an.user().coins = 1000000

  // Eggs bring a pet of their own tiers. A full bag keeps the egg.
  an.user().items = []
  const price = R.goods.eggDragon[2]
  an('buy', { key: 'eggDragon', price, count: 60 })
  let pets = 0
  for (const o of an.user().items.filter((o) => o.k === 'eggDragon').slice(0, 48)) {
    const got = an('eggSmash', { id: o.id }).wonder.o
    assert(R.tierOf(got.k) >= 2 && got.grade >= 1 && got.pet)
    pets++
  }
  assert.equal(pets, 48)
  const spare = an.user().items.find((o) => o.k === 'eggDragon')
  assert.throws(() => an('eggSmash', { id: spare.id }), /đầy/)
  assert(an.user().items.includes(spare))
  for (const e of Object.values(W.eggs)) assert.deepEqual([e.tiers, e.grades].map((v) => v.reduce((a, b) => a + b)), [100, 100])

  // The landmark can take a part off the fees and help a fusion.
  assert.equal(W.fuseFee({ k: 'hat', grade: 0 }, R.defaults, 10), fee * 0.9)
  assert.equal(W.fuseOdds({ k: 'hat', grade: 2 }, 0, '', R.defaults, 5).total, W.fuseOdds({ k: 'hat', grade: 2 }, 0, '', R.defaults).total + 5)

  // Sunday's sure prize needs enough buyers.
  const buyers = R.defaults.lottoBuyers
  assert.equal(an().lottery.buyers, 0)
  assert(buyers >= 2)

  // Packed lists come back in the same order with the same ids.
  const bag = Array.from({ length: 200 }, (_, i) => (i % 5 ? { id: 3 * i + 1, k: i % 2 ? 'daisy' : 'rose', grade: 0 } : { id: 3 * i + 1, k: 'cat', grade: 1, pet: { level: i } }))
  const small = JSON.stringify(R.packItems(bag))
  assert.deepEqual(R.unpackItems(JSON.parse(small)), bag)
  assert(small.length < JSON.stringify(bag).length / 2)
  // A town saved packed wakes up whole.
  const saved = JSON.parse(JSON.stringify({ ...db, users: db.users.map((u) => ({ ...u, items: R.packItems(u.items) })) }))
  let again
  const second = require('./live')(saved, (s) => (again = s), 'k')
  second({ a: 'poll', token: db.users[0].token })
  assert.deepEqual(saved.users[0].items.map((o) => o.id), db.users[0].items.map((o) => o.id))
  console.log('Wishing well, eggs, shared works and packed items OK')
} finally {
  Date.now = real
}
