// The GM says how many waves an item rain has; the setting is only the first suggestion.
const assert = require('node:assert/strict')
const create = require('./live')
let now = Date.parse('2026-12-20T08:00:00+07:00')
Date.now = () => now
const api = create(null, () => {}, 'key')
const { token } = api({ a: 'join', birth: '1999-03-03', name: 'GM' }).me
const act = (a = 'poll', args = {}) => api({ a, token, ...args })
act('gmLogin', { key: 'key' })
const { gap, waves } = act().cfg
for (const bad of [0, 51, 1.5, '3', null]) assert.throws(() => act('rain', { keys: ['cake'], delay: 0, waves: bad }))
const count = (args) => {
  let n = 0
  act('rain', { keys: ['cake'], delay: 0, ...args })
  for (n = 1; act().rain; n++) now += gap * 1000
  return n
}
assert.equal(count({ waves: 1 }), 1)
assert.equal(count({ waves: 7 }), 7)
assert.equal(count({}), waves)
console.log('Số đợt mưa vật phẩm: ổn')
