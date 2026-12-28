const assert = require('node:assert/strict')
const create = require('./live')
const R = require('./rules')
let now = Date.parse('2026-12-20T08:00:00+07:00'),
  db
Date.now = () => now
const api = create(null, (s) => (db = s), 'key')
const token = api({ a: 'join', birth: '1999-03-03', name: 'Mai' }).me.token
const act = (a = 'poll', args = {}) => JSON.parse(JSON.stringify(api({ a, token, ...args })))
act('rent', { id: 6, room: 0, days: 5, version: act().lots.find((l) => l.id === 6).version })
const channel = (key) => act().chat.filter((m) => R.chatChannel(m) === key)

assert.equal(R.chatChannel({ sender: 1, kind: 'resident' }), 'talk')
assert.equal(R.chatChannel({ sender: 1, kind: 'loa' }), 'talk')
assert.equal(R.chatChannel({ sender: 1, kind: 'town' }), 'town')
assert.equal(R.chatChannel({ kind: 'npc' }), 'town')
assert.equal(R.chatChannel({ sender: 1 }), 'talk', 'Lines saved before kinds')

// A flood of town news leaves the conversation alone, and the other way round.
act('chat', { msg: 'Câu đầu' })
act('gmLogin', { key: 'key' })
for (let i = 0; i < R.chatKeep + 10; i++) act('townName', { name: 'Phố ' + i })
assert.equal(channel('town').length, R.chatKeep)
assert.deepEqual(channel('talk').map((m) => m.msg), ['Câu đầu'])
for (let i = 0; i < R.chatKeep; i++) {
  now += 5000
  act('chat', { msg: 'Tin ' + i })
}
assert.equal(channel('talk').length, R.chatKeep)
assert.equal(channel('town').length, R.chatKeep)
assert.equal(channel('talk')[0].msg, 'Tin 0')
const order = act().chat.map((m) => m.n)
assert.deepEqual(order, order.slice().sort((a, b) => a - b))
console.log('channels ok')
