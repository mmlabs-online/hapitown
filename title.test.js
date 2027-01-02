// Being hit earns its own title, and titles that were renamed survive in old saves.
const assert = require('node:assert/strict')
const R = require('./rules'), { milestones, mysteries, mysteryHints, medalTitles, medalRect } = require('./achievements')
const { titleGroups, titleGroup, rareGroup, hiddenGroup } = require('./achievements')
// Every title stands on exactly one shelf of the title page.
assert.deepEqual(Object.values(titleGroups).flat().sort(), milestones.map(([t]) => t).sort())
assert.equal(titleGroup(mysteries[0]), hiddenGroup)
for (const t of medalTitles(R, require('./events')).slice(milestones.length + mysteries.length)) assert.equal(titleGroup(t), rareGroup)
const real = Date.now
let now = Date.parse('2026-12-07T09:00:00+07:00')
Date.now = () => now
R.defaults.dodgeMax = 0
let db
const live = require('./live')
let api = live(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
try {
  assert.equal(mysteryHints.length, mysteries.length)
  const names = [...milestones.map(([t]) => t), ...mysteries]
  assert.equal(new Set(names).size, names.length)
  assert(!names.some((t) => R.renamedTitles[t]))

  const an = join('An'), binh = join('Bình')
  an('gmLogin', { key: 'k' })
  const rent = (who, room) => who('rent', { id: 6, room, days: 5, version: who().lots.find((l) => l.id === 6).version })
  rent(an, 0); rent(binh, 0)
  const near = () => { an('move', { area: 9, x: 600, y: 500 }); binh('move', { area: 9, x: 620, y: 500 }) }
  const hit = () => { now += 7100; near(); an.user().strikes = 0; an('attack', { id: binh.id }) }
  hit(); hit()
  assert.equal(binh.user().awards[R.hitTitle], undefined)
  // Things thrown count as well.
  now += 7100; near(); an.user().items.push({ id: 91, k: 'glue', grade: 0 })
  an('play', { kind: 'glue', id: binh.id })
  assert.equal(binh.user().awards[R.hitTitle], 1)
  assert.equal(an.user().awards[R.hitTitle], undefined)
  for (let i = 3; i < 10; i++) hit()
  assert.equal(binh.user().awards[R.hitTitle], 2)
  // Either rank reached can be worn, a higher one cannot.
  binh('title', { title: R.hitTitle, rank: 1 }); assert.equal(binh.user().titleRank, 1)
  assert.throws(() => binh('title', { title: R.hitTitle, rank: 3 }))
  // A mirror sends it back, so nobody was hit by someone else.
  const count = binh.user().progression[milestones.findIndex(([t]) => t === R.hitTitle)]
  now += 400000; an(); binh(); near()
  an.user().strikes = 0
  an.user().items.push({ id: 92, k: 'glue', grade: 0 }); binh.user().items.push({ id: 93, k: 'mirror', grade: 0 })
  an('play', { kind: 'glue', id: binh.id })
  assert.equal(binh.user().progression[milestones.findIndex(([t]) => t === R.hitTitle)], count)

  // Hitting back within a minute, and a third trip to the camp in one day.
  assert(an.user().awards['Gậy ông đập lưng ông'])
  assert.equal(binh.user().awards['Gương kia ngự ở trên tường'], 1)
  hit(); binh.user().strikes = 0; now += 7100; near(); binh('attack', { id: an.id })
  assert.equal(binh.user().awards['Ăn miếng trả miếng'], 1)

  // One small thing after another, each with its own title.
  const count1 = (who, title) => who.user().progression[milestones.findIndex(([t]) => t === title)] || 0
  const give = (who, o) => { const v = { id: Math.floor(Math.random() * 1e9), grade: 0, ...o }; who.user().items.push(v); return v.id }
  an('daily'); assert.equal(count1(an, 'Chuyên cần, có mặt!'), 1)
  const hat = give(an, { k: 'hat' })
  an('equip', { id: hat }); an('equip', { id: hat }); an('equip', { id: hat })
  assert.equal(count1(an, 'Hót boy hót girl đầu ngõ'), 1)
  const bike = give(an, { k: 'bike' })
  an('equip', { id: bike }); assert.equal(count1(an, 'Dân chơi xế xịn'), 1)
  assert.equal(count1(an, 'Hót boy hót girl đầu ngõ'), 1)
  an.user().coins = 500
  for (let i = 0; i < 2; i++) an('lotto', { number: '123', count: 1, price: db.cfg.ticket })
  assert.equal(count1(an, 'Mai là trúng'), 1)
  an('eat', { id: give(an, { k: 'noodles' }) }); assert(!an.user().awards['Cuối tháng ăn mì'])
  an.user().coins = 0
  an('eat', { id: give(an, { k: 'noodles' }) }); assert(an.user().awards['Cuối tháng ăn mì'])
  assert.equal(count1(an, 'Ăn quà vặt cổng trường'), 2)
  an('friendAsk', { id: binh.id }); binh('friendAnswer', { id: an.id, yes: true }); an('heart', { id: binh.id })
  assert.equal(count1(an, 'Thả tim mỏi tay'), 1)
  assert.equal(count1(binh, 'Quen hết cả xóm'), 1)
  an('chat', { msg: 'chào' }); assert(!an.user().awards['Cú đêm canh ngõ'])

  // Every title has an engraving and a place of its own on the sheet.
  const all = medalTitles(R, require('./events')), patterns = require('./tools/medal-patterns')
  assert.equal(new Set(all).size, all.length)
  for (const t of all) assert(patterns.some(([name]) => name === t), t)
  assert.equal(patterns.length, all.length)
  assert.equal(new Set(patterns.map(([, key]) => key)).size, patterns.length)
  const sheet = require('./tools/png').read(__dirname + '/assets/retro/medals.png')
  all.forEach((_, i) => { const [x, y, a, b] = medalRect(i, 5); assert(x + a <= sheet.w && y + b <= sheet.h) })
  assert.equal(sheet.h, 120 * Math.ceil(all.length / 10))

  // An older save with the former names.
  const save = JSON.parse(JSON.stringify(db)), old = save.users.find((u) => u.id === an.id)
  old.awards = { 'Lao động': 2, 'Vì khu phố xanh': 1, 'Tấm lòng vàng': 3, 'Sổ đỏ trao tay': 1 }
  old.title = 'Tấm lòng vàng'
  old.items.push({ id: 94, k: 'medal', grade: 1, rank: 2, title: 'Lao động', original: an.id })
  save.drops.push({ id: 95, x: 1, y: 1, at: now, o: { id: 96, k: 'medal', grade: 0, rank: 1, title: 'Nhà thông thái', original: 9 } })
  live(save, (s) => (db = s), 'k')
  const u = save.users.find((x) => x.id === an.id)
  assert.deepEqual(u.awards, { [R.choreTitle]: 2, 'Đập heo vì xóm': 3, 'Sổ đỏ trao tay': 1 })
  assert.equal(u.title, 'Đập heo vì xóm')
  assert.equal(u.items.find((o) => o.id === 94).title, R.choreTitle)
  assert.equal(save.drops.find((d) => d.id === 95).o.title, 'Mười vạn câu hỏi vì sao')
  console.log('title ok')
} finally {
  Date.now = real
}
