const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { ready, check, search } = require('./tools/assets')
const { iconMeta } = require('./tools/icon-tags')
const R = require('./rules')
const rows = ready()
assert.deepEqual(check(rows).missing, [])
for (const key of Object.keys(R.goods))
  assert(
    rows.some((o) => o.key === key),
    key,
  )
const fox = search(rows, 'cáo lửa')[0]
assert.equal(fox.id, 'pet/fox')
assert.equal(search(rows, 'cao lua', { type: 'pet', source: 'minifolks-forest', size: '32x32' })[0], fox)
assert.equal(search(rows, 'fox', { type: 'furniture' }).length, 0)
assert.deepEqual(fox.animation.rows, ['down', 'left', 'right', 'up'])
assert.equal(search(rows, 'pcDesk')[0].id, 'furniture/pc-desk')
assert.equal(search(rows, 'den long', { type: 'festival' }).length, 2)
assert.throws(() => check([fox, fox]), /ID/)
assert.throws(() => check([{ ...fox, rect: [-1, 0, 96, 128] }]), /Ngoài/)
assert.throws(() => check([{ ...fox, rect: [0, 0, 96, 96] }]), /khung/)
const cli = JSON.parse(
  execFileSync(process.execPath, ['tools/assets.js', 'pet/fox', '--json'], { encoding: 'utf8' }),
)
assert.equal(cli.items[0].id, fox.id)
assert.deepEqual(cli.items[0].rect, fox.rect)
assert.deepEqual(iconMeta('item-icons', 'pack/item691.png'), {
  label: 'chìa khóa key',
  sheet: 'pack/items_sheet.png',
  rect: [96, 304, 16, 16],
})
assert.equal(iconMeta('item-icons', 'pack/items_sheet.png'), undefined)
// Every vehicle has its own row, those of the seasonal sets in a sheet of their own.
const rides = rows.filter((o) => o.id.startsWith('vehicle/') && !o.key.startsWith('ride-'))
// And once more from every side, in the order art.js reads them.
assert.deepEqual(rows.filter((o) => o.file === 'assets/retro/rides-iso.png').map((o) => o.key.slice(5)), require('fs').readFileSync('art.js', 'utf8').match(/const rideSeats = \{([^}]+)\}/)[1].match(/\w+(?=: \[)/g))
assert.deepEqual(rides.map((o) => o.key).sort(), [...R.vehicleKeys].sort())
assert(rides.every((o) => o.file === 'assets/retro/' + (R.suitOf[o.key] ? 'suit-rides' : 'rides') + '.png'))
for (const k of [...R.mounts, ...R.flyers]) assert(R.vehicleKeys.includes(k) && !R.pets.includes(k), k)
console.log('Danh mục hình và từ khóa OK')
const { transport } = require('./tools/transport-tags')
const bus = transport('BUS TOPDOWN/Red/MOVE/NORTHEAST/Red_BUS_CLEAN_NORTHEAST_000-sheet.png', '840×630')
assert.equal(bus.label, 'Xe buýt đỏ chạy đông bắc bảng hình')
assert.deepEqual(bus.animation, { cell: [210, 210], frames: 12, columns: 4, fps: 12 })
assert.equal(transport('Wreckage/Burnt/Bus/BUS_Burnt_000.png', '210×210').label, 'Xe buýt cháy khung rời')
assert.equal(transport('TAXI TOPDOWN/MOVE/SOUTH/TAXI_CLEAN_SOUTH_000.png', '100×100').animation, undefined)

const { medalTitles, medalRect } = require('./achievements')
const designs = require('./tools/medal-patterns')
const names = medalTitles(R, require('./events'))
assert.equal(new Set(names).size, names.length)
assert.equal(new Set(designs.map((d) => d[2])).size, names.length)
const medals = rows.filter((o) => o.id.startsWith('award/'))
assert.equal(new Set(medals.map((o) => o.rect.join(','))).size, names.length * 5)
for (const [i, title] of names.entries()) {
  const [, key, drawing] = designs.find((d) => d[0] === title)
  assert.match(drawing, /^[.#]{7}(\/[.#]{7}){6}$/)
  for (let rank = 1; rank <= 5; rank++) {
    const o = medals.find((o) => o.id === 'award/' + key + '-' + rank)
    assert.deepEqual(o.rect, medalRect(i, rank))
    assert.equal(o.name, title + ' · ' + R.rankName(title, rank))
  }
}
assert.equal(search(rows, 'bố già mafia', { type: 'award' })[0].id, 'award/record-4')
for (const key of [...R.vows, 'scissors', 'ring'])
  assert.equal(rows.find((o) => o.id === 'shelf/' + key).source, 'hapitown')
assert.equal(rows.filter((o) => o.id.startsWith('category/')).length, R.bags.length)
assert.equal(rows.filter((o) => o.id.startsWith('stat/')).length, R.stats.length)
for (const [i, key] of ['tet', 'moon', 'ween'].entries())
  assert.deepEqual(rows.find((o) => o.id === 'scene/' + key + '-stall').rect, [64 * i, 128, 64, 56])

const png = require('./tools/png')
const statusSheet = png.read('assets/retro/prank-fx.png')
const effects = rows.filter((o) => o.id.startsWith('effect/'))
assert.equal(effects.length, 8)
for (const [row, effect] of effects.entries()) {
  assert.deepEqual(effect.rect, [0, 48 + row * 20, 160, 20])
  assert.equal(effect.animation.loop, effect.id !== 'effect/pickup')
  const frames = new Set()
  for (let i = 0; i < effect.animation.frames; i++) {
    const frame = png.make(20, 20)
    png.draw(frame, statusSheet, i * 20, effect.rect[1], 20, 20, 0, 0)
    assert(
      frame.data.some((v) => v),
      effect.id,
    )
    frames.add(frame.data.toString('base64'))
  }
  assert.equal(frames.size, 8, effect.id)
}
