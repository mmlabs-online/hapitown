const assert = require('node:assert/strict')
const crypto = require('crypto')
const create = require('./live')
const R = require('./rules')
// The one-time welcome stamps are covered in welcome.test.js.
R.defaults.welcome = 0
const realTime = Date.now
let now, db, api
Date.now = () => now
const DAY = 86400000
function restart() {
  api = create(db && JSON.parse(JSON.stringify(db)), (s) => (db = s), 'gm-secret')
}
// Digs like a careful player: always the hole that splits the remaining places best.
function digOut(probe,n=9){
 const {yardGames:g}=require('./square')
 let left=Array.from({length:n*n},(_,i)=>i)
 for(let turn=1;turn<=g.shovels;turn++){
  let best,size=Infinity
  for(const cell of left){
   const groups={}
   for(const x of left)groups[g.distance(cell,x,n)]=(groups[g.distance(cell,x,n)]||0)+1
   const worst=Math.max(...Object.values(groups))
   if(worst<size){best=cell;size=worst}
  }
  const away=probe(best).at(-1)[1]
  if(!away)return turn
  left=left.filter(x=>x!==best&&g.distance(best,x,n)===away)
 }
}
function reset(date = '2026-05-02T00:00:00+07:00') {
  db = null
  now = Date.parse(date)
  restart()
}
function join(name, hair = 0) {
  const { token } = api({ a: 'join', birth: '1999-03-03', name, hair }).me
  return (a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ token, a, ...args })))
}
function rent(who, days = 14, id = 6, room = 0) {
  const l = who().lots.find((v) => v.id === id)
  return who('rent', { id, days, version: l.version, room })
}
// Nobody dodges a blow or talks their way out of camp sooner.
const plain = () => db.users.forEach((u) => { u.base[2] = 0; u.base[4] = 0 })
const adm = (u) => u('gmLogin', { key: 'gm-secret' })
function config(u, changes) {
  return u('config', { cfg: { ...u().cfg, ...changes } })
}
function find(u, k) {
  return u().me.items.find((o) => o.k === k)
}
function buy(u, key) {
  return u('buy', { key, price: key === 'thread' ? u().cfg.thread : R.goods[key][2] })
}
function drop(u, o) {
  u('drop', { id: o.id, place: 'ground', confirm: true })
}
function move(u, x = 505, y = 410) {
  u('move', { area: 9, x, y })
}
function claim(u, o) {
  u('pickup', { id: o.id })
}
function testWorld() {
  reset()
  const a = join('Mai'),
    b = join('An')
  assert.equal(a().level, 'shelter')
  assert.throws(() => a('chat', { msg: 'Hi' }))
  assert.throws(() => a('config', { cfg: R.defaults }))
  adm(a)
  assert.throws(() => config(a, { dig: Array(11).fill(1) }))
  assert.throws(() => config(a, { search: Array(11).fill(0) }))
  config(a, { seconds: 1, work: 110, thread: 2, batch: 1, waves: 1, recovery: 100 })
  a('work')
  assert.throws(() => a('work'))
  now += 1000
  a('work')
  rent(a)
  rent(b, 2)
  assert.equal(
    a().me.base.reduce((x, y) => x + y, 0),
    190,
  )
  move(a)
  move(b)
  buy(a, 'hat')
  const o = find(a, 'hat')
  a('equip', { id: o.id })
  assert(a().me.hat)
  assert.throws(() => drop(a, o))
  a('equip', { id: o.id })
  drop(a, o)
  now += 59000
  restart()
  assert.equal(a().drops.length, 1)
  claim(b, o)
  assert.throws(() => claim(a, o))
  assert(!JSON.stringify(a()).includes(b().me.token))
  b('send', { id: o.id, to: a().me.id })
  a('sell', { id: o.id, price: 3, minutes: 1 })
  const sale = b().listings.find((e) => e.o)
  b('trade', { id: sale.id, action: 'bid', price: 3 })
  assert.throws(() => a('trade', { id: sale.id, action: 'cancel' }))
  now += 60000
  restart()
  assert(find(b, 'hat'))
  assert(!find(a, 'hat'))
  adm(a)
  a('rain', { keys: ['gold'], delay: 0 })
  const d = a().drops[0]
  assert(d && !JSON.stringify(d).includes('prize'))
  move(a, d.x, d.y)
  claim(a, d.o)
  const box = find(a, 'gold')
  // The purse holds too little for the keeper, so a key opens it.
  assert.throws(() => a('open', { id: box.id, fee: 90 }))
  db.users.find((u) => u.id === a().me.id).items.push({ id: 987654, k: 'keyGold', grade: 0 })
  a('open', { id: box.id, key: true })
  assert.throws(() => a('open', { id: box.id, fee: 90 }))
  for (let i = 0; i < 4; i++) {
    a('work')
    now += 1100
    a('work')
  }
  const signed = a().me.items.find((o) => o.title === 'Kế hoạch nhỏ')
  assert(signed)
  a('send', { id: signed.id, to: b().me.id })
  b('destroy', { id: signed.id, confirm: true })
  move(b, 1272, 800)
  b('drop', { id: signed.id, place: 'sand' })
  move(a, 1272, 800)
  const task = a('beginTask', { task: 'dig' }).job
  assert.throws(() => a('finishTask', { job: task.id }))
  assert(digOut((cell) => a('digCell', { job: task.id, cell }).job.holes))
  now += 4000
  a('finishTask', { job: task.id })
  const found = a().me.items.find((o) => o.id === signed.id)
  assert.equal(found.signed, 'Mai')
  assert.equal(found.broken, 'Bị An phá huỷ')
  assert.equal(db.sand.length, 0)
  assert.throws(() => a('finishTask', { job: task.id }))
  b('destroy', { id: o.id, confirm: true })
  assert(!find(b, 'hat'))
}
function testHousing() {
  reset()
  const gm = join('GM')
  adm(gm)
  config(gm, { start: 5000, minutes: 1, houses: 16 })
  const a = join('A'),
    b = join('B')
  rent(a, 1)
  const bid = a().listings.find((x) => x.hotel)
  a('trade', { id: bid.id, action: 'bid', price: 25 })
  now = bid.end
  const l = a().lots[4]
  assert(l.owner === a().me.id)
  a('rate', { id: 5, room: 0, price: 6, version: l.version })
  now += 1
  assert.throws(() => rent(b, 7, 5))
  const amount = a().me.coins
  rent(b, 2, 5)
  assert.equal(a().me.coins, amount + 12)
  const flat = a('flat', { price: 300, tower: 5 }).lots.find((x) => x.kind === 'flat')
  assert.equal(flat.address, 'CC5-1')
  assert.equal(flat.name, 'Căn hộ A')
  assert.throws(() => a('flat', { price: 300, tower: 1 }))
  a('listHome', { id: flat.id, version: flat.version, price: 8, minutes: 1 })
  const e = b().listings.find((x) => x.lot === flat.id)
  config(gm, { start: 18 })
  const social = join('C')
  social('social')
  assert.throws(() => social('lotto', { price: 2, count: 1, number: '123' }))
  social('trade', { id: e.id, action: 'bid', price: 8 })
  assert.equal(social().level, 'social')
  now += 60001
  restart()
  assert.equal(social().level, 'resident')
  assert(!social().me.social)
  assert.equal(social().lots.find((x) => x.owner === social().me.id).address, 'CC5-1')
  assert.equal(a().level, 'shelter')
  now = l.end
  assert.equal(b().level, 'shelter')
  assert(a().listings.some((x) => x.hotel))
}
function testRadio() {
  reset()
  const { songs } = require('./rules')
  const a = join('An')
  rent(a, 1)
  a('requestSong', { track: 3 })
  assert.equal(a().track, 3)
  assert(a().chat.some((m) => m.msg.includes(songs[3].name)))
  assert.throws(() => a('requestSong', { track: songs.length }))
  const { sync } = a()
  now += songs[3].seconds * 1000 - 1
  assert.equal(a().track, 3)
  now++
  api.settle()
  assert.deepEqual([a().track, a().start], [4, now])
  // Browsers that only ask for changes hear about it too.
  const brief = a('poll', { sync })
  assert.deepEqual([brief.track, brief.start], [4, now])
  a('requestSong', { track: songs.length - 1 })
  a('song')
  assert.equal(a().track, 0)
}
function testCalendar() {
  reset('2026-05-25T16:59:40+07:00')
  const a = join('An')
  adm(a)
  config(a, { start: 300, cardLimit: 3 })
  const b = join('Bình')
  rent(a, 3)
  rent(b, 12)
  assert.throws(() => b('policy', { policy: { ...R.basePolicy, rehabMinutes: 0 } }))
  b('policy', { policy: { ...R.basePolicy, rehabMinutes: 7 } })
  assert.equal(a().policy.rehabMinutes, 5)
  assert.throws(() => a('lotto', { number: '007', price: 2, count: 1 }))
  a('lotto', { number: '111', price: 2, count: 2 })
  b('lotto', { number: '111', price: 2, count: 1 })
  b('donate', { amount: 1 })
  const old = crypto.randomInt
  now += 20000
  try {
    crypto.randomInt = () => 0
    api.settle()
  } finally {
    crypto.randomInt = old
  }
  const q = a().lottery
  assert.equal(q.results[0].each, 5)
  assert(a().chat.some((m) => m.airId && m.msg.includes('An (10 tem)') && m.msg.includes('Bình (5 tem)')))
  assert.equal(q.fund, 12)
  assert.equal(q.date, '2026-05-26')
  now += 7 * 3600000 - 22300
  move(a)
  move(b)
  plain()
  for (let i = 0; i < 3; i++) {
    now += 7100
    b()
    a('attack', { id: 2 })
  }
  now += 1000
  assert(a().me.rehab)
  assert(a().forced)
  assert.throws(() => a('chat', { msg: 'X' }))
  assert(!a('vote', { id: 1 }).forced)
  assert(a().me.rehab)
  a('vote', { id: 2 })
  b('vote', { id: 2 })
  now = Date.parse('2026-05-31T00:00:00+07:00')
  assert.throws(() => b('vote', { id: 1 }))
  now += 16 * 3600000
  assert.equal(a().election.winner.id, 2)
  now += 8 * 3600000
  assert.equal(a().chief, 2)
  assert.equal(a().policy.rehabMinutes, 7)
  assert.equal(a().me.month.prize, 0)
  b('post', { body: 'Tháng mới' })
  assert.equal(a().posts[0].body, 'Tháng mới')
  move(a)
  move(b)
  plain()
  for (let i = 0; i < 3; i++) {
    now += 7100
    a()
    b('attack', { id: 1 })
  }
  assert.equal(b().me.rehab.end, now + 7 * 60000)
}
function testWedding() {
  reset()
  const a = join('An')
  adm(a)
  config(a, { start: 500, thread: 2, waves: 1, batch: 1 })
  const b = join('Bình')
  const guests = Array.from({ length: 10 }, (_, i) => join('Guest' + i))
  for (const u of [a, b, ...guests]) rent(u, 1)
  db.users.find((u) => u.name === 'Bình').birth = '05-02'
  b('birth', { share: true })
  b('birthday')
  a('wish', { id: 2, text: 'Chúc mừng!' })
  assert.equal(b().me.cards.length, 1)
  a('propose', { id: 2 })
  b('accept', { id: 1, yes: true })
  for (const key of R.vows) {
    buy(b, key)
    b('send', { id: find(b, key).id, to: 1 })
  }
  assert.throws(() => a('marry', { id: 2, price: 30 }))
  for (const g of guests) a('invite', { id: g().me.id })
  b('gift', { id: 1, amount: 20 })
  const wallet = b().me.coins
  a('marry', { id: 2, price: 30 })
  assert.equal(a().townStats.couples, 1)
  assert(b().chat.some((m) => m.airId && m.msg.includes('Tiệc cưới diễn ra')))
  assert.equal(b().me.coins, wallet)
  assert(!find(a, 'thread'))
  guests[0]('card', { id: a().weddings[0].id, amount: 11, text: 'Mừng hai bạn' })
  now += 3600000
  restart()
  assert.equal(b().me.coins, wallet + 5)
  adm(a)
  a('rain', { keys: ['scissors'], delay: 0 })
  const d = b().drops[0]
  move(b, d.x, d.y)
  claim(b, d.o)
  b('divorce', { price: 20 })
  assert(!find(b, 'scissors'))
  assert(a().chat.some((m) => m.airId && m.msg.includes('thủ tục ly hôn')))
  assert(a().weddings[0].closed)
  assert.equal(a().townStats.couples, 0)
  move(a, R.depot.x, R.depot.y)
  move(b, R.depot.x, R.depot.y)
  const id = find(a, 'ring').id
  a('destroy', { id, confirm: true })
  const ring = find(a, 'ring')
  const { offer, price } = R.depotQuote(ring, a().cfg)
  assert.throws(() => a('depotSell', { id, price: offer }))
  a('depotSell', { id, price: offer, confirm: true })
  b('depotBuy', { id: b().depot[0].id, price })
  assert.deepEqual(
    b().me.items.find((o) => o.id === id),
    ring,
  )
}
function testLimits() {
  reset()
  const a = join('An'),
    b = join('Bình')
  adm(a)
  config(a, { stuffLimit: 1, miniThread: 0, miniScissors: 0, flowerGame: 0, keyGame: 0, boxGame: 0 })
  rent(a, 1)
  rent(b, 1)
  move(a)
  move(b)
  buy(a, 'cake')
  buy(b, 'cake')
  // Not alike, so the two cannot share a place.
  db.users[1].items.find((o) => o.k === 'cake').grade = 1
  const o = find(a, 'cake')
  const before = a().me.coins
  assert.throws(() => a('send', { id: o.id, to: 2, amount: 4 }))
  assert.equal(a().me.coins, before)
  drop(a, o)
  assert.throws(() => claim(b, o))
  assert(a().drops.some((x) => x.o.id === o.id))
  const task = b('challenge', { key: 'pastry' }).challenge
  assert.throws(() => b('attempt', { seq: task.seq }))
  now += 7000
  b('attempt', { seq: task.seq })
  assert.throws(() => b('attempt', { seq: task.seq }))
  assert.equal(b().me.pending.length, 1)
  b('eat', { id: find(b, 'cake').id })
  b('collect', { id: b().me.pending[0].id })
  assert(find(b, 'pastry'))
  const cfg = a().cfg
  config(a, { daily: 9 })
  const entry = a().audit[0]
  a('restore', { id: entry.id })
  assert.deepEqual(a().cfg, cfg)
  a('gmExit')
  assert.throws(() => config(a, { daily: 15 }))
  assert(!b().audit)
}
try {
  testDepot()
  testAir()
  testCommunityEvents()
  testSpecialPets()
  testPetVariation()
  testPets()
  testNewStock()
  testSync()
  testRehab()
  testRehabFines()
  testTownStats()
  testGarage()
  testExpiry()
  testPetals()
  testWell()
  testBulkMarket()
  testLimits()
  testWorld()
  testHousing()
  testCalendar()
  testRadio()
  testWedding()
  console.log('Live town · world, economy, clock and family OK')
} finally {
  Date.now = realTime
}

function testDepot() {
  reset()
  for (const k of Object.keys(R.goods)) {
    if (k === 'tem' || R.keyKinds.includes(k)) continue
    let previous = 0
    for (let grade = 0; grade < R.grades.length; grade++) {
      const q = R.depotQuote({ k, grade }, R.defaults)
      assert(q.offer > previous && q.price > q.offer, k)
      previous = q.offer
    }
  }
  assert.equal(R.depotQuote({ k: 'pearl', signed: 'Lan' }, R.defaults).offer, 16)
  assert.equal(R.depotQuote({ k: 'pearl' }, R.defaults).offer, 8)
  const a = join('Ba')
  adm(a)
  config(a, { start: 500, wearLimit: 1, batch: 1, waves: 1 })
  const b = join('Hà'),
    c = join('Hùng')
  for (const who of [a, b, c]) rent(who, 1)
  const visit = (who) => move(who, R.depot.x - 45, R.depot.y + 8)
  buy(a, 'hat')
  const id = find(a, 'hat').id
  const sell = () => a('depotSell', { id, price: 2 })
  assert.throws(sell)
  visit(a)
  a('equip', { id })
  assert.throws(sell)
  a('equip', { id })
  assert.throws(() => a('depotSell', { id, price: 99 }))
  const before = a().me.coins
  sell()
  assert.equal(a().me.coins, before + 2)
  assert(!find(a, 'hat'))
  assert.throws(sell)
  assert.deepEqual(b().depot, [])
  visit(b)
  const stock = b().depot[0]
  assert.equal(stock.price, 3)
  const take = (who) => who('depotBuy', { id: stock.id, price: stock.price })
  assert.throws(() => take(c))
  visit(c)
  assert.throws(() => c('depotBuy', { id: stock.id, price: 1 }))
  for (const k of ['bento', 'bento', 'bento', 'sponge']) buy(a, k)
  assert.equal(a().me.coins, 0)
  assert.throws(() => take(a))
  config(a, { depotMargin: 80 })
  restart()
  assert.deepEqual(b().depot, [stock])
  buy(b, 'pants')
  const money = b().me.coins
  assert.throws(() => take(b))
  assert.equal(b().me.coins, money)
  const balance = c().me.coins
  take(c)
  assert.equal(c().me.coins, balance - 3)
  assert.equal(find(c, 'hat').id, id)
  assert.throws(() => take(b))
  assert.equal(a().depot.length, 0)
  adm(a)
  a('rain', { keys: ['gold'], delay: 0 })
  const drop = b().drops[0]
  move(b, drop.x, drop.y)
  claim(b, drop.o)
  visit(b)
  const box = find(b, 'gold')
  const prize = db.secrets[box.id]
  b('depotSell', { id: box.id, price: R.depotQuote(box, b().cfg).offer })
  const entry = c().depot[0]
  c('depotBuy', { id: entry.id, price: entry.price })
  c('destroy', { id, confirm: true })
  const opened = c('open', { id: box.id, fee: c().cfg.fee[3] })
  assert.deepEqual(opened.appraisal, { id: prize.id, box: 'gold', fee: c().cfg.fee[3] })
  assert(!c().appraisal)
  assert(c().me.items.some((o) => o.id === prize.id))
}

function testCommunityEvents() {
  reset()
  const gm = join('Hà')
  adm(gm)
  config(gm, { start: 20000, batch: 1, waves: 1, relicGold: 100, relicDig: 1000 })
  const a = join('Lâm')
  const firstVilla = a().lots.find((l) => l.kind === 'villa')
  const purchase = (user, l) => user('buyHome', { id: l.id, version: l.version, price: l.sale })
  purchase(a, firstVilla)
  const notices = (pattern) => gm().chat.filter((m) => m.airId && pattern.test(m.msg))
  assert.equal(notices(/Lâm vừa mua Biệt thự/).length, 1)
  config(gm, { airVilla: 0, airRain: 0 })
  assert.throws(() => config(gm, { airVilla: 2 }))
  restart()
  adm(gm)
  const b = join('Mai')
  purchase(
    b,
    b().lots.find((l) => l.kind === 'villa' && !l.owner),
  )
  assert.equal(notices(/Mai vừa mua/).length, 0)
  const rain = (key) => {
    gm('rain', { keys: [key], delay: 0 })
    const d = a().drops[0]
    move(a, d.x, d.y)
    claim(a, d.o)
    return find(a, key)
  }
  const relic = rain('cassette')
  assert.equal(relic.grade, 5)
  assert.equal(notices(/Mưa vật phẩm/).length, 0)
  assert.equal(notices(/siêu hiếm/).length, 1)
  assert.throws(() => buy(a, 'retroWatch'))
  a('equip', { id: relic.id })
  assert(a().me.gear.includes('cassette'))
  a('equip', { id: relic.id })
  drop(a, relic)
  move(b, a().me.x, a().me.y)
  claim(b, relic)
  assert.equal(notices(/siêu hiếm/).length, 1)
  const box = rain('gold')
  const opened = a('open', { id: box.id, fee: a().cfg.fee[3] })
  assert(R.relics.includes(opened.me.items.find((x) => x.id === opened.appraisal.id).k))
  assert.equal(notices(/siêu hiếm/).length, 2)
  config(gm, { airRelic: 0 })
  move(a, 1272, 800)
  const task = a('beginTask', { task: 'dig' }).job
  assert(digOut((cell) => a('digCell', { job: task.id, cell }).job.holes))
  now += 4000
  a('finishTask', { job: task.id })
  assert.equal(a().me.items.filter((x) => R.relics.includes(x.k)).length, 2)
  assert.equal(notices(/siêu hiếm/).length, 2)
  now += 1000
  move(a, 505, 410)
  const idle = a().me.idleSince
  now += 2000
  move(a, 505, 410)
  assert.equal(a().me.idleSince, idle)
  const sync = b().sync
  move(a, 510, 410)
  assert.equal(b('poll', { sync }).moves.find((x) => x.id === 2).idleSince, now)
}
function testAir() {
  reset()
  const a = join('Mai'),
    b = join('An')
  rent(a, 1)
  rent(b, 1)
  a('chat', { msg: '📢 Tin thường' })
  assert(!b().chat.at(-1).airId)
  const sync = b().sync
  a('speaker', { text: 'Mời cả phố' })
  const m = b('poll', { sync }).chat.at(-1)
  assert(m.airId && m.msg === 'Mời cả phố')
  assert.throws(() => a('speaker', { text: 'Lặp' }))
  restart()
  assert(b('speaker', { text: 'Tới ngay' }).chat.at(-1).airId > m.airId)

  adm(a)
  config(a, { start: 200 })
  const c = join('Nga')
  rent(c, 1)
  const before = c().me.coins
  const viewer = b().sync
  c('donate', { amount: 25 })
  const notices = (state) => state.chat.filter((x) => x.airId && x.msg.includes('Đập heo vì xóm'))
  const [first] = notices(b('poll', { sync: viewer }))
  assert.equal(first.name, 'Loa phường')
  assert.match(first.msg, /Nga.*Đập heo vì xóm.*Đồng/)
  assert.equal(c().me.coins, before - 25)
  c('speaker', { text: 'Cảm ơn cả phố!' })
  c('donate', { amount: 1 })
  assert.equal(notices(b()).length, 1)
  c('donate', { amount: 74 })
  const upgraded = notices(b())
  assert.equal(upgraded.length, 2)
  assert.match(upgraded[1].msg, /Nga.*Đập heo vì xóm.*Bạc/)
  assert(upgraded[1].airId > first.airId)
  restart()
  assert.equal(notices(b()).length, 2)
}
function testSpecialPets() {
  reset()
  const gm = join('Ba')
  adm(gm)
  config(gm, { start: 5000, batch: 1, waves: 1, onlineMinutes: 1, onlineMax: 3 })
  const a = join('Như')
  rent(a, 1)
  assert.throws(() => gm('rain', { keys: ['hat'], petGrade: 5, delay: 0 }))
  for (const grade of [3, 4, 5]) {
    gm('rain', { keys: ['cat'], petGrade: grade, delay: 0 })
    const { o, x, y } = a().drops[0]
    assert.equal(o.grade, grade)
    assert.equal(new Set(o.pet.buffs).size, R.buffCount(grade))
    move(a, x, y)
    claim(a, o)
  }
  const cat = a().me.items.find((i) => i.grade === 5)
  const id = cat.id
  a('equip', { id })
  restart()
  assert.deepEqual(a().me.pet.buffs, cat.pet.buffs)
  function set(...buffs) {
    db.users[1].items.find((o) => o.id === id).pet.buffs = buffs
    restart()
    return a()
  }
  const plain = set('scholar', 'bargain')
  const big = set('swift', 'giant')
  assert.equal(big.me.size, 1.25)
  assert.equal(big.me.speed, plain.me.speed * 1.12)
  assert.equal(big.online.find((u) => u.id === 2).size, 1.25)
  const before = set('citizen', 'extraTem')
  assert.equal(before.roster[1].score.total, plain.roster[1].score.total + 3)
  for (let i = 0; i < 10; i++) {
    now += 6000
    a()
  }
  assert.equal(a().me.coins, before.me.coins + 2)
  // The resident can see what came in and how long the next one takes.
  const { pay } = a().me
  assert.deepEqual([pay.got, pay.goal, pay.next, pay.rate], [2, 3, 2, 1])
  assert(pay.left > 0 && pay.left <= 60000)
  for (let i = 0; i < 10; i++) {
    now += 6000
    a()
  }
  // Past the goal of the daily quest the stamps keep coming.
  assert.equal(a().me.coins, before.me.coins + 4)
  assert.equal(a().me.pay.got, 4)
  const quiz = set('scholar', 'bargain')
  assert.equal(
    a('solve', { id: 1, answer: 'cái hố' }).me.coins,
    quiz.me.coins + quiz.cfg.quiz + Math.floor(quiz.me.stats[2] / 25) + 2,
  )
  const balance = a().me.coins
  move(a, R.garage.x, R.garage.y)
  assert.throws(() => a('buy', { key: 'car', price: 1 }))
  assert.equal(a('buy', { key: 'car', price: 270 }).me.coins, balance - 270)
  set('appraiser', 'endurance')
  adm(gm)
  gm('rain', { keys: ['gold'], delay: 0 })
  const d = a().drops[0]
  move(a, d.x, d.y)
  claim(a, d.o)
  const cash = a().me.coins
  assert.equal(a('open', { id: d.o.id, fee: 68 }).me.coins, cash - 68)
  const raced = a('petRace', { id, stat: 0 }).me.pet
  assert.equal(raced.last.cost, raced.last.won ? 9 : 19)
  const property = set('property', 'giant')
  const flat = a('flat', { tower: 2, price: 285 })
  assert.equal(flat.me.coins, property.me.coins - 285)
  assert.equal(flat.lots.find((x) => x.kind === 'flat').purchased, 285)
  assert.equal(a('equip', { id }).me.size, 1)
  delete db.users[1].items.find((x) => x.id === id).pet.buffs
  restart()
  const migrated = a().me.items.find((x) => x.id === id)
  assert.equal(new Set(migrated.pet.buffs).size, 2)
  assert.deepEqual(migrated.pet.bonuses, cat.pet.bonuses)
  restart()
  assert.deepEqual(
    a().me.items.find((x) => x.id === id),
    migrated,
  )
}
function testPetVariation() {
  reset()
  const gm = join('Bác Năm')
  adm(gm)
  config(gm, { start: 900, petLimit: 20 })
  const a = join('Na')
  rent(a, 1)
  const base = a().me.stats
  for (let i = 0; i < 13; i++) {
    if (i === 6) restart()
    buy(a, 'dog')
  }
  const dogs = a().me.items.filter((o) => o.k === 'dog')
  assert.equal(dogs.length, 13)
  assert.equal(new Set(dogs.map((o) => o.pet.bonuses.join(','))).size, 13)
  assert.equal(new Set(dogs.map((o) => o.pet.stats.join(','))).size, 13)
  for (const [i, o] of dogs.entries()) {
    assert.equal(o.grade, 0)
    assert.equal(o.pet.bonuses.filter(Boolean).length, 2)
    if (i) assert.notEqual(o.pet.bonuses[0], dogs[i - 1].pet.bonuses[0])
    a('equip', { id: o.id })
    assert.deepEqual(
      a().me.stats,
      base.map((v, j) => v + o.pet.bonuses[j]),
    )
  }
  a('equip', { id: dogs.at(-1).id })
  assert.deepEqual(a().me.stats, base)
  move(a, R.depot.x, R.depot.y)
  const { offer, price } = R.depotQuote(dogs[0], a().cfg)
  a('depotSell', { id: dogs[0].id, price: offer })
  const entry = a().depot[0]
  restart()
  a('depotBuy', { id: entry.id, price })
  assert.deepEqual(a().me.items.find((o) => o.id === dogs[0].id).pet, dogs[0].pet)
  const old = db.users[1].items.find((o) => o.id === dogs[1].id)
  old.grade = 3
  old.pet = { level: 5, xp: 7, hp: 39, name: 'Mít', wins: 3, losses: 2, stats: [20, 18, 16] }
  restart()
  const migrated = a().me.items.find((o) => o.id === old.id).pet
  assert(migrated.bonuses[0] >= 4 && migrated.bonuses[0] <= 6)
  assert(migrated.stats.every((v, i) => v >= old.pet.stats[i]))
  for (const k of ['level', 'xp', 'hp', 'name', 'wins', 'losses']) assert.equal(migrated[k], old.pet[k])
  restart()
  assert.deepEqual(a().me.items.find((o) => o.id === old.id).pet, migrated)
}

function testPets() {
  reset()
  const gm = join('Sen')
  adm(gm)
  assert.throws(() => config(gm, { petWinLoss: 20, petDefeatLoss: 20 }))
  config(gm, { start: 500 })
  const a = join('Mai'),
    b = join('Lan')
  rent(a, 1)
  rent(b, 1)
  move(a)
  buy(a, 'dog')
  const id = find(a, 'dog').id,
    equip = (who) => who('equip', { id })
  assert.throws(() => a('petName', { id, name: 'Bo' }))
  equip(a)
  assert.throws(() => a('petName', { id, name: '  ' }))
  a('petName', { id, name: ' Bo ' })
  assert.equal(b().online.find((v) => v.id === 2).pet.name, 'Bo')
  assert.throws(() => b('petRace', { id, stat: 0 }))
  assert.throws(() => a('petRace', { id, stat: 9 }))
  const start = a().me.pet
  buy(a, 'cake')
  assert.throws(() => a('petFeed', { id, food: find(a, 'cake').id }))
  const feed = () => a('petFeed', { id, food: find(a, 'petMilk').id })
  for (let i = 0; i < 2; i++) {
    buy(a, 'petMilk')
    feed()
  }
  assert.equal(a().me.pet.level, 2)
  assert.deepEqual(
    a().me.pet.stats,
    start.stats.map((n) => n + 1),
  )
  const race = () => a('petRace', { id, stat: 1 })
  const after = race().me.pet
  assert.equal(after.hp, 100 - (after.last.won ? 12 : 22))
  assert.throws(race)
  buy(a, 'petMilk')
  feed()
  assert.equal(a().me.pet.hp, 100)
  buy(a, 'petMilk')
  for (let i = 0; i < 10 && a().me.pet.hp > 20; i++) {
    now += 3100
    race()
  }
  const weak = a().me.pet
  assert(weak.hp <= 20)
  now += 3100
  assert.throws(race)
  assert.throws(feed)
  assert(find(a, 'petMilk'))
  equip(a)
  equip(a)
  assert.deepEqual(a().me.pet, weak)
  const heal = () => a('petHeal', { id, fee: 5 })
  assert.throws(heal)
  restart()
  assert.deepEqual(a().me.pet, weak)
  move(a, R.vet.x - 45, R.vet.y + 8)
  const balance = a().me.coins
  assert.throws(() => a('petHeal', { id, fee: 0 }))
  heal()
  assert.equal(a().me.pet.hp, 100)
  assert.equal(a().me.coins, balance - 5)
  assert.throws(heal)
  equip(a)
  a('send', { id, to: b().me.id, amount: 0 })
  equip(b)
  assert.deepEqual(b().me.pet, { ...weak, hp: 100 })
  buy(b, 'cat')
  b('equip', { id: find(b, 'cat').id })
  assert.equal(find(b, 'dog').worn, false)
  assert.equal(b().me.pet.name, '')
  delete db.users[2].items.find((v) => v.k === 'cat').pet
  restart()
  assert.equal(b().me.pet.hp, 100)
}
function testNewStock() {
  reset()
  const gm = join('Chủ tiệm')
  adm(gm)
  config(gm, { start: 500, tonicBonus: 6, tonicMinutes: 2 })
  const who = join('Thảo')
  rent(who, 1)
  const use = (k) => who('eat', { id: find(who, k).id })
  for (const k of ['sunhat', 'rosehat', 'specs', 'jacket']) {
    buy(who, k)
    who('equip', { id: find(who, k).id })
  }
  assert.deepEqual(who().me.gear, ['rosehat', 'specs', 'jacket'])
  assert.deepEqual(gm().online.find((x) => x.name === 'Thảo').gear, who().me.gear)
  assert.throws(() => use('sunhat'))
  buy(who, 'apple')
  use('apple')
  assert.equal(who().me.snack, now + 300000)
  const stats = who().me.stats
  for (const k of R.tonics) {
    buy(who, k)
    use(k)
    assert(!find(who, k))
  }
  assert.deepEqual(
    who().me.stats,
    stats.map((n) => n + 6),
  )
  buy(who, 'craft')
  assert.throws(() => use('craft'))
  assert(find(who, 'craft'))
  restart()
  assert.deepEqual(
    who().me.stats,
    stats.map((n) => n + 6),
  )
  now += 120000
  assert.deepEqual(who().me.stats, stats)
  use('craft')
  assert.equal(who().me.stats[4], stats[4] + 6)
}
function testSync() {
  reset()
  const a = join('An'),
    b = join('Bình')
  rent(a, 1)
  rent(b, 1)
  const { sync } = a()
  const unchanged = a('poll', { sync })
  assert(unchanged.delta)
  assert(!unchanged.me)
  assert(!unchanged.roster)
  move(b, 450, 450)
  b('chat', { msg: 'Xin chào' })
  const diff = a('poll', { sync })
  assert.equal(diff.moves[0].x, 450)
  assert.equal(diff.chat.at(-1).msg, 'Xin chào')
  b('gift', { id: 1, amount: 2 })
  assert.equal(a('poll', { sync }).me.coins, 27)
  const before = a().sync
  restart()
  assert(!a('poll', { sync: before }).delta)
}
function testRehab() {
  reset()
  const a = join('An'),
    b = join('Bình')
  rent(a, 1)
  rent(b, 1)
  move(a)
  move(b, 800)
  db.cfg.cardLimit = 3
  plain()
  const attack = () => {
    now += 7100
    b()
    return a('attack', { id: 2 })
  }
  assert.throws(() => a('attack', { id: 1 }))
  assert.throws(attack)
  move(b)
  now += 9000
  assert.throws(() => a('attack', { id: 2 }))
  const wallet = b().me.coins
  const title = 'Tiền án tiền sự'
  for (let count = 1; count <= 10; count++) {
    // Three steps a day, then it stays there.
    const step = Math.min(3, count)
    b()
    assert.equal(attack().me.strikes, 1)
    assert.equal(attack().me.strikes, 2)
    assert.equal(b().online.find((v) => v.id === 1).strikes, 2)
    const u = attack().me
    assert.equal(u.strikes, 3)
    assert.equal(u.rehab.end, now + step * 300000)
    assert.equal(u.rehab.fine, step * 50)
    assert.equal(u.convictions, count)
    assert.equal(u.awards[title], [1, 3, 5, 10].filter((x) => count >= x).length)
    assert.equal(b().me.coins, wallet)
    assert.throws(() => b('attack', { id: 1 }))
    assert.throws(() => a('attack', { id: 2 }))
    assert.throws(() => a('chat', { msg: 'hello' }))
    assert.equal(a('move', { area: 1 }).me.area, 9)
    restart()
    now += step * 300000 - 1
    assert.equal(a().me.strikes, 3)
    now++
    api.settle()
    assert.equal(a().me.strikes, 0)
    assert(!a().me.rehab)
  }
  // A new day starts at the first step.
  db.users[0].jailed.day--
  b()
  for (let i = 0; i < 3; i++) attack()
  assert.equal(a().me.rehab.fine, 50)
  now += 300000
  assert.deepEqual(
    a()
      .me.items.filter((o) => o.title === title && o.signed === 'An')
      .map((o) => o.rank),
    [1, 2, 3, 4],
  )
  assert.equal(a('title', { title }).me.title, title)
}
function testRehabFines() {
  reset()
  const gm = join('GM')
  adm(gm)
  config(gm, { start: 1000, rehabMinutes: 5, rehabFine: 50, cardLimit: 3 })
  const a = join('Tí')
  for (const user of [gm, a]) {
    rent(user, 1)
    move(user)
  }
  plain()
  const sentence = () => {
    gm()
    for (let i = 0; i < 3; i++) {
      now += 7100
      gm()
      a('attack', { id: 1 })
    }
    return a().me.rehab
  }
  const balance = a().me.coins
  let shift = sentence()
  const pay = (amount, original = shift) =>
    a('payRehab', { amount, start: original.start, paid: original.paid })
  assert.equal(shift.fine, 50)
  for (const bad of [0, -1, 0.1, 51, undefined]) assert.throws(() => pay(bad))
  assert.throws(() => pay(10, { ...shift, start: shift.start - 1 }))
  assert.equal(a().tax, 0)
  assert.equal(pay(10).me.rehab.end, now + 240000)
  assert.throws(() => pay(10))
  now += 60000
  restart()
  adm(gm)
  config(gm, { rehabMinutes: 7, rehabFine: 77 })
  shift = a().me.rehab
  assert.equal(shift.paid, 10)
  assert.equal(R.releaseCost(shift, now), 30)
  assert.equal(pay(40).me.strikes, 0)
  assert.equal(a().me.coins, balance - 40)
  assert.equal(a().tax, 40)
  assert.throws(() => pay(1))
  shift = sentence()
  assert.equal(shift.fine, 154)
  assert.equal(shift.end, now + 14 * 60000)
  assert.equal(pay(154).me.convictions, 2)
  assert.equal(a().tax, 194)
  assert(!a().me.rehab)
  shift = sentence()
  assert.equal(shift.fine, 231)
  assert.equal(shift.end, now + 21 * 60000)
  db.users[1].coins = 1
  assert.throws(() => pay(2))
  assert.equal(a().tax, 194)
  assert.equal(pay(1).me.coins, 0)
  now = shift.end
  assert.throws(() => pay(1))
  assert.equal(a().tax, 195)
  assert.equal(a().me.strikes, 0)
  const title = 'Tiền án tiền sự'
  assert.equal(a().me.awards[title], 2)
  assert.throws(() => a('title', { title, rank: 3 }))
  assert.equal(a('title', { title, rank: 1 }).me.titleRank, 1)
  assert.equal(gm().online.find((x) => x.id === 2).titleRank, 1)
  assert.equal(a('title', { title, rank: 2 }).me.titleRank, 2)
  assert(!a('title', { title: '' }).me.titleRank)
}
function testTownStats() {
  reset('2026-05-31T16:45:00+07:00')
  const a = join('An'),
    b = join('Bình', 1)
  rent(a, 2)
  b('daily')
  const t = a().townStats
  assert.deepEqual([t.residents, t.online, t.male, t.female, t.checkedIn], [2, 2, 1, 1, 1])
  assert.deepEqual([t.owners, t.tenants, t.shelter, t.social], [0, 1, 1, 0])
  a('donate', { social: true, amount: 3 })
  a('donate', { amount: 4 })
  b('work')
  assert.equal(a().townStats.work, 0)
  now += 600000
  b('work')
  const snapshot = a()
  assert.equal(snapshot.donations, 3)
  const mid = snapshot.townStats
  assert.deepEqual([mid.donations, mid.monthDonations, mid.donors, mid.lotteryDonations], [7, 7, 1, 4])
  assert.deepEqual([mid.work, mid.monthWork], [1, 1])
  restart()
  now += 600000
  assert.equal(a().townStats.lotteryDonations, 0)
  now += 8 * 3600000
  const next = a().townStats
  assert.deepEqual(
    [next.work, next.monthWork, next.donations, next.monthDonations, next.donors],
    [1, 0, 7, 0, 0],
  )
  assert.deepEqual([next.month, next.checkedIn, next.online], ['2026-06', 0, 1])
}
function testGarage() {
  reset()
  const gm = join('Quản lý')
  adm(gm)
  config(gm, { start: 5000 })
  const a = join('Minh'),
    b = join('Phúc')
  rent(a, 1)
  rent(b, 1)
  const visit = (who) => move(who, R.garage.x - 45, R.garage.y + 8)
  const order = (key, grade, price) => a('buy', { key, grade, price })
  const ride = (id) => a('equip', { id })
  const fix = (id, price) => a('repair', { id, price })
  assert.throws(() => order('bike', 0, 40))
  visit(a)
  assert.throws(() => order('bike', 6, 40))
  assert.throws(() => order('bike', 5, 40))
  const before = a().me
  // Agility decides how fast a resident walks.
  assert.equal(before.speed, R.pace(before.stats[3]))
  assert.deepEqual([0, 1, 5, 20, 50, 100].map(R.pace), [0.02, 0.02, 0.1, 0.4, 1, 2])
  order('bike', 0, 40)
  order('moto', 5, 760)
  const bike = find(a, 'bike'),
    moto = find(a, 'moto')
  assert.equal(moto.grade, 5)
  assert.equal(ride(bike.id).me.speed, before.speed + 0.2)
  const riding = ride(moto.id).me
  assert.deepEqual(riding.stats, before.stats)
  assert.deepEqual(riding.gear, ['moto'])
  assert.equal(riding.speed, before.speed + 0.5)
  assert.equal(b().online.find((x) => x.name === 'Minh').vehicleGrade, 5)
  assert.throws(() => fix(moto.id, 0))
  a('move', { area: 2, x: 50, y: 155 })
  visit(a)
  assert.equal(R.durability(find(a, 'moto')), 100)
  const sync = a().sync
  a('move', { area: 9, x: 60, y: 330, sync })
  assert.equal(R.durability(find(a, 'moto')), 99)
  assert.throws(() => fix(moto.id, 2))
  visit(a)
  const worn = find(a, 'moto')
  const price = R.repairFee(worn, a().cfg)
  const coins = a().me.coins
  assert.throws(() => fix(moto.id, price - 1))
  assert.equal(fix(moto.id, price).me.coins, coins - price)
  assert.equal(R.durability(find(a, 'moto')), 100)
  for (let i = 0; i < 100; i++) move(a, i % 2 ? 1200 : 60, 330)
  assert.equal(R.durability(find(a, 'moto')), 0)
  assert.equal(a().me.speed, before.speed)
  assert.equal(a().me.gear.length, 0)
  assert.throws(() => ride(moto.id))
  a('send', { id: moto.id, to: b().me.id })
  restart()
  assert.equal(R.durability(find(b, 'moto')), 0)
  assert.throws(() => b('equip', { id: moto.id }))
  visit(b)
  b('repair', { id: moto.id, price: 152 })
  assert.equal(b('equip', { id: moto.id }).me.vehicleGrade, 5)
  assert.equal(R.durability(find(a, 'bike')), 100)
  // Several at once for the sum of their fees. Nothing happens when one of them needs no repair.
  a('equip', { id: bike.id })
  visit(a)
  for (let i = 0; i < 4; i++) move(a, i % 2 ? 1200 : 60, 330)
  visit(a)
  order('bike', 0, 40)
  const both = a().me.items.filter((o) => o.k === 'bike'), tired = both.find((o) => R.durability(o) < 100), fresh = both.find((o) => o !== tired)
  const fee = R.repairFee(tired, a().cfg), purse = a().me.coins
  assert.throws(() => a('repair', { ids: [tired.id, fresh.id], price: fee }))
  assert.throws(() => a('repair', { ids: [], price: 0 }))
  a('equip', { id: fresh.id })
  for (let i = 0; i < 4; i++) move(a, i % 2 ? 1200 : 60, 330)
  visit(a)
  const two = a().me.items.filter((o) => o.k === 'bike'), sum = two.reduce((n, o) => n + R.repairFee(o, a().cfg), 0)
  assert(two.every((o) => R.durability(o) < 100) && purse >= sum)
  assert.throws(() => a('repair', { ids: two.map((o) => o.id), price: sum - 1 }))
  assert.equal(a('repair', { ids: [...two, two[0]].map((o) => o.id), price: sum }).me.coins, purse - sum)
  assert(a().me.items.filter((o) => o.k === 'bike').every((o) => R.durability(o) === 100))
}
function testExpiry() {
  reset()
  const gm = join('Quản lý')
  adm(gm)
  config(gm, { start: 1000, batch: 1, waves: 1 })
  const a = join('Minh'),
    b = join('Linh')
  const visit = (who) => move(who, R.depot.x, R.depot.y)
  for (const who of [a, b]) {
    rent(who, 10)
    visit(who)
  }
  const sell = (who, o) =>
    who('depotSell', { id: o.id, price: R.depotQuote(o, who().cfg).offer, confirm: true })
  const take = (who, entry) => who('depotBuy', { id: entry.id, price: entry.price })
  const shelf = (who, o) => who().depot.find((e) => e.o.id === o.id)
  a('donate', { amount: 25 })
  const medal = find(a, 'medal')
  sell(a, medal)
  const signed = shelf(b, medal)
  assert.equal(signed.expiresAt, null)
  buy(a, 'hat')
  const hat = find(a, 'hat')
  sell(a, hat)
  const first = shelf(b, hat)
  assert.equal(first.soldAt, now)
  assert.equal(first.expiresAt, now + DAY)
  now += DAY - 1
  restart()
  take(b, first)
  assert(!find(b, 'hat').expiresAt)
  sell(b, hat)
  const second = shelf(a, hat)
  assert.equal(second.expiresAt, now + DAY)
  now += DAY
  const balance = a().me.coins
  assert.throws(() => take(a, second))
  assert.equal(a().me.coins, balance)
  assert(!shelf(a, hat))
  take(b, signed)
  const erase = (who) => who('eraseSouvenir', { id: medal.id, confirm: true })
  assert.throws(() => erase(b))
  b('destroy', { id: medal.id, confirm: true })
  drop(b, medal)
  buy(a, 'cake')
  const cake = find(a, 'cake')
  drop(a, cake)
  assert.equal(a().drops.find((d) => d.o.id === cake.id).expiresAt, now + 60000)
  adm(gm)
  assert.throws(() => config(gm, { dropMinutes: 0 }))
  config(gm, { dropMinutes: 3 })
  now += 59999
  assert.equal(a().drops.length, 2)
  now++
  assert.throws(() => claim(b, cake))
  gm('rain', { keys: ['gold'], delay: 0 })
  const box = a().drops.find((d) => d.o.k === 'gold')
  assert.equal(box.expiresAt, now + 180000)
  assert(db.secrets[box.o.id])
  now += 180000
  restart()
  api.settle()
  assert(!db.secrets[box.o.id])
  assert.deepEqual(
    a().drops.map((d) => d.o.id),
    [medal.id],
  )
  move(a, b().me.x, b().me.y)
  claim(a, medal)
  assert.throws(() => a('eraseSouvenir', { id: medal.id }))
  erase(a)
  assert(!find(a, 'medal'))
  assert(a().me.awards[medal.title])
  buy(a, 'hat')
  sell(a, find(a, 'hat'))
  delete db.depot[0].soldAt
  delete db.depot[0].expiresAt
  restart()
  assert.equal(a().depot[0].expiresAt, now + DAY)
  now += 1234
  restart()
  assert.equal(a().depot[0].expiresAt, now + DAY - 1234)
}
function testPetals() {
  reset()
  const gm = join('GM')
  adm(gm)
  config(gm, { petalTurns: 1 })
  const a = join('Mai')
  rent(a, 1)
  const play = (hit) => {
    move(a, 1440, 850)
    const { id, drops } = a('beginTask', { task: 'catch' }).job
    now += 12600
    const moves = drops.map((d) => [require('./square').yardGames.land(d) - 50, d.kind === 'worm' ? (d.lane + 1) % 5 : d.lane])
    return a('finishTask', { job: id, moves: hit ? moves : [[0, drops[0].kind === 'worm' ? 4 : 0]] })
  }
  const before = a().me.coins
  const won = play(true)
  assert.equal(won.me.coins, before + 2)
  assert.equal(won.job.amount, 2)
  assert.equal(won.petals.name, 'Mai')
  assert.equal(won.petalTurns, 0)
  // Later turns only count for the record of the day.
  assert.equal(play(true).me.coins, before + 2)
  now += 86400000
  assert.equal(a().petals, null)
  assert.equal(a().petalTurns, 1)
}
function testWell() {
  reset('2026-08-02T08:00:00+07:00')
  const a = join('Lam')
  adm(a)
  config(a, { stuffLimit: 1 })
  const b = join('Cúc')
  const { atX, atY } = require('./square').yardObjects.find((t) => t.id === 'well')
  move(a, atX, atY)
  assert.throws(() => a('well'))
  rent(a, 1)
  rent(b, 1)
  move(a, 100, 200)
  assert.throws(() => a('well'))
  move(a, atX, atY)
  move(b, atX, atY)
  const balance = a().me.coins
  const turn = a('well')
  assert.equal(turn.me.coins, balance - 1)
  assert.equal(turn.me.well.end, now + 3000)
  assert.throws(() => a('well'))
  assert(!b().me.well)
  now += 2999
  assert(!a().me.wellResult)
  restart()
  const old = crypto.randomInt
  try {
    crypto.randomInt = () => 0
    now++
    const tem = a()
    assert.equal(tem.me.wellResult.amount, 1)
    assert.equal(tem.me.coins, balance)
    assert(!tem.me.well)
    api.settle()
    assert.equal(a().me.coins, balance)
    a('well')
    crypto.randomInt = (n) => (n === 100 ? 35 : 0)
    now += 3000
    const prize = a()
    assert.equal(prize.me.wellResult.id, find(a, 'cake').id)
    // Another kind of cake, or the next one would join the pile.
    db.users.flatMap((u) => u.items).find((o) => o.k === 'cake').grade = 1
    const busy = a('well')
    now += 3000
    const after = a('poll', { sync: busy.sync })
    assert.equal(after.me.pending.length, 1)
    assert.equal(after.me.pending[0].id, after.me.wellResult.id)
    a('well')
    move(a)
    crypto.randomInt = (n) => n - 1
    now += 3000
    assert.equal(a().me.wellResult.kind, 'wish')
    assert.equal(a().me.coins, balance - 3)
    db.users[1].coins = 0
    assert.throws(() => b('well'))
    assert.equal(b().me.coins, 0)
  } finally {
    crypto.randomInt = old
  }
}
function testBulkMarket() {
  reset()
  const gm = join('Chủ chợ')
  adm(gm)
  config(gm, { start: 200, stuffLimit: 4 })
  const a = join('Linh'),
    b = join('Nam'),
    c = join('An')
  for (const who of [a, b, c]) rent(who, 1)
  for (let i = 0; i < 4; i++) buy(a, 'cake')
  buy(c, 'cake')
  const ids = a().me.items.map((o) => o.id)
  const sell = (who, id, price, count, minutes = 0) => who('sell', { id, price, minutes, count })
  assert.throws(() => sell(a, ids[0], 20, 2, 15))
  assert.throws(() => sell(a, ids[0], 20, 5))
  assert.equal(a().me.items.length, 4)
  sell(a, ids[0], 20, 3)
  sell(a, ids[3], 21, 1)
  sell(c, find(c, 'cake').id, 20, 1)
  const rows = () => b().listings.filter((e) => e.o?.k === 'cake')
  const stock = rows()
  assert.equal(stock.length, 5)
  assert.equal(new Set(stock.map(R.marketKey)).size, 3)
  const trade = (who, id, count) => who('trade', { id, action: 'buy', count })
  const before = b().me.coins
  const seller = a().me.coins
  for (const count of [0, -1, 1.5, 4]) assert.throws(() => trade(b, stock[0].id, count))
  assert.equal(b().me.coins, before)
  assert.equal(rows().length, 5)
  buy(b, 'apple')
  buy(b, 'apple')
  db.cfg.stuffLimit = 1
  assert.throws(() => trade(b, stock[0].id, 3), /không đủ chỗ|đã đầy/)
  db.cfg.stuffLimit = 4
  assert.equal(rows().length, 5)
  const received = trade(b, stock[0].id, 2)
  assert.equal(received.me.coins, before - 42)
  assert.equal(received.tax, 1)
  assert.equal(a().me.coins, seller + 39)
  assert.equal(a().me.month.revenue, 40)
  assert.deepEqual(
    received.me.items.filter((o) => o.k === 'cake').map((o) => o.id),
    ids.slice(0, 2),
  )
  assert.throws(() => trade(c, stock[0].id, 2))
  assert.equal(rows().length, 3)
  trade(c, stock[2].id, 1)
  assert.equal(rows().length, 2)
  assert.equal(find(c, 'cake').id, ids[2])
  for (const k of ['dog', 'medal', 'bike'])
    assert.notEqual(R.stockKey({ id: 1, k }), R.stockKey({ id: 2, k }))
  assert.notEqual(R.stockKey({ id: 1, k: 'hat', grade: 0 }), R.stockKey({ id: 2, k: 'hat', grade: 1 }))
  assert.notEqual(
    R.stockKey({ id: 1, k: 'hat', grade: 0 }),
    R.stockKey({ id: 2, k: 'hat', grade: 0, curse: 3 }),
  )
}
