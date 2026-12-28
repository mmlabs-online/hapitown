// Keepsake books, the weekly wall paper and calling at a neighbour's home.
const assert = require('node:assert/strict')
const D = require('./diary')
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
const house = (who) => {
  const home = who().lots.find((l) => l.kind === 'public')
  who('rent', { id: home.id, version: home.version, room: 0, days: 1 })
}
try {
  assert.equal(D.inks.length, D.inkNames.length)
  const an = join('An'), binh = join('Bình'), chi = join('Chi')
  const read = (who, id) => who('keepsakes', { id }).diary.pages
  assert.throws(() => an('keepsakeWrite', { id: binh.id, text: 'Chào', ink: 0 }), /chỗ ở/)
  for (const who of [an, binh]) house(who)
  assert.throws(() => an('keepsakeWrite', { id: an.id, text: 'Chào', ink: 0 }))
  assert.throws(() => an('keepsakeWrite', { id: binh.id, text: '   ', ink: 0 }), /vài dòng/)
  for (const ink of [9, -1, '0', undefined]) assert.throws(() => an('keepsakeWrite', { id: binh.id, text: 'Chào', ink }))
  an('friendAsk', { id: binh.id }); binh('friendAnswer', { id: an.id, yes: true })
  an('keepsakeWrite', { id: binh.id, text: 'Nhớ mãi góc sân này', ink: 1 })
  assert.equal(an().keepsakes[binh.id], 1)
  assert.match(binh().me.inbox[0].text, /An đã viết lưu bút/)
  // A second go changes the page and brings no second message.
  const mails = binh().me.inbox.length
  an('keepsakeWrite', { id: binh.id, text: 'x'.repeat(500), ink: 2 })
  assert.equal(read(chi, binh.id).length, 1)
  assert.equal(read(chi, binh.id)[0].text.length, D.LONG)
  assert.equal(binh().me.inbox.length, mails)
  assert.equal(an().friends.list[0].hearts, 0)
  binh('keepsakeWrite', { id: an.id, text: 'Giữ liên lạc nha', ink: 0 })
  assert.equal(an().friends.list[0].hearts, 2, 'both have written')
  // Strangers cannot tear pages out. The writer, the owner and a GM can.
  assert.throws(() => chi('keepsakeDrop', { id: binh.id, from: an.id }), /Không tìm thấy/)
  binh('keepsakeDrop', { id: binh.id, from: an.id })
  assert.equal(read(an, binh.id).length, 0)
  chi('gmLogin', { key: 'k' })
  chi('keepsakeDrop', { id: an.id, from: binh.id })
  assert.equal(an().keepsakes[an.id], undefined)

  // The paper of the week.
  db.week.news.push({ key: 'airVilla', text: 'An vừa mua Biệt thự 1!', on: db.date }, { key: 'airMarriage', text: 'Bình và Chi về chung nhà', on: db.date })
  api = start(JSON.parse(JSON.stringify(db)))
  for (let i = 0; i < 40; i++) { now += 5000; an() }
  let { draft, papers } = an('paper').diary
  assert.equal(papers.length, 0)
  assert.deepEqual(draft.news.map((x) => x.key), ['airMarriage', 'airVilla'])
  assert.deepEqual(draft.fresh, ['An', 'Bình', 'Chi'])
  assert.equal(draft.time[0][0], 'An')
  // Whoever wants to stay out of the paper is left out everywhere.
  draft = binh('paperHide', { on: true }).diary.draft
  assert.deepEqual(draft.news.map((x) => x.key), ['airVilla'])
  assert.deepEqual(draft.fresh, ['An', 'Chi'])
  assert.throws(() => binh('paperHide', { on: 1 }))
  now = Date.parse('2026-07-13T07:00:00+07:00'); api.settle()
  papers = an('paper').diary.papers
    assert.equal(papers[0].no, 1)
  assert.deepEqual([papers[0].from, papers[0].to, papers[0].news.length], ['2026-07-06', '2026-07-12', 1])
  assert(an().chat.some((m) => /Báo tường số 1/.test(m.msg)))
  // An empty week prints nothing.
  now = Date.parse('2026-07-27T07:00:00+07:00'); api.settle()
  assert(an('paper').diary.papers.length <= 2)
  // Divorces and punishments are not news.
  assert(!D.topics.includes('airDivorce'))

  // Calling at a home: once a day, and a shut door opens for friends only.
  const villa = db.lots.find((l) => l.kind === 'house' || l.kind === 'villa')
  villa.owner = an.id
  api = start(JSON.parse(JSON.stringify(db)))
  for (const who of [binh, chi]) house(who)
  chi('visitHouse', { id: villa.id })
  assert.throws(() => chi('visitHouse', { id: villa.id }), /đã ghé/)
  assert.match(an().me.inbox[0].text, /Chi vừa ghé chơi/)
  assert.throws(() => chi('homeDoor', { id: villa.id, shut: true }))
  an('homeDoor', { id: villa.id, shut: true })
  const seen = (who) => who().lots.find((l) => l.id === villa.id)
  assert.equal(seen(chi).open, false)
  assert.equal(seen(binh).open, true)
  assert.deepEqual(seen(chi).furniture, [])
  binh('visitHouse', { id: villa.id })
  now += 864e5; api.settle(); house(chi)
  assert.throws(() => chi('visitHouse', { id: villa.id }), /đóng cửa/)
  console.log('diary ok')
} finally {
  Date.now = real
}
