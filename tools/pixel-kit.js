const { PNG } = require('pngjs')
// Draw on a 16 px grid. All the shapes share a one-pixel contour and a highlight from the upper left.
const ink = 0x342039,
  gold = 0xffba35,
  light = 0xfff1a3,
  orange = 0xf5752d,
  green = 0x508846,
  lime = 0xaccf4f,
  red = 0xd73643,
  pink = 0xff8794,
  white = 0xfff7eb,
  blue = 0x8ecfe3,
  plum = 0x674777
let dots
function box(x, y, w, h, c) {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++) if (i >= 0 && i < 16 && j >= 0 && j < 16) dots[j * 16 + i] = c
}
function dot(x, y, c) {
  box(Math.round(x), Math.round(y), 1, 1, c)
}
function blob(x, y, w, h, c) {
  for (let i = -w; i <= w; i++)
    for (let j = -h; j <= h; j++) if ((i * i) / w / w + (j * j) / h / h <= 1.09) dot(x + i, y + j, c)
}
function arc(x, y, w, h, c) {
  for (let i = 0; i < 64; i++)
    dot(x + w * Math.cos((i * Math.PI) / 32), y + h * Math.sin((i * Math.PI) / 32), c)
}
function icon(paint) {
  dots = Array(256).fill(null)
  paint()
  const src = new PNG({ width: 16, height: 16 })
  for (let i = 0; i < 256; i++) {
    let c = dots[i]
    if (
      c == null &&
      [i - 16, i + 16, i % 16 ? i - 1 : -1, i % 16 < 15 ? i + 1 : -1].some((j) => dots[j] != null)
    )
      c = ink
    if (c != null) src.data.writeUInt32BE(c * 256 + 255, i * 4)
  }
  return src
}
module.exports = {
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
}
