const assert = require('node:assert/strict')
const create = require('./live')
const council = require('./meeting')
let now = Date.parse('2026-07-06T08:00:00+07:00'),
  db
Date.now = () => now
const api = create(null, (s) => (db = s), 'key')
function join(name, home = true) {
  const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
  const act = (a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token, ...args })))
  if (home) act('rent', { id: 6, room: 0, days: 5, version: act().lots.find((l) => l.id === 6).version })
  return act
}
const [mai, an, binh] = ['Mai', 'An', 'Bình'].map((n) => join(n))
const khach = join('Khách', false)
const yard = { area: 9, x: council.site.atX, y: council.site.atY }
const call = { topic: 'Lắp đèn đường?', wait: 3 }

assert.throws(() => mai('meetingCall', call), /Khu phố trưởng/)
db.chief = mai().me.id
assert.throws(() => mai('meetingCall', { topic: ' ', wait: 3 }), /nội dung/)
assert.throws(() => mai('meetingCall', { ...call, wait: 0 }))
mai('meetingCall', call)
assert.throws(() => mai('meetingCall', call), /Đã có/)
assert.equal(an().meeting.topic, call.topic)

// The stage holds one thing at a time.
db.users.find((u) => u.name === 'Bình').birth = '07-06'
binh('birth', { share: true })
assert.throws(() => binh('partyOpen'), /buổi họp/)

an('move', { area: 9, x: 1400, y: 300 })
assert.throws(() => an('meetingJoin'), /trước sân khấu/)
khach('move', yard)
assert.throws(() => khach('meetingJoin'), /chỗ ở/)
for (const u of [mai, an, binh]) {
  u('move', yard)
  u('meetingJoin')
}
assert.deepEqual({ x: mai().me.x, y: mai().me.y }, council.desk)
assert.deepEqual({ x: an().me.x, y: an().me.y }, council.seat(0))
assert.deepEqual({ x: binh().me.x, y: binh().me.y }, council.seat(1))
assert.throws(() => an('meetingVote', { yes: true }), /Chưa đến giờ/)

now += 3 * 60000
an()
assert(an().chat.some((m) => m.msg.includes('Họp khu phố bắt đầu')))
mai('meetingVote', { yes: true })
an('meetingVote', { yes: false })
an('meetingVote', { yes: true })
assert.deepEqual(council.tally(an().meeting), { yes: 2, no: 0 })
assert.throws(() => an('meetingStop'), /người gọi họp/)
now += mai().cfg.meetingMinutes * 60000
assert.equal(mai().meeting ?? null, null)
assert(mai().chat.some((m) => m.msg.includes('Thông qua (2 đồng ý, 0 không)')))
const [photo] = mai().album
assert.equal(photo.kind, 'meeting')
assert.equal(photo.topic, call.topic)
assert.deepEqual([photo.yes, photo.no, photo.verdict], [2, 0, 'Thông qua'])
assert.equal(photo.host.name, 'Mai')
assert.deepEqual(photo.guests.map((x) => x.name), ['An', 'Bình'])
assert(!JSON.stringify(photo).includes('token'))
const meet = (u) => db.users.find((x) => x.id === u().me.id).month.meet || 0
assert.equal(meet(an), 2)
assert.equal(meet(binh), 0, 'sitting without voting earns nothing')

// A second meeting on the same day counts, but brings no more points.
mai('meetingCall', { ...call, wait: 1 })
now += 60000
an()
an('move', yard)
an('meetingJoin')
an('meetingVote', { yes: false })
mai('meetingStop')
an()
assert.equal(an().meeting ?? null, null)
assert(an().chat.some((m) => m.msg.includes('Không thông qua')))
assert.equal(meet(an), 2)

// Before it opens the host may call it off.
mai('meetingCall', call)
mai('meetingStop')
assert.equal(mai().meeting ?? null, null)
binh('partyOpen')
assert.throws(() => mai('meetingCall', call), /tiệc sinh nhật/)
console.log('Town meeting OK')
