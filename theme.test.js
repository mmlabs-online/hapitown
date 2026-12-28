// The season's dress never touches the open floor, and every season looks different.
const assert = require('node:assert/strict')
const T = require('./theme'), sky = require('./sky')
assert.deepEqual([...T.looks].sort(), sky.seasonKeys.slice(1).sort())
const { W, H, floor, reach } = T
const picture = () => {
  const d = new Uint8ClampedArray(W * H * 4)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const open = x >= floor.left && x < floor.right && y >= floor.top && y < floor.bottom
    d.set(open ? [238, 192, 132, 255] : [51, 138, 74, 255], (y * W + x) * 4)
  }
  return d
}
const seen = new Set()
for (const look of T.looks) {
  const a = picture(), b = picture()
  T.yard(a, look); T.yard(b, look)
  assert.deepEqual(a, b, 'same picture for everybody')
  const inner = new Set()
  for (let y = floor.top + reach + 2; y < floor.bottom - reach - 2; y++) for (let x = floor.left + reach + 2; x < floor.right - reach - 2; x++) {
    const i = (y * W + x) * 4
    inner.add(a.slice(i, i + 3).join())
  }
  assert.equal(inner.size, 1, look + ' keeps the floor clear')
  seen.add([...inner][0] + a.slice(0, 3).join())
  const leaf = new Uint8ClampedArray([232, 67, 47, 255, 51, 138, 74, 255, 124, 74, 48, 255, 0, 0, 0, 0])
  T.tree(leaf, look)
  assert.equal(leaf.slice(0, 3).join() === '232,67,47', look === 'summer', 'red flowers only in summer')
  assert.equal(leaf.slice(8, 11).join(), '124,74,48', 'the trunk stays')
}
assert.equal(seen.size, 4)
// The seasonal floor replaces the paving only, and stays the same for everybody.
{
  const { read } = require('./tools/png')
  const load = (name) => { const { w, data } = read(__dirname + '/assets/retro/' + name + '.png'); return { w, data } }
  const art = { ground: load('grounds'), bits: load('ground-bits') }
  const base = read(__dirname + '/assets/retro/sanpho.png')
  const paving = new Set(['237,191,132', '223,169,119', '244,203,148', '225,174,121', '243,201,141'])
  const means = []
  for (const look of T.looks) {
    const a = Uint8ClampedArray.from(base.data), b = Uint8ClampedArray.from(base.data), plain = Uint8ClampedArray.from(base.data)
    T.lay(a, look, art); T.lay(b, look, art)
    assert.deepEqual(a, b)
    const sum = [0, 0, 0]
    let n = 0, left = 0
    for (let i = 0; i < W * H; i++) {
      const was = [...base.data.slice(i * 4, i * 4 + 3)].join()
      if (!paving.has(was)) for (let k = 0; k < 3; k++) assert.equal(a[i * 4 + k], base.data[i * 4 + k])
      else if (i > 60 * W) { n++; for (let k = 0; k < 3; k++) sum[k] += a[i * 4 + k]; if (look !== 'autumn' && paving.has([...a.slice(i * 4, i * 4 + 3)].join())) left++ }
    }
    assert(left < n / 100, look + ' covers the paving')
    means.push(sum.map((v) => v / n))
    T.yard(plain, look, art)
  }
  // Grass is green, sand is yellow, snow is the lightest.
  const at = (look) => means[T.looks.indexOf(look)]
  assert(at('spring')[1] > at('spring')[0] && at('spring')[1] > at('spring')[2])
  assert(at('summer')[0] > at('summer')[2] + 40)
  assert(Math.min(...at('winter')) > 190)
}
console.log('Season themes OK')
