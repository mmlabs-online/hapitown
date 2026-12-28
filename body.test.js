// The look residents put together: choices, checks, the registry, and sheets that match the lists.
const assert = require('node:assert/strict')
const R = require('./rules'), png = require('./tools/png')
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name, more) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name, ...more }).me
  return Object.assign((a = 'poll', args = {}) => api({ token, a, ...args }), { id, user: () => db.users.find((u) => u.id === id) })
}
for (const g of [0, 1]) {
  assert.deepEqual(R.readBody(R.body.plain[g], g), R.body.plain[g])
  for (let i = 0; i < 200; i++) assert(R.readBody(R.randomBody(g), g))
}
const good = [2, 5, 4, 7, 3], clean = [0, 0, 0, 0, 0, 0]
for (const bad of [[2, 25, 4, 7, 0], [9, 5, 4, 7, 0], [2, 5, 99, 7, 0], [2, 5, 4, -1, 0], [2, 5, 4, 7, 8], [2, 5, 4, 7, 0, 1], [2, 5, 4, 7, 0, 0, 0, 1], [2, 5, 4], [2, 5, 4, '7', 0], [2.5, 5, 4, 7, 0], 'constructor', null, {}]) assert.throws(() => join('Sai', { hair: 1, body: bad }))
assert.deepEqual(R.readBody([2, 5, 4, 7], 1), [2, 5, 4, 7, 0, ...clean])
// Newcomers get what they chose, or the plain look of their gender.
const an = join('An', { hair: 1, body: good }), binh = join('Bình', { hair: 0 }), old = join('Cũ', { hair: 0, skin: 3 })
assert.deepEqual(an().me.skin, [...good, ...clean])
assert.deepEqual(binh().roster.find((v) => v.id === an.id).skin, [...good, ...clean])
assert.deepEqual(binh().me.skin, R.body.plain[0])
assert.equal(old().me.skin, 3)
an.user().coins = old.user().coins = 1000
// Looks are sold by the make-up artist only: not without a home, not from afar, not for a stale price.
const buy = (who, body, price) => who('makeup', { body, price })
const dyed = [2, 5, 6, 7, 1]
assert.throws(() => buy(an, dyed, 16), /Chưa có|chỗ ở/)
db.lots[0].owner = an.id
db.lots[1].owner = old.id
assert.throws(() => buy(an, dyed, 16), /Hãy đến gặp/)
for (const v of [an, old]) Object.assign(v.user(), { area: 9, x: R.salon.x, y: R.salon.y + 8 })
const both = R.defaults.salonDye + R.defaults.salonEyes
an(), old()
an.user().coins = old.user().coins = 1000
assert.throws(() => buy(an, dyed, both - 1), /Giá/)
assert.throws(() => buy(an, good, 0), /đúng dáng/)
assert.throws(() => buy(an, [2, 25, 6, 7, 1], both))
buy(an, dyed, both)
assert.deepEqual(an().me.skin, [...dyed, ...clean])
assert.equal(an.user().coins, 1000 - both)
// Paid once: back and forth for nothing.
buy(an, good, 0)
buy(an, dyed, 0)
assert.equal(an.user().coins, 1000 - both)
an.user().coins = 1
assert.throws(() => buy(an, [3, 5, 6, 7, 1], R.defaults.salonSkin))
assert.deepEqual(an().me.skin, [...dyed, ...clean])
an.user().coins = 1000
// A resident with a preset outfit makes the first look for free, then pays like everybody.
buy(old, [0, 20, 1, 1, 2], 0)
assert.deepEqual(old().me.skin, [0, 20, 1, 1, 2, ...clean])
assert.equal(old.user().coins, 1000)
assert.throws(() => buy(old, [1, 20, 1, 1, 2], 0), /Giá/)
// The registry changes papers, not looks. Hair that suits a new gender comes with it.
const save = (more) => an('profile', { name: 'An', ...more })
assert.throws(() => save({ body: good }), /Đổi ngoại hình ở/)
assert.throws(() => save({ skin: 4 }), /Đổi ngoại hình ở/)
save({ gender: 0 })
assert(R.body.cuts[0].includes(an().me.skin[1]))
// Beards are for men, marks for everybody. Nothing on the face is always free.
const cut = an().me.skin[1], face = [2, cut, 6, 7, 1, 2, 4, 1, 2, 3, 0]
const extras = ['salonBeard', 'salonBeardDye', 'salonCheeks', 'salonBrow', 'salonScar'].reduce((n, k) => n + R.defaults[k], 0)
an.user().coins = 1000
buy(an, face, extras)
assert.deepEqual(an().me.skin, face)
buy(an, [...face.slice(0, 5), 0, 4, 0, 0, 0, 0], 0)
buy(an, face, 0)
save({ gender: 1 })
assert.deepEqual(an().me.skin.slice(5), [0, 0, 1, 2, 3, 0])
assert.throws(() => buy(an, [2, 5, 6, 7, 1, 1, 0, 1, 2, 3], 0), /kiểu tóc/)
// Builds: chosen when moving in, one price later, the usual one is always free.
const stout = [2, 5, 6, 7, 1, 0, 0, 1, 2, 3, 2]
buy(an, stout, R.defaults.salonBuild)
assert.equal(an().roster.find((v) => v.id === an().me.id).skin[10], 2)
buy(an, [...stout.slice(0, 10), 0], 0)
buy(an, stout, 0)
assert.throws(() => buy(an, [...stout.slice(0, 10), 3], 0))
// Sheets, and no body without swimwear: the cloth covers something in every standing frame.
const size = (name) => { const v = png.read(__dirname + '/assets/retro/' + name + '.png'); return [v.w, v.h] }
assert.deepEqual(size('bodies'), [96 * R.body.tones.length, 256])
assert.deepEqual(size('swimwear'), [96 * R.body.swims.length, 256])
assert.deepEqual(size('eyes'), [96 * R.body.eyes.length, 256])
assert.deepEqual(size('marks'), [96 * ([R.body.beards, R.body.cheeks, R.body.brows, R.body.scars].flat().length - 4), 128])
assert.deepEqual(size('legwear'), [192, 128])
assert.deepEqual(size('hair'), [1536, 128 * Math.ceil((Math.max(...R.body.cuts.flat()) + 1) / 4)])
const wear = png.read(__dirname + '/assets/retro/swimwear.png'), bodies = png.read(__dirname + '/assets/retro/bodies.png')
for (const g of [0, 1])
  for (let dir = 0; dir < 4; dir++) {
    let cloth = 0
    for (let y = 0; y < 32; y++)
      for (let x = 32; x < 64; x++) {
        const row = g * 128 + dir * 32 + y
        if (!wear.data[(row * wear.w + x) * 4 + 3]) continue
        cloth++
        const c = bodies.data.subarray((row * bodies.w + x) * 4)
        assert(Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) < 40, 'the body itself is dressed there')
      }
    assert(cloth > 10)
  }
console.log('Dáng nhân vật, hộ tịch và bảng hình: ổn')
