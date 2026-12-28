const assert = require('assert')
global.s = { me: { id: 1 }, lots: [{ id: 1, kind: 'house', owner: null }], roster: [] }
const P = require('./places')
// Every place but the square has a greeting and at least one page, and no two places open the same first page.
for (let i = 0; i <= 26; i++) {
  if (i === 9) continue
  const place = P.place(i, 1)
  assert(place.greeting && place.tabs.length, i)
  for (const t of place.tabs) assert(t.page)
}
assert.equal(P.place(9), null)
assert.notDeepEqual(P.place(0).tabs[0], P.place(1).tabs[0])
assert.notDeepEqual(P.place(21).tabs[0], P.place(22).tabs[0])
assert(P.place(2, 1).greeting.includes('chưa có chủ'))
// The show follows the clock: every scene of every title is reached, and the same second gives the same scene.
for (const [kind, list] of [['film', P.films], ['play', P.plays]]) {
  const seen = new Set()
  for (let t = 0; t < 600; t++) {
    const v = P.showing(kind, t * 1000)
    assert(v.words && v.next && v.at >= 0 && v.at < v.length && v.part >= 0 && v.part < 1)
    if (v.scene) seen.add(v.words)
  }
  assert.equal(seen.size, list.reduce((n, x) => n + x[1].length, 0))
  assert.deepEqual(P.showing(kind, 123456), P.showing(kind, 123456))
}
// One lot a day, the same however often it is drawn, for a day given as a number or as words.
assert.equal(P.lotOf(3, 20814), P.lotOf(3, 20814))
assert(P.lotOf(3, '2026-12-27')[3])
assert(new Set(Array.from({ length: 60 }, (_, d) => P.lotOf(3, 20800 + d)[0])).size >= 6)
console.log('Places OK')
