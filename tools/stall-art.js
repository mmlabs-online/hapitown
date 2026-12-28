// Three original market stalls at native pixel scale. Countertop goods are drawn by event-ui.
const { ink, gold, light, orange, green, lime, red, pink, white, blue, plum } = require('./pixel-kit')
module.exports = function stalls(sheet) {
  const wood = 0x9d4930,
    bamboo = 0xe5914b,
    wine = 0x92203c,
    oak = 0x5e2c2a,
    tear = 0x358a8c
  for (let theme = 0; theme < 3; theme++) {
    const [shade, roof, lit, accent] = [
      [wine, red, 0xff6551, gold],
      [0x1a3754, tear, 0x5dbfb4, light],
      [0x392554, plum, 0x9e63ac, orange],
    ][theme]
    const put = (x, y, c) => {
      if (x < 0 || x >= 64 || y < 0 || y >= 56) throw Error('stall boundary')
      sheet.data.writeUInt32BE(c * 256 + 255, 4 * ((128 + y) * sheet.width + 64 * theme + x))
    }
    const rect = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c)
    }
    const disc = (x, y, r, c) => {
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r / 2) put(x + i, y + j, c)
    }
    const star = (x, y, c) => {
      rect(x - 1, y, 3, 1, c)
      rect(x, y - 1, 1, 3, c)
      put(x, y, white)
    }
    function lantern(x, y) {
      rect(x, y - 4, 1, 4, ink)
      rect(x - 2, y - 1, 5, 12, ink)
      rect(x - 3, y + 1, 7, 8, ink)
      rect(x - 2, y, 5, 9, red)
      rect(x - 1, y + 1, 3, 7, orange)
      rect(x - 1, y + 1, 1, 5, light)
      rect(x - 1, y + 9, 3, 1, gold)
      rect(x, y + 10, 1, 3, red)
      put(x, y + 13, light)
    }
    // Timber posts, woven screen, drawers and shadow under the counter.
    rect(9, 14, 46, 39, ink)
    rect(11, 19, 42, 18, shade)
    for (let i = 0; i < 10; i++) rect(12 + i * 4, 20, 1, 15, oak)
    for (const x of [8, 51]) {
      rect(x, 16, 5, 39, ink)
      rect(x + 1, 17, 3, 36, wood)
      rect(x + 1, 18, 1, 33, bamboo)
      rect(x, 48, 5, 2, accent)
    }
    rect(7, 36, 50, 17, ink)
    rect(8, 37, 48, 15, wood)
    for (let i = 0; i < 8; i++) {
      const x = 9 + 6 * i
      rect(x, 39, 5, 12, i % 2 ? bamboo : 0xc46c39)
      rect(x + 1, 41, 1, 8, wood)
      put(x + 3, 41, gold)
      put(x + 3, 49, oak)
    }
    rect(6, 34, 52, 5, ink)
    rect(7, 35, 50, 2, bamboo)
    rect(7, 35, 50, 1, light)
    rect(10, 40, 44, 10, shade)
    rect(11, 41, 42, 7, roof)
    for (const x of [13, 17, 46, 50]) star(x, 44, accent)
    // Curved eaves and rows of clay tiles.
    for (let x = 3; x < 61; x++) {
      const d = Math.abs(x - 31.5)
      const top = theme === 2 ? 4 + Math.floor(d / 2.5) : 7 + Math.floor(d / 6)
      const bottom = 19 - Math.max(0, Math.floor((d - 20) / 2))
      rect(x, top, 1, bottom - top + 2, ink)
      rect(x, top + 1, 1, bottom - top - 1, x % 4 === 0 ? shade : roof)
      if (x % 4 === 1) rect(x, top + 1, 1, bottom - top - 2, lit)
      put(x, top + 1, accent)
      put(x, bottom - 1, shade)
      put(x, bottom, accent)
    }
    for (const x of [3, 60]) {
      rect(x - 1, 11, 3, 6, ink)
      rect(x, 12, 1, 4, accent)
    }
    if (theme === 0) {
      for (const x of [9, 49]) {
        rect(x, 21, 6, 14, wine)
        rect(x + 1, 21, 4, 13, red)
        for (let i = 0; i < 3; i++) {
          const y = 22 + i * 4
          rect(x + 1, y, 3, 1, light)
          rect(x + 2, y + 1, 1, 2, gold)
          put(x + 3, y + 2, light)
        }
      }
      for (const x of [5, 58]) lantern(x, 19)
      rect(21, 6, 22, 10, ink)
      rect(22, 7, 20, 8, gold)
      rect(23, 8, 18, 6, wine)
      for (const x of [26, 32, 38]) {
        disc(x, 11, 2, red)
        star(x, 11, gold)
      }
      for (const x of [17, 21, 41, 46]) {
        disc(x, 7 - (x % 3), 2, gold)
        put(x, 7 - (x % 3), orange)
      }
      // Inkstone, calligraphy scroll and bamboo brush.
      rect(23, 41, 16, 7, light)
      rect(23, 40, 2, 9, ink)
      rect(38, 40, 2, 9, ink)
      for (let i = 0; i < 7; i++) rect(28 + i, 47 - i, 2, 1, i < 3 ? ink : wood)
      rect(33, 45, 3, 1, red)
      put(35, 46, red)
    } else if (theme === 1) {
      for (const x of [6, 57]) lantern(x, 19)
      for (const x of [16, 47]) {
        rect(x, 20, 1, 4, gold)
        star(x, 24, light)
      }
      disc(32, 9, 8, ink)
      disc(32, 9, 7, gold)
      disc(31, 8, 6, light)
      // White rabbit in front of the moon.
      rect(29, 5, 2, 6, wood)
      rect(32, 4, 2, 6, wood)
      disc(31, 10, 3, wood)
      disc(34, 13, 2, wood)
      put(29, 10, white)
      for (const x of [14, 20, 43, 49]) star(x, 12 - (x % 4), light)
      for (let y = 0; y < 11; y++) {
        const bits = [
          '.....#.....',
          '....###....',
          '....###....',
          '###########',
          '.#########.',
          '..#######..',
          '...#####...',
          '..#######..',
          '..###.###..',
          '..##...##..',
          '..#.....#..',
        ][y]
        for (let i = 0; i < 11; i++) if (bits[i] === '#') put(27 + i, 39 + y, gold)
      }
      disc(32, 44, 2, red)
      put(32, 44, light)
    } else {
      function pumpkin(x, y) {
        rect(x - 1, y - 6, 2, 3, green)
        disc(x, y, 5, ink)
        disc(x, y, 4, orange)
        rect(x - 1, y - 3, 2, 7, gold)
        rect(x - 3, y - 1, 2, 2, ink)
        rect(x + 2, y - 1, 2, 2, ink)
        rect(x - 2, y + 2, 5, 1, ink)
        put(x, y + 2, orange)
      }
      pumpkin(32, 11)
      pumpkin(7, 48)
      pumpkin(56, 48)
      for (const x of [7, 56]) {
        rect(x, 17, 1, 9, ink)
        disc(x, 26, 3, ink)
        put(x - 1, 26, light)
        put(x + 1, 26, light)
        for (const side of [-1, 1])
          for (let i = 0; i < 3; i++) {
            put(x + side * 4, 24 + i * 2, ink)
            put(x + side * 5, 23 + i * 3, ink)
          }
      }
      rect(25, 40, 14, 3, ink)
      rect(26, 42, 12, 5, ink)
      rect(28, 47, 8, 2, ink)
      rect(26, 40, 12, 1, lime)
      disc(29, 39, 1, lime)
      disc(34, 37, 1, green)
      star(31, 44, lime)
      for (const x of [14, 20, 44, 50]) star(x, 14 - (x % 3), light)
    }
  }
}
