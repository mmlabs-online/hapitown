// Portraits are free, optional, seen by neighbours and kept after a restart.
const assert = require('node:assert/strict'),
  R = require('./rules'),
  create = require('./live')
let db
const save = (v) => (db = JSON.parse(JSON.stringify(v)))
let api = create(null, save, 'gm')
const join = (name) => {
  const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return (a = 'poll', b = {}) => api({ a, token, ...b })
}
const an = join('An'),
  bi = join('Bi')
const seen = () => bi().roster.find((v) => v.name === 'An').face
assert.equal(seen(), undefined)
const coins = an().me.coins
an('avatar', { face: R.faces })
assert.equal(seen(), R.faces)
assert.equal(an().me.coins, coins)
for (const face of [-1, R.faces + 1, 1.5, '3', null, undefined]) assert.throws(() => an('avatar', { face }))
api = create(db, save, 'gm')
assert.equal(seen(), R.faces)
an('avatar', { face: 0 })
assert.equal(seen(), undefined)
console.log('avatar ok')
