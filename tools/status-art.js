// Preserve the four 40x48 prank cells. Below them each strip is one eight-frame action.
const png = require('./png')
const file = require('path').join(__dirname, '../assets/retro/prank-fx.png')
const old = png.read(file)
if (old.w !== 160 || old.h < 48) throw Error('Sai bảng hiệu ứng')
const sheet = png.make(160, 208)
old.data.copy(sheet.data, 0, 0, 160 * 48 * 4)
const ink = 0x30203d,
  milk = 0xfff8df,
  gold = 0xffc33f,
  orange = 0xf37434,
  pink = 0xff87a6,
  red = 0xd93655,
  green = 0x268456,
  lime = 0x9fe751,
  sky = 0x80e8ff,
  sea = 0x3f88ce,
  plum = 0x604478
function frame(row, t) {
  const dots = Array(400)
  function p(x, y, c) {
    if (x < 1 || x > 18 || y < 1 || y > 18 || !Number.isInteger(x + y))
      throw Error([row, t, x, y].join(','))
    dots[y * 20 + x] = c
  }
  function box(x, y, w, h, c) {
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) p(i, j, c)
  }
  function spark(x, y, r, c) {
    box(x - r, y, 2 * r + 1, 1, c)
    box(x, y - r, 1, 2 * r + 1, c)
    p(x, y, milk)
  }
  const bob = [0, -1, -2, -1, 0, 1, 1, 0][t]
  if (row === 0) {
    // A seedling unfolding from a mound of soil.
    const grow = [0, 1, 3, 5, 6, 6, 5, 3][t]
    box(4, 15, 12, 2, 0x994633)
    box(6, 14, 8, 2, orange)
    box(7, 14, 2, 1, gold)
    box(9, 12 - grow, 2, grow + 2, green)
    box(9, 12 - grow, 1, grow + 1, lime)
    for (const d of [-1, 1]) {
      const len = 3 + Math.floor(grow / 2)
      for (let i = 0; i < len; i++) {
        const x = (d < 0 ? 8 : 11) + d * i,
          y = 12 - grow - Math.floor(i / 2) + (d < 0 ? 1 : 0)
        box(x, y, 1, i === len - 1 ? 2 : 3, green)
        p(x, y, lime)
        if (i === 2) p(x, y, milk)
      }
    }
    if (t >= 3 && t <= 6) spark(15, 12 - t, t === 4 ? 2 : t === 5 ? 1 : 0, gold)
    if (t === 7) p(5, 13, lime)
  } else if (row === 1) {
    // Sand drains through the neck and the glass turns at the end.
    const glass = (x, y, c) => (t === 7 ? p(19 - y, x, c) : p(x, y, c))
    for (let x = 4; x <= 15; x++) for (const y of [2, 3, 16, 17]) glass(x, y, y % 2 ? orange : gold)
    for (let i = 0; i < 6; i++) {
      const l = 5 + Math.floor(i * 0.76)
      for (let x = l; x <= 19 - l; x++) {
        const rim = x === l || x === 19 - l
        glass(x, 4 + i, rim ? sky : i >= t && t < 6 ? gold : plum)
        glass(x, 15 - i, rim ? sky : i < t ? orange : plum)
      }
      glass(l, 4 + i, milk)
    }
    if (t < 6) for (let y = 9 + (t % 2); y <= 15 - t; y += 2) glass(9, y, t % 2 ? milk : gold)
  } else if (row === 2) {
    // Two eighth notes on a shared beam, with a smaller echo.
    const y = 5 + (t === 7 ? 1 : bob)
    box(6, y, 8, 3, sky)
    box(6, y, 7, 1, milk)
    for (const [x, h, c] of [
      [6, 9, pink],
      [12, 7, gold],
    ]) {
      box(x, y, 2, h, c)
      box(x - 3, y + h, 5, 3, c)
      box(x - 2, y + h - 1, 4, 1, c)
      box(x - 2, y + h, 2, 1, milk)
    }
    spark(t < 4 ? 3 : 16, 7 + ((t + 1) % 4), t % 4 === 1 ? 1 : 0, sky)
  } else if (row === 3) {
    const y = 4 + bob
    const radius = [4, 3, 2, 3, 4, 6, 7, 6][t]
    box(10 - radius, 17, 2 * radius, 1, plum)
    box(7, 16, 6, 1, milk)
    for (let i = 0; i < 11; i++) {
      const w = [3, 4, 5, 5, 5, 5, 4, 3, 2, 1, 1][i]
      box(10 - w, y + i, 2 * w, 1, i >= 6 ? red : 0xff564d)
    }
    box(8, y + 2, 4, 4, milk)
    box(7, y + 1, 2, 1, pink)
    box(9, y + 3, 2, 2, ink)
    p(6 + t, y + 1, milk)
  } else if (row === 4) {
    const y = 5 + (t === 7 ? 1 : bob)
    box(3, y, 14, 9, milk)
    box(2, y + 1, 16, 7, milk)
    box(4, y + 9, 4, 1, gold)
    box(4, y + 10, 2, 1, gold)
    for (let i = 0; i < 3; i++) {
      const up = [0, 2, 1, 0, 0, 0, 0, 0][(t + 8 - 2 * i) % 8]
      box(5 + i * 4, y + 4 - up, 2, 2, up ? red : plum)
    }
  } else if (row === 5) {
    for (let i = 0; i < 2; i++) {
      const phase = (t + 4 * i) % 8,
        x = 3 + Math.floor(phase * 1.5),
        y = 12 - Math.floor(phase * 1.5)
      const n = phase < 3 ? 5 : 4
      for (let j = 0; j < n; j++) {
        p(x + j, y, milk)
        p(x + j, y + n - 1, sky)
        p(x + n - j - 1, y + j, phase > 5 ? sky : milk)
      }
    }
    spark(4, 5, Math.abs(bob) % 2, gold)
    if (t > 3) p(4, 7, sky)
  } else if (row === 6) {
    // A drained heart with a pulse and a falling sweat drop.
    const lift = t === 1 || t === 5 ? 1 : 0
    for (let j = 0; j < 10; j++) {
      const w = [4, 5, 6, 6, 6, 5, 4, 3, 2, 1][j]
      box(8 - w, 6 + j - lift, w * 2, 1, j >= 7 - lift ? red : plum)
    }
    box(7, 6 - lift, 2, 2, ink)
    box(4, 8 - lift, 2, 1, pink)
    box(4, 11 - lift, 8, 1, milk)
    box(7, 9 - lift, 1, 3, milk)
    p(8, 12 - lift, milk)
    const y = 2 + t
    box(16, y, 1, 3, sky)
    box(15, y + 2, 3, 2, sea)
    p(16, y + 2, milk)
  } else {
    // One-shot burst after a confirmed pickup.
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = Math.min(8, 1 + t + (i % 2))
      const x = Math.round(9.5 + Math.cos(a) * r),
        y = Math.round(9.5 + Math.sin(a) * r)
      if (t < 6 || (i % 2 && t === 6) || i === 5 || i === 7)
        spark(x, y, t > 0 && t < 5 ? 1 : 0, i % 2 ? sky : gold)
    }
    if (t < 6) spark(10, 10, [1, 2, 4, 3, 2, 1][t], gold)
  }
  for (let i = 0; i < 400; i++) {
    const c = dots[i] ?? ([i - 1, i + 1, i - 20, i + 20].some((j) => dots[j] != null) ? ink : null)
    if (c != null)
      sheet.data.writeUInt32BE(
        c * 256 + 255,
        4 * ((48 + row * 20 + Math.floor(i / 20)) * 160 + t * 20 + (i % 20)),
      )
  }
}
for (let row = 0; row < 8; row++) for (let t = 0; t < 8; t++) frame(row, t)
png.write(file, sheet)
