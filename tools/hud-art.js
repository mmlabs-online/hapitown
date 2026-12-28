// Cuts the game bar art out of the packs in assets/kho: node tools/hud-art.js [kho folder]
const fs = require('fs'), path = require('path'), png = require('./png.js')
const kho = process.argv[2] || path.join(__dirname, '../assets/kho')
const out = path.join(__dirname, '../assets/retro')
const sprout = path.join(kho, 'giao-dien/sprout-lands-ui/Sprout Lands - UI Pack - Basic pack')
const read = (...p) => png.read(path.join(...p))
// The pack outlines in dusty pink. The windows of the game are outlined in brown.
const brown = { aa7959: '7a5233', '90625d': '5f3f28', '6b4b5b': '4a2f1f', 645552: '4a2f1f' }
const tone = (c) => {
  const to = brown[Buffer.from(c.slice(0, 3)).toString('hex')]
  return to ? [...Buffer.from(to, 'hex'), c[3]] : c
}
const cut = (name, sheet, x, y, w, h) => {
  const im = png.make(w, h)
  png.draw(im, sheet, x, y, w, h, 0, 0, 1, tone)
  png.write(path.join(out, name + '.png'), im)
}
const buttons = read(sprout, 'Sprite sheets/buttons/Square Buttons 26x26.png')
const blocks = read(sprout, 'emojis-free/emoji style ui/Inventory_Blocks_Spritesheet.png')
const basic = read(sprout, 'Sprite sheets/Sprite sheet for Basic Pack.png')
const settings = read(sprout, 'Sprite sheets/UI Settings Buttons.png')
cut('hud-slot', buttons, 11, 59, 26, 28)
cut('hud-slot-on', buttons, 11, 107, 26, 28)
cut('hud-panel', blocks, 99, 98, 42, 44)
cut('hud-photo', basic, 201, 105, 30, 30)
// The same button in other colours: outline, edge, face, lip.
const dye = (name, from, colours) => {
  const base = png.read(path.join(out, from + '.png'))
  const parts = ['7a5233', 'f3e5c2', 'e8cfa6', 'c49a6c']
  const im = png.make(base.w, base.h)
  png.draw(im, base, 0, 0, base.w, base.h, 0, 0, 1, (c) => {
    const at = parts.indexOf(Buffer.from(c.slice(0, 3)).toString('hex'))
    return [...Buffer.from(colours[Math.max(0, at)], 'hex'), c[3]]
  })
  png.write(path.join(out, name + '.png'), im)
}
dye('hud-go', 'hud-slot', ['17392f', '5fa583', '2f7a63', '1f5546'])
dye('hud-no', 'hud-slot', ['571f18', 'eda088', 'cf5f48', '96382b'])
dye('hud-off', 'hud-slot', ['a9977a', 'f1e8d3', 'e3d7bd', 'c9b997'])
// A window: a wooden rim of 4 px around cream paper.
const rim = png.make(42, 44)
png.draw(rim, blocks, 99, 98, 42, 44, 0, 0, 1, tone)
for (let y = 3; y < 39; y++) for (let x = 3; x < 39; x++)
  rim.data.set(Buffer.from(x === 3 || x === 38 || y === 3 || y === 38 ? '5f3f28ff' : 'fff2d6ff', 'hex'), (y * 42 + x) * 4)
png.write(path.join(out, 'hud-window.png'), rim)
// One step of the progress bar: empty above, full below, 1 px between steps.
const bar = png.make(5, 24)
png.draw(bar, settings, 2, 194, 4, 12, 0, 0, 1, tone)
png.draw(bar, settings, 50, 194, 4, 12, 0, 12, 1, tone)
png.write(path.join(out, 'hud-bar.png'), bar)

// Icons in 18 px cells, 8 to a row, in the order of hudIcons in art.js.
const icons = read(kho, 'vat-pham/250-icons/250 - icons sprite sheet 1x.png')
const items = read(out, 'items.png')
const weather = read(sprout, 'emojis-free/emoji style ui/weather/Weather_Icons_smal_freel.png')
const raven = read(kho, 'vat-pham/raven-fantasy/Free - Raven Fantasy Icons/RPG Maker MV and MZ/IconSet.png')
// Raven keeps every pixel twice, so half of the sheet is the original.
const small = png.make(raven.w / 2, raven.h / 2)
for (let y = 0; y < small.h; y++) for (let x = 0; x < small.w; x++) small.data.set(raven.data.subarray((y * 2 * raven.w + x * 2) * 4, (y * 2 * raven.w + x * 2) * 4 + 4), (y * small.w + x) * 4)
const r = (row, col) => [small, 16 * col, 16 * row, 16, 16]
// Loud blue, red and yellow move to the warmer colours of the Raven icons.
const near = [[[34, 40, 65], [46, 27, 41]], [[222, 219, 28], [255, 184, 74]], [[221, 28, 38], [214, 69, 56]], [[27, 158, 224], [74, 141, 214]], [[235, 231, 224], [255, 242, 218]]]
const warm = (c) => {
  const hit = near.find(([from]) => from.every((v, i) => Math.abs(v - c[i]) < 24))
  return hit ? [...hit[1], c[3]] : c
}
const at = (row, col) => [icons, 24 + 24 * col, 24 + 24 * row, 16, 16, warm]
const list = [
  r(6, 13), at(13, 3), r(41, 4), at(1, 10), r(6, 1), r(59, 5), r(0, 7), at(6, 14),
  at(9, 6), r(41, 0), at(6, 10), r(41, 2), r(0, 5), at(3, 6), at(12, 6), [items, 16, 48, 16, 16],
  at(13, 13), at(5, 5), r(0, 12), [basic, 242, 67, 12, 11], r(2, 10), at(13, 1), r(41, 12), at(17, 9),
  [weather, 7, 7, 18, 17], [weather, 39, 7, 18, 17], [weather, 7, 39, 18, 17], [weather, 39, 39, 18, 17],
  [weather, 7, 71, 18, 17], [weather, 39, 71, 18, 17], r(15, 3), at(11, 7),
  [items, 16, 32, 16, 16], r(0, 14), at(15, 14), at(0, 5), r(0, 15), r(0, 0), at(1, 8),
]
const sheet = png.make(144, 180)
list.forEach(([from, x, y, w, h, paint], i) =>
  png.draw(sheet, from, x, y, w, h, (i % 8) * 18 + ((18 - w) >> 1), (i >> 3) * 18 + ((18 - h) >> 1), 1, paint))
// Drawn for the game by Codex: 32 icons, then the falling skies.
png.draw(sheet, read(kho, 'giao-dien/hapitown-ui/icons.png'), 0, 0, 144, 72, 0, 90)
png.draw(sheet, read(kho, 'giao-dien/hapitown-ui/weather.png'), 0, 0, 108, 18, 0, 162)
png.write(path.join(out, 'hud.png'), sheet)
