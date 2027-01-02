// A red and white lighthouse, for the map and for the beach. k is its size: 1 is 40 x 112.
const png = require('./png')
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
module.exports = function lighthouse(k = 1, lit) {
  const W = Math.round(44 * k), H = Math.round(114 * k), im = png.make(W, H), cx = (W - 1) / 2, line = hex('#3f2436')
  const set = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) im.data.set([...c, a], (y * W + x) * 4) }
  // Rows of a round wall: half its width at the top and at the bottom, light from the left.
  const drum = (top, low, a, b, paint, bulge = 0) => {
    for (let y = Math.round(top * k); y <= Math.round(low * k); y++) {
      const f = (y / k - top) / (low - top || 1), half = (a + (b - a) * f) * k
      for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
        const u = (x - cx) / half, drop = Math.round(bulge * k * Math.sqrt(Math.max(0, 1 - u * u)))
        const light = u < -.72 ? .93 : u < -.2 ? 1.06 : u < .3 ? 1 : u < .68 ? .84 : .7
        set(x, y + drop, Math.abs(x - cx) > half - 1 ? line : hex(paint(f, u)).map((v) => Math.min(255, Math.round(v * light))))
      }
    }
  }
  drum(100, 106, 17, 18, () => '#a9a3ad', 5)
  drum(97, 99, 16, 16, () => '#cfc9cc', 5)
  drum(36, 98, 8.5, 14, (f) => Math.floor(f * 5) % 2 ? '#fff7ea' : '#e2412f', 4)
  drum(31, 35, 13, 13, (f) => f < .4 ? '#6b7489' : '#4d5468', 3)
  drum(18, 32, 7.5, 7.5, (f, u) => Math.abs(u) > .75 || Math.abs(Math.abs(u) - .3) < .09 ? '#4d5468' : lit === false ? '#9fd4e0' : '#ffe98a', 2)
  drum(8, 17, 2, 10.5, () => '#c9342a', 2)
  for (let x = -13; x <= 13; x++) { const u = x / 13, y = 25 + 3 * Math.sqrt(1 - u * u); if (Math.abs(u) > .55 || Math.abs(x) % 4 === 0) { set(cx + x * k, y * k, line); if (Math.abs(x) % 4 === 0) for (let j = 0; j < 7 * k; j++) set(cx + x * k, y * k + j, Math.abs(u) > .6 ? line : hex('#5d6478')) } }
  for (let y = 1; y < 9 * k; y++) { set(cx, y, line); set(cx + 1, y, line) }
  for (const [y, u] of [[50, -.1], [68, .1], [84, -.05]]) for (let j = 0; j < 7 * k; j++) for (let i = -2 * k; i <= 2 * k; i++) set(cx + u * 12 * k + i, y * k + j, Math.abs(i) > 2 * k - 1 || j < 1 || j > 7 * k - 2 ? line : hex('#7ec6d8'))
  for (let j = 0; j < 13 * k; j++) for (let i = -4 * k; i <= 4 * k; i++) if (j > 2 * k || Math.abs(i) < 3 * k) set(cx + i, 92 * k + j, Math.abs(i) > 4 * k - 1 || j < 1 ? line : hex(i < 0 ? '#9a5a34' : '#7d4528'))
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { // pinholes between two curved rows
    const i = (y * W + x) * 4, side = (d) => im.data[i + d + 3]
    if (!im.data[i + 3] && side(-W * 4) && side(W * 4) && side(-4) && side(4)) im.data.copy(im.data, i, i - 4, i)
  }
  return { im, foot: [Math.round(cx), Math.round(107 * k)], lamp: [0, Math.round(-82 * k)] }
}
