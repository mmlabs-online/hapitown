// Holiday pets: only around their holiday, in the park, from the guest, never in the shop.
const assert = require('node:assert/strict')
const create = require('./live'), R = require('./rules'), events = require('./events'), png = require('./tools/png')
const at = (day) => Date.parse(day + 'T12:00:00+07:00')
const keys = Object.keys(R.festive), of = (day) => keys.filter((k) => R.festive[k][3] === day)
assert.equal(of('tet').length, 12)
for (const [day, list] of [['2026-12-24', ['noel']], ['2026-12-30', ['noel', 'tet']], ['2027-02-06', ['tet']], ['2026-09-25', ['moon']], ['2026-10-31', ['ween']], ['2026-06-02', ['cream']], ['2026-09-02', ['land']], ['2026-07-20', []]])
  assert.deepEqual(events.petDays(at(day)), list, day)
assert.deepEqual(events.petDays(at('2026-07-20'), { key: 'moon', start: 0 }), ['moon'])
assert.deepEqual(events.petDays(at('2026-12-24'), { key: 'fire', start: 0 }), [])
// The Goat takes over from the Horse for Tết 2027.
assert.deepEqual([events.zodiac(at('2026-12-24')), events.zodiac(at('2027-02-06')), events.zodiac(at('2027-06-01'))], [6, 7, 7])
// Every pet has a drawing in every direction and step.
const sheet = png.read('assets/retro/pets.png')
assert.equal(sheet.w, 96 * R.pets.length)
for (const k of keys)
  for (let n = 0; n < 12; n++) {
    let seen = 0
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (sheet.data[(((n / 3) | 0) * 32 + y) * sheet.w * 4 + (R.pets.indexOf(k) * 96 + (n % 3) * 32 + x) * 4 + 3]) seen++
    assert(seen > 150, k + ' ' + n)
  }
const real = Date.now
let now = at('2026-12-20'), db
Date.now = () => now
try {
  const api = create(null, (s) => (db = s), 'key')
  const { token } = api({ a: 'join', birth: '1999-03-03', name: 'Mai' }).me
  const act = (a = 'poll', args = {}) => api({ a, token, ...args })
  act('gmLogin', { key: 'key' })
  const visit = () => { now += 200000; return act('move', { area: 19, x: 400, y: 250 }).park.animals.map((v) => v.k) }
  const set = (festivePark) => act('config', { cfg: { ...act().cfg, festivePark } })
  act('rent', { id: 6, room: 0, days: 5, version: act().lots.find((l) => l.id === 6).version })
  set(100)
  let seen = Array.from({ length: 12 }, visit).flat()
  assert(seen.every((k) => R.festive[k]?.[3] === 'noel'), seen.join())
  set(0)
  assert(Array.from({ length: 6 }, visit).flat().every((k) => R.wildlife[k]))
  set(100)
  act('gmShow', { key: 'moon' })
  // The Moon festival has no pet of tier 1, a wild one comes then.
  assert(Array.from({ length: 12 }, visit).flat().every((k) => R.festive[k]?.[3] === 'moon' || R.tierOf(k) === 1))
  assert.throws(() => act('buy', { key: 'santaPal', price: 0 }))
  // A full collection brings one of the guest's own pets.
  act('gmShow', { key: 'tet' })
  act('move', { area: 9, x: events.spot.atX, y: events.spot.atY })
  act('eventGift')
  const u = db.users[0]
  events.hosts.find((h) => h.key === 'tet').pieces.forEach((_, i) => (u.event.have[i] = 1))
  act('eventReward')
  const goat = act().me.items.find((o) => R.festive[o.k])
  assert.deepEqual([goat.k, goat.grade, goat.pet.buffs.length], [of('tet')[events.zodiac(now)], 3, 3])
} finally {
  Date.now = real
}
console.log('Thú sự kiện: ổn')
