// Dates of birth: asked when moving in, age and size follow, changes a year are limited by the GM.
const assert = require('node:assert/strict')
const create = require('./live'), R = require('./rules')
let now = Date.parse('2026-12-20T08:00:00+07:00'),
  db
Date.now = () => now
const api = create(null, (s) => (db = s), 'key')
const join = (name, birth) => {
  const { token } = api({ a: 'join', name, ...(birth !== undefined && { birth }) }).me
  return (a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token, ...args })))
}
for (const bad of [undefined, '', '07-05', '2000-13-01', '2001-02-29', '1800-01-01', '2030-01-01', 5, null]) assert.throws(() => join('Sai', bad), /sinh|18 tuổi/)
assert.throws(() => join('Sai', '2008-12-21'), /đủ 18/) // Eighteen tomorrow.
const mai = join('Mai', '2008-12-20'), an = join('An', '2005-12-21'), old = join('Cũ', '1950-01-01')
const seen = (id) => mai().roster.find((v) => v.id === id)
assert.equal(mai().me.age, 18)
assert.equal(mai().me.size, 0.8)
assert.deepEqual([seen(2).age, seen(2).size], [20, 0.8])
assert.deepEqual([seen(3).age, seen(3).size], [76, 1])
// The day after, An turns twenty-one and has grown up.
now += 86400000
assert.deepEqual([seen(2).age, seen(2).size], [21, 1])
db.users[0].coins = 9999
mai('rent', { id: 6, room: 0, days: 30, version: mai().lots.find((l) => l.id === 6).version })
db.cfg.birthEdits = 0
assert.throws(() => mai('birth', { value: '2000-01-01', share: true }), /khóa/)
db.cfg.birthEdits = 1
assert.throws(() => mai('birth', { value: '2015-01-01' }), /đủ 18/) // A refused date uses nothing up.
mai('birth', { value: '2000-01-01' })
assert.deepEqual([mai().me.age, mai().me.size], [26, 1])
assert.throws(() => mai('birth', { value: '2008-12-20' }), /hết 1 lần/)
db.cfg.birthEdits = 2
mai('birth', { value: '2008-12-20' })
assert.throws(() => mai('birth', { value: '2000-01-01' }), /hết 2 lần/)
assert.throws(() => mai('profile', { name: 'Mai', age: 30 }), /ngày sinh/)
assert.equal(seen(1).bornOn, undefined)
mai('birth', { share: true })
assert.equal(seen(1).bornOn, '12-20')
assert.equal(JSON.stringify(seen(1)).includes('2008'), false, 'the year stays private')
mai('birth', { share: false })
assert.equal(seen(1).bornOn, undefined)
// A resident from before: old age and usual size until the date is declared, once.
const u = db.users[0]
delete u.born
delete u.birth
u.age = 18
assert.deepEqual([mai().me.age, mai().me.size], [18, 1])
assert.throws(() => mai('birth', { share: true }), /Hãy chọn/)
assert.throws(() => mai('birth', { value: '2015-01-01' }), /đủ 18/)
mai('birth', { value: '1990-07-05', share: true })
assert.deepEqual([mai().me.age, mai().me.size], [36, 1])
assert.throws(() => mai('birth', { value: '1991-07-05' }), /hết 2 lần/)
now = Date.parse('2027-01-02T08:00:00+07:00')
mai('birth', { value: '1991-07-05' })
assert.equal(mai().me.age, 35)
// Leap days.
assert.equal(R.ageOn(2004, '02-29', '2025-02-28'), 20)
assert.equal(R.ageOn(2004, '02-29', '2025-03-01'), 21)
console.log('Ngày sinh, tuổi và cỡ người: ổn')
