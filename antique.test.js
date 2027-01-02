// Diamond rank, boxes with keys, boxes of the holidays, and sealed lines.
const assert = require('node:assert/strict')
const R = require('./rules'), { milestones } = require('./achievements'), W = require('./wonder')
const real = Date.now
let now = Date.parse('2026-12-22T09:00:00+07:00')
Date.now = () => now
let db
const live = require('./live')
let api = live(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
let ids = 5000
const give = (who, k, more) => { const o = { id: ++ids, k, grade: 0, ...more }; who.user().items.push(o); return o }
try {
  // Every title has five ranks and every ladder a name for each.
  for (const [title, , steps] of milestones) assert(steps.length === 5 && steps.every((n, i) => !i || n > steps[i - 1]), title)
  for (const names of Object.values(R.ladders)) assert.equal(new Set(names).size, 6)
  assert.equal(R.rankName('x', 5), 'Kim cương')
  assert.equal(R.rankName(R.recordTitle, 4), 'Bạch kim')

  const an = join('An'), binh = join('Bình')
  an('gmLogin', { key: 'k' });
  for (const [who, room] of [[an, 0], [binh, 0]]) who('rent', { id: 6, room, days: 5, version: who().lots.find((l) => l.id === 6).version })
  const set = (more) => Object.assign(db.cfg, more)
  an.user().coins = 100000

  // Holiday attendance brings a box of the holiday, and sometimes a key.
  set({ keyDaily: 100 })
  const seen = an('daily').me.items
  assert(seen.some((o) => o.k === 'boxNoel'))
  assert(seen.some((o) => R.keyKinds.includes(o.k)))

  // The first attendance of a holiday is sure to bring its box, the later days follow the odds.
  const noel = () => an.user().items.filter((o) => o.k === 'boxNoel').length
  assert.equal(noel(), 1)
  set({ festDaily: 0 })
  now += 24 * 3600000
  an('daily')
  assert.equal(noel(), 1)
  set({ festDaily: 100 })
  now += 24 * 3600000
  an('daily')
  assert.equal(noel(), 2)
  // Pets from these boxes follow the number of the GM.
  for (const [festPet, all] of [[100, true], [0, false]]) {
    set({ festPet, festSuit: 0, batch: 20, waves: 1 })
    an('move', { area: 9, x: 600, y: 500 })
    an('rain', { keys: ['boxNoel'], delay: 0 })
    an()
    const inside = db.drops.filter((d) => d.o.k === 'boxNoel').map((d) => db.secrets[d.o.id])
    assert(inside.length)
    assert(inside.every((o) => R.pets.includes(o.k) === all), String(festPet))
    db.drops = []
    for (const o of inside) delete db.secrets[o.id]
  }

  // Keys are never sold, by the shop or by the depot.
  for (const k of [...R.keyKinds, 'platinum', 'diamond', ...Object.keys(R.festBoxes)]) assert.throws(() => an('buy', { key: k, price: 0, count: 1 }), k)
  assert.equal(R.depotQuote({ k: 'keyGold', grade: 0 }, db.cfg), null)

  // A box of each kind, straight from the sky, holds a prize the browser never sees.
  const rain = (k) => {
    an('move', { area: 9, x: 600, y: 500 })
    an('rain', { keys: [k], delay: 0 })
    const d = an().drops.find((v) => v.o.k === k)
    an.user().x = d.x; an.user().y = d.y
    an('pickup', { id: d.o.id })
    return an.user().items.find((o) => o.id === d.o.id)
  }
  set({ sealChance: 100, batch: 1, waves: 1 })
  for (const k of [...R.boxes, ...Object.keys(R.festBoxes)]) {
    const box = rain(k), prize = db.secrets[box.id]
    assert(R.goods[prize.k], k)
    assert(!JSON.stringify(an()).includes('"lines"'))
    const fee = R.openFee(k, an().me.perks, db.cfg), cash = an.user().coins, need = R.boxKeys[k]
    if (!need) {
      assert.throws(() => an('open', { id: box.id, key: true }))
      assert.equal(fee, 0)
      an('open', { id: box.id, fee })
    } else {
      an.user().items = an.user().items.filter((o) => o.k !== need)
      assert.throws(() => an('open', { id: box.id, key: true }), /chìa khoá/)
      assert.throws(() => an('open', { id: box.id, fee: 0 }))
      give(an, need)
      const got = an('open', { id: box.id, key: true })
      assert.equal(got.appraisal.key, need)
      assert.equal(an.user().coins, cash)
      assert(!an.user().items.some((o) => o.k === need))
    }
    assert(an.user().items.some((o) => o.id === prize.id) && !db.secrets[box.id])
    an.user().items = []
  }
  assert(db.cfg.fee.every((n, i, list) => !i || n > list[i - 1]))
  const paid = rain('diamond'), before = an.user().coins
  an('open', { id: paid.id, fee: 450 })
  assert.equal(an.user().coins, before - 450)

  // A sealed thing: known to have lines, not which, and none of them work.
  an.user().items = []
  let sealed
  for (let i = 0; i < 60 && !(sealed && db.secrets[sealed.id].lines.some((l) => l.n) && db.secrets[sealed.id].lines.some((l) => l.buff)); i++) {
    an.user().items = []
    sealed = rain('crown')
    assert.equal(sealed.seal, R.sealLines(sealed.grade))
  }
  const hidden = db.secrets[sealed.id].lines, stat = hidden.find((l) => l.n), help = hidden.find((l) => l.buff).buff
  an('equip', { id: sealed.id })
  const shut = an()
  assert(!JSON.stringify(shut).includes('"lines"'))
  assert.deepEqual(shut.me.perks.buffs, [])
  // It keeps its secret through a trade and a restart of the town.
  db = JSON.parse(JSON.stringify(db))
  api = live(db, (s) => (db = s), 'k')
  an()
  sealed = an.user().items.find((o) => o.id === sealed.id)
  const fee = R.sealFee(sealed, an().me.perks, db.cfg), purse = an.user().coins
  assert.throws(() => an('unseal', { id: sealed.id, fee: fee + 1 }))
  set({ sealOdds: 1, sealHard: 20, sealLuck: 0 })
  let tries = 0, reply
  do { reply = an('unseal', { id: sealed.id, fee: R.sealFee(sealed, an().me.perks, db.cfg) }); tries++ } while (reply.unseal.won && tries < 1)
  if (!reply.unseal.won) {
    assert(sealed.seal && db.secrets[sealed.id])
    assert.equal(an.user().coins, purse - fee)
    db.cfg.sealOdds = 100; db.cfg.sealHard = 0
    for (let i = 0; i < 200 && !reply.unseal.won; i++) reply = an('unseal', { id: sealed.id, fee: R.sealFee(sealed, an().me.perks, db.cfg) })
  }
  assert(reply.unseal.won && !sealed.seal && !db.secrets[sealed.id])
  assert.deepEqual(sealed.lines, hidden)
  const open = an()
  assert(open.me.perks.buffs.includes(help))
  assert.equal(open.me.stats[stat.stat] > shut.me.stats[stat.stat] || open.me.stats[stat.stat] >= an.user().base[stat.stat] + db.cfg.maxBonus, true)
  assert.throws(() => an('unseal', { id: sealed.id, fee }))
  an('equip', { id: sealed.id })
  assert(!an().me.perks.buffs.includes(help))

  // Pets, sets, rings and super-rare things carry no seal.
  for (const k of ['cat', 'springHat', 'ring', 'cassette', 'cake', 'medal']) assert(!R.sealable({ k, grade: 5 }), k)
  // The odds stay within bounds and fall with the grade.
  for (let g = 0; g < 6; g++) { const n = R.sealOdds({ k: 'crown', grade: g }, 0, R.defaults); assert(n >= 5 && n <= 95 && (!g || n < R.sealOdds({ k: 'crown', grade: g - 1 }, 0, R.defaults))) }

  // Three keys fuse into the next one.
  assert(W.fusable({ k: 'keyBronze', grade: 0 }) && !W.above({ k: 'keyDiamond', grade: 0 }))

  // An older save: four boxes in every table. Untouched fees move up, a GM's own numbers stay.
  const old = JSON.parse(JSON.stringify(db))
  Object.assign(old.cfg, { fee: [2, 5, 10, 20], rare: [1, 2, 3, 4], high: [10, 20, 40, 65], cursed: [8, 6, 4, 2], keyDaily: 25, dig: [33, 40, 12, 4, 1, 1.5, 0.5, 5, 2, 0.8, 0.2], search: [48, 28, 13, 4, 1, 0, 0, 4, 1.5, 0.4, 0.1] })
  delete old.cfg.boxGame
  api = live(old, (s) => (db = s), 'k')
  const cfg = an().cfg
  assert.deepEqual(cfg.fee, R.defaults.fee)
  assert.deepEqual(cfg.rare, [1, 2, 3, 4, 65, 85])
  assert.equal(cfg.dig.length, R.loot.length)
  assert.deepEqual([cfg.keyDaily, cfg.boxGame], [R.defaults.keyDaily, R.defaults.boxGame])
  an('gmLogin', { key: 'k' })
  an('config', { cfg })
} finally {
  Date.now = real
}
console.log('Diamond rank, keys, boxes and sealed lines OK')
