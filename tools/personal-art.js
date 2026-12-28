// Original 16 px icons for the registry, inventory and stat sheet.
const { PNG } = require('pngjs')
const {
  ink,
  gold,
  light,
  orange,
  green,
  lime,
  red,
  pink,
  white,
  blue,
  plum,
  box,
  dot,
  blob,
  arc,
  icon,
} = require('./pixel-kit')
const jade = 0x1d6952,
  sky = 0x3982ba,
  wood = 0xb65c38,
  wine = 0x922343
function sparkle(x, y) {
  box(x - 1, y, 3, 1, light)
  box(x, y - 1, 1, 3, light)
  dot(x, y, white)
}
function heart(x, y, color) {
  box(x - 2, y, 5, 2, color)
  box(x - 1, y + 2, 3, 1, color)
  dot(x, y + 3, color)
  dot(x - 1, y - 1, color)
  dot(x + 1, y - 1, color)
}
const wedding = {
  thread() {
    box(4, 2, 7, 12, wood)
    box(3, 2, 9, 2, gold)
    box(3, 12, 9, 2, gold)
    box(3, 5, 9, 6, wine)
    box(4, 4, 7, 7, red)
    for (const y of [5, 7, 9]) {
      box(4, y, 3, 1, pink)
      box(7, y - 1, 3, 1, wine)
    }
    box(11, 9, 3, 1, red)
    box(13, 10, 1, 4, red)
    dot(12, 14, pink)
  },
  scissors() {
    for (let i = 0; i < 7; i++) {
      box(4 + Math.floor(i / 2), 2 + i, 2, 1, blue)
      dot(4 + Math.floor(i / 2), 2 + i, white)
      box(10 - Math.floor(i / 2), 2 + i, 2, 1, white)
    }
    box(5, 9, 6, 1, wine)
    box(7, 7, 2, 2, gold)
    for (const x of [4, 11]) {
      arc(x, 11, 2, 2, red)
      dot(x - 1, 9, pink)
    }
  },
  ring() {
    arc(7, 9, 5, 4, orange)
    arc(7, 8, 5, 4, gold)
    arc(7, 9, 4, 3, gold)
    box(5, 3, 5, 2, sky)
    box(6, 2, 3, 4, blue)
    box(6, 2, 2, 2, white)
    dot(3, 6, light)
    sparkle(12, 3)
  },
  betel() {
    blob(6, 8, 5, 5, jade)
    blob(5, 7, 4, 4, green)
    box(3, 2, 3, 2, green)
    box(7, 2, 3, 2, green)
    for (let i = 0; i < 10; i++) dot(4 + i * 0.5, 4 + i, lime)
    blob(11, 8, 3, 4, jade)
    blob(11, 8, 2, 3, lime)
    box(10, 6, 1, 2, light)
    blob(10, 12, 3, 2, green)
    blob(10, 12, 2, 1, light)
    dot(10, 12, wood)
  },
  pastry() {
    for (const [x, y, c, d] of [
      [1, 6, jade, lime],
      [8, 3, wine, gold],
    ]) {
      box(x, y, 6, 7, c)
      box(x, y, 6, 5, d)
      box(x + 2, y, 1, 7, red)
      box(x, y + 2, 6, 1, red)
      box(x + 1, y + 1, 1, 1, white)
      dot(x + 3, y + 2, light)
    }
  },
  tea() {
    box(3, 2, 10, 12, jade)
    box(4, 4, 7, 9, green)
    box(3, 2, 10, 2, gold)
    box(4, 2, 6, 1, light)
    box(4, 12, 8, 1, gold)
    box(5, 8, 6, 2, pink)
    box(7, 6, 2, 4, white)
    box(6, 9, 4, 1, pink)
    box(6, 10, 4, 1, lime)
  },
  candles() {
    for (const x of [4, 11]) {
      box(x - 1, 6, 3, 7, wine)
      box(x - 1, 6, 2, 6, red)
      box(x - 1, 8, 3, 1, gold)
      dot(x - 1, 7, pink)
      box(x - 2, 13, 5, 1, gold)
      box(x, 2, 1, 3, orange)
      box(x - 1, 3, 3, 2, gold)
      dot(x, 4, white)
    }
  },
}
const categories = [
  () => {
    box(6, 2, 4, 3, wood)
    box(2, 5, 12, 8, wood)
    box(2, 5, 12, 4, orange)
    box(3, 5, 8, 1, gold)
    box(2, 8, 12, 1, ink)
    box(7, 8, 2, 3, light)
  },
  () => {
    arc(8, 4, 2, 2, gold)
    box(6, 4, 2, 1, ink)
    box(8, 6, 1, 2, gold)
    for (let i = 0; i < 7; i++) {
      dot(8 - i, 7 + i * 0.55, white)
      dot(8 + i, 7 + i * 0.55, blue)
    }
    box(2, 12, 13, 1, blue)
  },
  () => {
    box(5, 2, 6, 10, red)
    box(7, 2, 2, 6, white)
    blob(8, 10, 4, 4, orange)
    blob(8, 9, 4, 4, gold)
    sparkle(7, 8)
  },
  () => {
    for (const [x, y] of [
      [2, 6],
      [6, 3],
      [10, 3],
      [14, 6],
    ])
      blob(x, y, 1, 2, gold)
    blob(8, 10, 4, 3, orange)
    blob(7, 10, 3, 2, gold)
    dot(6, 9, light)
  },
  () => {
    box(4, 4, 8, 8, ink)
    box(2, 8, 12, 5, ink)
    box(3, 7, 10, 5, red)
    box(5, 4, 6, 3, blue)
    box(5, 4, 3, 1, white)
    box(3, 9, 2, 2, light)
    box(11, 9, 2, 2, light)
    box(6, 11, 4, 1, ink)
  },
  () => {
    box(2, 4, 12, 9, wood)
    box(2, 4, 12, 2, gold)
    box(3, 7, 10, 5, orange)
    for (let i = 0; i < 6; i++) box(5 + i, 12 - i, 2, 1, wood)
    box(6, 5, 5, 3, blue)
    box(6, 5, 5, 1, white)
    box(10, 7, 2, 2, blue)
  },
  () => {
    box(3, 2, 10, 12, wine)
    box(4, 1, 9, 12, red)
    box(5, 2, 1, 10, pink)
    blob(9, 6, 2, 2, gold)
    dot(9, 6, red)
    box(7, 10, 5, 1, light)
  },
]
const stats = [
  () => {
    for (const [x, y] of [
      [5, 5],
      [10, 5],
      [5, 10],
      [10, 10],
    ]) {
      blob(x, y, 2, 2, green)
      box(x - 1, y - 2, 3, 2, lime)
    }
    box(8, 8, 1, 6, green)
    sparkle(12, 2)
  },
  () => {
    box(1, 7, 14, 2, blue)
    for (const x of [3, 11]) {
      box(x, 3, 2, 10, red)
      box(x, 3, 2, 2, pink)
      box(x === 3 ? 1 : 13, 5, 2, 6, wine)
    }
  },
  () => {
    box(1, 4, 14, 9, sky)
    box(2, 3, 5, 8, white)
    box(8, 3, 6, 8, light)
    box(7, 4, 1, 9, wood)
    for (const y of [5, 8]) {
      box(3, y, 3, 1, blue)
      box(9, y, 4, 1, orange)
    }
  },
  () => {
    for (let i = 0; i < 6; i++) {
      box(7 - i, 2 + i, 5, 1, gold)
      box(7 - i, 8 + i, 5, 1, orange)
    }
    box(3, 7, 10, 1, light)
    box(8, 2, 3, 1, white)
  },
  () => {
    arc(7, 8, 6, 6, red)
    arc(7, 8, 4, 4, white)
    blob(7, 8, 2, 2, red)
    for (let i = 0; i < 7; i++) dot(7 + i, 8 - i, blue)
    box(11, 2, 3, 2, lime)
    dot(7, 8, light)
  },
]
module.exports = (sheet, keys) => {
  function place(x, y, draw) {
    PNG.bitblt(icon(draw), sheet, 0, 0, 16, 16, x, y)
  }
  for (const [key, draw] of Object.entries(wedding)) {
    const n = keys.indexOf(key)
    if (n < 0) throw Error(key)
    place((n % 10) * 16, Math.floor(n / 10) * 16, draw)
  }
  for (const [i, draw] of categories.entries()) place(i * 16, 64, draw)
  for (const [i, draw] of stats.entries()) place(i * 16, 80, draw)
}
// Run alone it redraws these icons in shelf.png and leaves the rest as it is.
if (require.main === module) {
  const fs = require('fs'), file = require('path').join(__dirname, '../assets/retro/shelf.png')
  const sheet = PNG.sync.read(fs.readFileSync(file))
  module.exports(sheet, require('./asset-data').metadata().filter((o) => o.id.startsWith('shelf/')).map((o) => o.key))
  fs.writeFileSync(file, PNG.sync.write(sheet, { filterType: 0, deflateStrategy: 0, deflateLevel: 9 }))
}
