// Things for the back and the hand: one of each at a time, sold in the shop, drawn by gear-art.js.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const R = require('./rules.js')

for (const k of R.carried) {
  const [name, icon, price, bag, slot, stat, power] = R.goods[k]
  assert(name && icon && price > 0 && bag === 1 && stat >= 0 && stat < 5 && power > 0, k)
  assert(['Sau lưng', 'Cầm tay', 'Mũ'].includes(slot), k)
}
for (const k of ['pack', 'dragonPack']) assert.equal(R.goods[k][4], 'Sau lưng')
assert.equal(R.goods.purse[4], 'Cầm tay')

const strokes = []
const pen = { fillRect: (...a) => strokes.push(a), drawImage() {} }
const world = vm.createContext({
  document: { createElement: () => ({ getContext: () => pen }) },
  propArt: {
    disc: (p, x, y, rx, ry) => p(x - rx, y - ry, rx * 2 + 1, ry * 2 + 1, '#000'),
    cached: (key, w, h, paint) => {
      const before = strokes.length
      paint((x, y, a, b, color) => {
        assert(color, key + ' has no colour')
        assert(x >= 0 && y >= 0 && x + a <= w && y + b <= h, key + ' leaves its canvas: ' + [x, y, a, b])
        strokes.push([x, y, a, b])
      })
      assert(strokes.length > before, key + ' is empty')
      return {}
    },
  },
})
vm.runInContext(fs.readFileSync(__dirname + '/gear-art.js', 'utf8') + ';this.gearArt=gearArt', world)
const art = world.gearArt
for (const k of [...R.carried, 'pack', 'purse', 'dragonPack']) {
  assert(art.has(k), k)
  assert.equal(art.back.includes(k), R.goods[k][4] === 'Sau lưng', k)
  art.icon(pen, k, 0, 0, 32)
  for (let dir = 0; dir < 4; dir++)
    for (let frame = 0; frame < 3; frame++) {
      const before = strokes.length
      art.draw(pen, [k], 50, 50, 32, frame, dir, false)
      art.draw(pen, [k], 50, 50, 32, frame, dir, true)
      assert(strokes.length > before, k + ' is missing in direction ' + dir)
    }
}
// Everything that shines can be worn, with a sane size and colour.
for (const [k, [w, h, power, color]] of Object.entries(R.glows)) {
  assert.equal(R.goods[k][3], 1, k)
  assert(w > h * 2 && power > 0 && power <= 1 && /^\d+,\d+,\d+$/.test(color), k)
}
for (const k of art.head) assert.equal(R.goods[k][4], 'Mũ', k)
console.log('Back and hand items OK')
