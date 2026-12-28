const assert = require('node:assert/strict')
const { compactTem } = require('./rules')
for (const [amount, expected] of [
  [0, '0'],
  [999, '999'],
  [1000, '1K'],
  [1106, '1,1K'],
  [999999, '999,99K'],
  [1000000, '1M'],
  [1234567890, '1,23B'],
  [999999999999, '999,99B'],
  [1000000000000, '1T'],
  [999999999999999, '999,99T'],
])
  assert.equal(compactTem(amount), expected)
console.log('Compact tem amounts OK')
