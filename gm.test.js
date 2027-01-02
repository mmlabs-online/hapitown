const assert = require('node:assert/strict')
const create = require('./live')
let db
const restart = () => create(db && JSON.parse(JSON.stringify(db)), (state) => (db = state), 'secret')
let api = restart()
const gm = api({ a: 'join', birth: '1999-03-03', name: 'GM' }).me
const player = api({ a: 'join', birth: '1999-03-03', name: 'Test 003' }).me
const admin = (a, args = {}) => api({ token: gm.token, a, ...args })
const poll = () => api({ token: player.token, a: 'poll' })
assert.throws(() => admin('gmCreate', { count: 2 }), /quyền GM/)
admin('gmLogin', { key: 'secret' })
for (const count of [0, 201, 1.5]) assert.throws(() => admin('gmCreate', { count }))
const snapshot = admin('gmCreate', { count: 200 })
assert.equal(snapshot.roster.length, 202)
assert.equal(snapshot.online.length, 202)
const actors = snapshot.online.slice(2)
assert(actors.every((x) => x.area === 9 && x.x === x.sx && x.y === x.sy))
assert.equal(new Set(actors.map((x) => x.x + ',' + x.y)).size, 200)
const toggle = { id: 3, online: false }
assert.throws(() => api({ token: player.token, a: 'gmPresence', ...toggle }), /quyền GM/)
for (const invalid of [{ id: player.id }, { id: 999 }, { online: 1 }, { all: true }])
  assert.throws(() => admin('gmPresence', { ...toggle, ...invalid }))
const before = poll()
admin('gmPresence', toggle)
const after = api({ token: player.token, a: 'poll', sync: before.sync })
assert.equal(after.online.length, 201)
assert(!after.online.some((x) => x.id === 3))
assert.equal(after.townStats.online, 201)
assert.equal(admin('gmPresence', { all: true, online: false }).online.length, 2)
assert.equal(admin('gmPresence', { id: 3, online: true }).online.length, 3)
assert.equal(admin('gmPresence', { all: true, online: true }).online.length, 202)
admin('gmPresence', toggle)
delete db.users[3].testOnline
db.users[3].area = -1
assert.equal(new Set(db.users.map((x) => x.name)).size, 202)
for (const x of snapshot.roster.slice(2)) {
  assert(x.management.test)
  assert.equal(
    x.management.base.reduce((a, b) => a + b),
    190,
  )
  assert.equal(x.management.coins, snapshot.cfg.start)
  assert(!x.token)
}
assert(!poll().roster.some((x) => x.management))
const edit = {
  id: player.id,
  previousCoins: player.coins,
  coins: 1106,
  base: [0, 20, 40, 60, 100],
  key: 'cat',
  grade: 5,
  count: 2,
}
assert.throws(() => api({ token: player.token, a: 'gmEdit', ...edit }), /quyền GM/)
for (const invalid of [
  { id: 999 },
  { base: [1] },
  { base: [1, 2, 3, 4, 101] },
  { coins: -1 },
  { grade: 6 },
  { key: 'ring' },
  { key: '__proto__' },
  { count: 49 },
])
  assert.throws(() => admin('gmEdit', { ...edit, ...invalid }))
assert.equal(poll().me.coins, player.coins)
assert.equal(poll().me.items.length, 0)
admin('gmEdit', edit)
assert.throws(() => admin('gmEdit', edit), /Số dư/)
assert.deepEqual(poll().me.stats, edit.base)
assert.equal(poll().me.items.length, 2)
assert.equal(poll().me.items[0].pet.buffs.length, 2)
admin('gmEdit', { id: 3, key: 'gold', grade: 0, count: 1 })
api = restart()
assert(!poll().online.some((x) => x.id === 3))
assert.equal(poll().online.find((x) => x.id === 4).area, 9)
assert.equal(poll().me.coins, 1106)
assert(db.secrets[db.users[2].items[0].id])
assert.throws(() => admin('gmEdit', edit), /Số dư/, 'the role outlives a restart')

// Roles: the owner names helpers, and helpers only look after people.
const role = (id, to) => admin('gmRole', { id, role: to })
const helper = (a, args = {}) => api({ token: player.token, a, ...args })
assert.throws(() => helper('gmRole', { id: gm.id, role: '' }), /quyền GM/)
assert.throws(() => role(gm.id, ''), /của mình/)
assert.throws(() => role(player.id, 'owner'), /không hợp lệ/)
assert.throws(() => role(3, 'gm'), /Không tìm thấy/)
role(player.id, 'gm')
api = restart()
let view = helper('poll')
assert(view.gm && !view.gmOwner && !view.audit && view.gmLog.length)
const third = api({ a: 'join', birth: '1999-03-03', name: 'Ba' }).me
helper('gmJudge', { id: third.id, act: 'mute', minutes: 5, reason: 'thử' })
for (const [a, args] of [['gmEdit', { id: third.id, coins: 1, previousCoins: third.coins }], ['config', { cfg: {} }], ['gmCreate', { count: 1 }], ['gmJudge', { id: third.id, act: 'recover' }], ['gmJudge', { id: third.id, act: 'remove', confirm: 'Ba' }], ['restore', { id: 1 }], ['appoint', { id: third.id }]])
  assert.throws(() => helper(a, args), /chỉ chủ phố/, a + (args.act || ''))
assert.throws(() => helper('gmJudge', { id: gm.id, act: 'warn', reason: 'x' }), /đang có quyền GM/)
assert.match(helper('poll').gmLog[0].text, /cấm chat Ba/)
helper('gmExit')
assert(!helper('poll').gm)
assert(helper('gmLogin').gm, 'a helper switches back on without a key')
role(player.id, '')
assert(!helper('poll').gm)
assert.throws(() => helper('gmLogin'), /Sai mã/)
// Five wrong keys close the door for everybody, a new character included.
for (let i = 0; i < 4; i++) assert.throws(() => api({ token: third.token, a: 'gmLogin', key: 'x' + i }), /Sai mã/)
assert.throws(() => api({ token: third.token, a: 'gmLogin', key: 'secret' }), /15 phút/)
assert(admin('gmLogin').gm, 'the owner needs no key')
console.log('GM creation, permissions, stats, gifts, capacity and persistence OK')
