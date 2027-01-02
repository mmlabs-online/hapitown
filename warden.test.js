const assert = require('node:assert/strict')
const create = require('./live')
let now = Date.parse('2026-12-20T08:00:00+07:00'),
  db
Date.now = () => now
const api = create(null, (s) => (db = s), 'key')
const token = {}
const join = (name) => (token[name] = api({ a: 'join', birth: '1999-03-03', name }).me.token)
for (const name of ['Boss', 'Lan', 'Minh', 'Tuan']) join(name)
const act = (who, a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token: token[who], ...args })))
const [boss, lan, minh, tuan] = ['Boss', 'Lan', 'Minh', 'Tuan'].map((n) => db.users.find((u) => u.name === n))
const judge = (v, type, args = {}) => act('Boss', 'gmJudge', { id: v.id, act: type, ...args })
for (const u of db.users) u.coins = 100000
act('Lan')
for (const who of ['Lan', 'Minh', 'Boss'])
  act(who, 'rent', { id: 6, room: 0, days: 300, version: act(who).lots.find((l) => l.id === 6).version })

// Only a GM may do any of this, and never to themselves or another GM.
assert.throws(() => judge(lan, 'warn', { reason: 'x' }), /Cần quyền GM/)
assert.equal(act('Lan').discipline, undefined)
act('Boss', 'gmLogin', { key: 'key' })
assert.throws(() => judge(boss, 'ban', { reason: 'x', minutes: 5 }), /chính mình/)
act('Tuan', 'gmLogin', { key: 'key' })
assert.throws(() => judge(tuan, 'ban', { reason: 'x', minutes: 5 }), /quyền GM/)
act('Tuan', 'gmExit')
assert.throws(() => judge(tuan, 'ban', { reason: 'x', minutes: 5 }), /quyền GM/, 'switched off is not given up')
act('Boss', 'gmRole', { id: tuan.id, role: '' })
assert.throws(() => judge(lan, 'toString'), /không hợp lệ/)
assert.throws(() => judge(lan, 'mute', { minutes: 5 }), /lý do/)

// A warning waits until it is read.
judge(lan, 'warn', { reason: 'Nói tục' })
const [notice] = act('Lan').me.notices
assert.match(notice.text, /Nói tục/)
act('Lan', 'gmRead', { id: notice.id })
assert.equal(act('Lan').me.notices.length, 0)

// Mute: no talking in any form, everything else still works.
judge(lan, 'mute', { reason: 'Spam', minutes: 10 })
for (const a of ['chat', 'post', 'speaker', 'letter', 'quiz', 'profile']) assert.throws(() => act('Lan', a, { msg: 'a', text: 'a' }), /cấm chat/)
act('Lan', 'avatar', { face: 1 })
now += 10 * 60000
act('Lan', 'chat', { msg: 'Xin chào' })
judge(lan, 'mute', { reason: 'Spam', minutes: 0 })
now += 3 * 86400000
assert.throws(() => act('Lan', 'chat', { msg: 'a' }), /không thời hạn/)
judge(lan, 'unmute')
act('Lan', 'chat', { msg: 'Lại đây' })

// The camp by GM: the time is as given and no fine buys it off.
assert.throws(() => judge(lan, 'camp', { reason: 'Phá', minutes: 0 }))
assert.throws(() => judge(lan, 'camp', { reason: 'Phá', minutes: 7 * 1440 + 1 }))
judge(lan, 'camp', { reason: 'Phá', minutes: 90 })
let shift = act('Lan').me.rehab
assert.equal(shift.end - now, 90 * 60000)
assert.throws(() => act('Lan', 'payRehab', { amount: 1, start: shift.start, paid: 0 }), /không thể nộp phạt/)
assert.throws(() => act('Lan', 'chat', { msg: 'a' }), /cải tạo/)
now += 89 * 60000
assert.ok(act('Lan').me.rehab)
now += 60000
assert.equal(act('Lan').me.rehab, undefined)
judge(lan, 'camp', { reason: 'Phá', minutes: 90 })
judge(lan, 'release')
assert.equal(act('Lan').me.rehab, undefined)

// Ban: every request is refused with the reason, then ends on its own.
judge(lan, 'ban', { reason: 'Gian lận', minutes: 60 })
for (const a of ['poll', 'join', 'chat'])
  assert.throws(() => act('Lan', a, { name: 'Lan' }), (e) => e.message === 'banned' && e.ban.reason === 'Gian lận')
assert.ok(!act('Boss').online.some((x) => x.id === lan.id))
judge(lan, 'unban')
act('Lan')
judge(lan, 'ban', { reason: 'Gian lận', minutes: 60 })
now += 60 * 60000
act('Lan')

// Rename follows the usual name rules.
assert.throws(() => judge(lan, 'rename', { name: 'Minh' }), /người dùng/)
assert.throws(() => judge(lan, 'rename', { name: 'Bà Mơ' }), /NPC/)
judge(lan, 'rename', { name: 'Hoa' })
assert.equal(act('Lan').me.name, 'Hoa')
judge(lan, 'rename', { name: 'Lan' })

act('Lan', 'chat', { msg: 'Tin xấu' })
judge(lan, 'purge')
assert.ok(!db.chat.some((m) => m.sender === lan.id))
judge(lan, 'square')
assert.equal(lan.area, 9)

// A recovery code hands the character to a new device, once.
act('Minh', 'gmLogin', { key: 'key' })
act('Boss', 'gmRole', { id: minh.id, role: '' })
judge(minh, 'recover')
let { code } = db.recovery[minh.id]
assert.match(code, /^[A-Z2-9]{8}$/)
assert.equal(act('Lan').roster.find((x) => x.id === minh.id).management, undefined, 'Only the GM sees codes')
assert.ok(!JSON.stringify(act('Minh')).includes(code), 'Not even the current holder')
assert.ok(!JSON.stringify(db.discipline).includes(code))
assert.equal(act('Boss').roster.find((x) => x.id === minh.id).management.recovery.code, code)
const recover = (text) => api({ a: 'recover', code: text })
assert.throws(() => recover('SAISAISA'), /sai hoặc đã hết hạn/)
assert.throws(() => api({ a: 'recover' }), /sai hoặc/)
const old = token.Minh
const wealth = [minh.coins, minh.items.length]
const got = recover(' ' + code.slice(0, 4).toLowerCase() + '-' + code.slice(4) + ' ')
assert.equal(got.me.id, minh.id)
assert.notEqual(got.me.token, old)
assert.equal(got.gm, false)
assert.deepEqual([minh.coins, minh.items.length], wealth)
token.Minh = got.me.token
assert.throws(() => api({ a: 'poll', token: old }), (e) => e.message === 'join' && /thiết bị khác/.test(e.notice))
assert.throws(() => recover(code), /sai hoặc/)
judge(minh, 'recover')
code = db.recovery[minh.id].code
now += 24 * 3600000
assert.throws(() => recover(code), /hết hạn/)
// A banned character stays banned and the code is kept for later.
judge(minh, 'recover')
code = db.recovery[minh.id].code
judge(minh, 'ban', { reason: 'x', minutes: 5 })
assert.throws(() => recover(code), /banned/)
judge(minh, 'unban')
// The expired code above was the first miss of this minute.
for (let i = 0; i < 9; i++) assert.throws(() => recover('X' + i), /sai hoặc/)
assert.throws(() => recover(code), /quá nhiều/)
now += 60000
token.Minh = recover(code).me.token
assert.throws(() => judge(minh, 'recovered'), /không hợp lệ/)

// Removing someone in the middle of everything.
act('Minh')
db.weddings.push({ id: 900, day: '2026-12-01', ids: [lan.id, minh.id], guests: [], cards: [], total: 0 })
Object.assign(lan, { partner: minh.id, pair: 900 })
Object.assign(minh, { partner: lan.id, pair: 900 })
const house = db.lots.find((l) => l.kind === 'house')
Object.assign(house, { owner: lan.id, sale: 0 })
const item = (id) => ({ id, k: 'cake', grade: 0 })
db.sales.push(
  { id: 901, seller: lan.id, minutes: 60, price: 300, step: 5, end: now + 3600000, o: item(9001), name: 'Hoa', bidder: minh.id },
  { id: 902, seller: minh.id, minutes: 60, price: 200, step: 5, end: now + 3600000, o: item(9002), name: 'Hoa', bidder: lan.id },
)
db.chief = lan.id
db.meeting = { host: minh.id, topic: 'Họp', start: now, end: now + 60000, guests: [lan.id, minh.id], votes: { [lan.id]: true }, opened: true }
const coins = minh.coins
assert.throws(() => judge(lan, 'remove', { confirm: 'lan' }), /đúng tên/)
judge(lan, 'remove', { confirm: 'Lan' })
assert.equal(minh.partner, 0)
assert.equal(minh.coins, coins + 300)
assert.equal(house.owner, 0)
assert.ok(house.sale > 0)
assert.equal(db.chief, 0)
assert.deepEqual(db.sales.map((e) => [e.id, e.bidder]).filter(([id]) => id > 900), [[902, undefined]])
assert.deepEqual(db.meeting.guests, [minh.id])
const view = act('Minh')
assert.ok(!view.roster.some((x) => x.id === lan.id))
assert.equal(view.townStats.residents, 3)
assert.equal(db.users[lan.id - 1], lan, 'Everyone keeps their number')
assert.throws(() => act('Lan'), (e) => e.message === 'join' && /xoá/.test(e.notice))
assert.throws(() => judge(lan, 'warn', { reason: 'x' }), /Không tìm thấy/)
assert.throws(() => act('Boss', 'gmEdit', { id: lan.id }), /Không tìm thấy/)

// The town runs on: the sale ends, months pass, the name is free and the save loads.
now += 3700000
act('Minh')
assert.ok(!db.sales.some((e) => e.id === 902))
now += 70 * 86400000
act('Boss')
db.election = null
const back = api({ a: 'join', birth: '1999-03-03', token: token.Lan, name: 'Lan' }).me
assert.notEqual(back.id, lan.id)
act('Boss', 'gmLogin', { key: 'key' })
act('Boss', 'gmCreate', { count: 5 })
act('Boss', 'gmClearTests')
assert.equal(act('Boss').roster.length, 4)
assert.equal(act('Boss').discipline[0].name, '5 nhân vật test')
const again = create(JSON.parse(JSON.stringify(db)), () => {}, 'key')
assert.equal(again({ a: 'poll', token: token.Minh }).roster.length, 4)
console.log('warden ok')
