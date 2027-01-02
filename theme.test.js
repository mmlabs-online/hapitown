const assert = require('node:assert/strict')
const T = require('./theme'), sky = require('./sky')
assert.deepEqual([...T.looks].sort(), sky.seasonKeys.slice(1).sort())
for (const look of T.looks) {
  const leaf = new Uint8ClampedArray([232, 67, 47, 255, 51, 138, 74, 255, 124, 74, 48, 255, 0, 0, 0, 0])
  T.tree(leaf, look)
  assert.equal(leaf.slice(0, 3).join() === '232,67,47', look === 'summer', 'red flowers only in summer')
  assert.equal(leaf.slice(8, 11).join(), '124,74,48', 'the trunk stays')
}
console.log('Season themes OK')
