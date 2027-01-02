// Others walk evenly between two reports from the server.
const assert = require('node:assert/strict')
const { glide, keepInSquare, plinth } = require('./square')
const at = (x, y, area = 9) => ({ x, y, area })
let g = glide(undefined, at(300, 600), 0, 800)
assert.deepEqual([g.x, g.y, g.moving, g.facing], [300, 600, false, 0], 'there at once when first seen')
g = glide(g, at(500, 600), 1000, 800)
assert.deepEqual([g.x, g.moving, g.facing], [300, true, 2])
g = glide(g, at(500, 600), 1400, 800)
assert.equal(g.x, 400)
// News on the way: go on from where the figure is drawn, without a jump.
g = glide(g, at(400, 800), 1400, 800)
assert.deepEqual([g.x, g.y, g.facing], [400, 600, 0])
g = glide(g, at(400, 800), 2200, 800)
assert.deepEqual([g.x, g.y, g.moving], [400, 800, false], 'ends exactly where the server says')
assert.equal(glide(g, at(100, 200, 3), 2300, 800).moving, false, 'another place: no walk across')
// Never drawn on the plinth.
g = glide(undefined, at(600, 450), 0, 800)
for (let t = 0; t <= 800; t += 50) {
  g = glide(g, at(1000, 450), t, 800)
  const p = keepInSquare(g.x, g.y)
  assert(Math.hypot(p.x - g.x, p.y - g.y) < 2, JSON.stringify([g.x, g.y, plinth]))
}
console.log('Bước đi của người khác đạt')
