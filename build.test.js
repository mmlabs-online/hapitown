const assert = require('node:assert/strict')
const B = require('./build')

for (const key of Object.keys(B.games)) {
  const wall = key === 'bricks'
  const move = (ms, n) => wall ? [ms] : [ms, n]
  let lowest = Infinity, highest = 0
  for (let seed = 0; seed < 50; seed++) {
    const play = (log, ms) => B.play(key, seed, log, ms)
    const log = []
    for (let ms = 0; ms < 30000; ms += 20) {
      const v = play(log, ms), t = v.target
      if (!t) break
      if (ms >= v.ready && Math.abs(v.cursor - (wall ? t.x : t.center)) <= (wall ? 6 : t.radius - 3))
        log.push(move(ms, t.need))
    }
    const v = play(log)
    assert.deepEqual(v, play(JSON.parse(JSON.stringify(log))))
    assert.equal(B.shifts(key, v.points, seed), 3)
    lowest = Math.min(lowest, v.points)
    assert.equal(B.over(key, seed, log, log.at(-1)[0] - 1), false)
    assert.equal(B.over(key, seed, log, log.at(-1)[0]), log.length === 20)
    assert.equal(B.over(key, seed, [], 30000), true)
    const bad = [null, {}, [], 'x', ...[NaN, Infinity, -1, 0.5, '1', 30000, 1e40].map(ms => move(ms, 1)),
      ...[NaN, Infinity, -1, 0, 4, '2', 1.5].map(n => [500, n]), [900, 1, 2]]
    assert.deepEqual(play(bad), play([]))
    assert.deepEqual(play([...log, ...bad]), v)
    assert.deepEqual(play(Array(301).fill(log[0])), play([]))
    assert.deepEqual(play([log[0], log[0], move(0, 1)]), play([log[0]]))
    for (const step of [100, 163, 320, 500, 1000]) {
      const spam = Array.from({ length: Math.ceil(30000 / step) }, (_, i) => move(i * step, 1 + (i + seed) % 3))
      const score = play(spam).points
      highest = Math.max(highest, score)
      assert.equal(B.shifts(key, score, seed), 1)
    }
  }
  console.log(key, { lowest, highest })
}
