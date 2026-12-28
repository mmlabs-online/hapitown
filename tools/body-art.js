// Builds bodies.png, swimwear.png, eyes.png, marks.png, legwear.png and hair.png from the layers of the Pipoya Character Sprite 32 Generator.
// node tools/body-art.js <folder "pipoya32x32_characters" of the generator>
// The swimwear is part of every body, so a body without clothes does not exist in the game.
const fs = require('fs'), path = require('path'), png = require('./png'), R = require('../rules')
const source = process.argv[2]
if (!source) throw Error('Thiếu thư mục lớp hình của Pipoya Generator')
const out = (name) => path.join(__dirname, '../assets/retro', name)
const layer = (folder, name) => {
  const dir = path.join(source, folder), found = fs.existsSync(dir) && fs.readdirSync(dir).find((f) => f.normalize() === (name + '.png').normalize())
  return found && png.read(path.join(dir, found))
}
const need = (folder, name) => layer(folder, name) || (() => { throw Error('Thiếu ' + folder + '/' + name) })()
const W = 96, H = 128
const light = (c) => (c[0] * 3 + c[1] * 6 + c[2]) / 10
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
// Repaints by brightness along a ramp of [brightness, colour].
const along = (ramp) => (c) => {
  const v = light(c)
  let i = ramp.findIndex(([at]) => v <= at)
  if (i < 0) return [...ramp.at(-1)[1], c[3]]
  if (!i) return [...ramp[0][1], c[3]]
  const [a, from] = ramp[i - 1], [b, to] = ramp[i]
  return [...mix(from, to, (v - a) / (b - a)), c[3]]
}
const stamp = (sheet, art, col, row, paint) => art && png.draw(sheet, art, 0, 0, W, H, col * W, row * H, 1, paint)

const skins = [need('00Skin', 'Male001-01'), need('00Skin', 'Female001-01')], eyes = [need('02Eye', '男_目002'), need('02Eye', '女_目002')]
const swims = [need('01Costume', '男_服012_下着-01'), need('01Costume', '女_服016_水着ビキニ-02')]
const school = [need('01Costume', '男_服014_学生-01')]
// Rows: man, woman.
const bodies = png.make(W * R.body.tones.length, H * 2), wear = png.make(W * R.body.swims.length, H * 2)
const tone = (hex) => {
  const c = rgb(hex)
  return along([[60, mix(c, [44, 20, 24], 0.74)], [120, mix(c, [70, 26, 30], 0.5)], [170, mix(c, [120, 50, 40], 0.26)], [205, c], [235, mix(c, [255, 244, 222], 0.38)]])
}
// The bikini top is drawn a little fuller than in the source: every see-through pixel becomes solid cloth.
const cloth = (hex) => {
  const c = rgb(hex), paint = along([[90, mix(c, [30, 16, 40], 0.55)], [170, mix(c, [40, 20, 50], 0.25)], [215, c], [250, mix(c, [255, 255, 255], 0.35)]])
  return (v) => [...paint(v).slice(0, 3), 255]
}
R.body.tones.forEach(([, hex], col) => {
  for (let row = 0; row < 2; row++) {
    stamp(bodies, skins[row], col, row, tone(hex))
    stamp(bodies, eyes[row], col, row)
    stamp(bodies, swims[row], col, row, cloth('#e8e4ee'))
  }
})
R.body.swims.forEach(([, hex], col) => swims.forEach((art, row) => stamp(wear, art, col, row, cloth(hex))))
// Eyes in every colour: the iris in full, a darker pupil and a lighter glint beside it. The lashes and the white stay.
const looks = png.make(W * R.body.eyes.length, H * 2)
R.body.eyes.forEach(([, hex], col) => {
  const c = rgb(hex), swap = { '964f00': c, '2e1e22': mix(c, [30, 18, 26], 0.72), '928a8c': mix(c, [255, 255, 255], 0.35) }
  eyes.forEach((art, row) => stamp(looks, art, col, row, (v) => [...(swap[Buffer.from(v.slice(0, 3)).toString('hex')] || v.slice(0, 3)), v[3]]))
})
png.write(out('eyes.png'), looks)
// Beards in greys, dyed like hair, then what the make-up artist paints: cheeks, foreheads, scars.
// A mark is written for the face from the front and from the side, [x, y, colour]. The eyes tell how the head moves.
const marks = png.make(W * [R.body.beards, R.body.cheeks, R.body.brows, R.body.scars].reduce((n, list) => n + list.length - 1, 0), H)
const headAt = (dir, step) => {
  let left = 99, right = -1, top = 99
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++)
    if (eyes[0].data[((dir * 32 + y) * W + step * 32 + x) * 4 + 3]) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y) }
  return { left, right, top }
}
let column = 0
const paint = (col, front, side, only) => {
  for (let dir = 0; dir < 3; dir++) for (let step = 0; step < 3; step++) {
    if (only && dir && dir !== only) continue
    const here = headAt(dir, step), rest = headAt(dir ? 1 : 0, 1)
    for (const [x, y, hex] of dir ? side : front) {
      const X = dir === 2 ? here.right - (x - rest.left) : x + here.left - rest.left, Y = y + here.top - rest.top
      marks.data.set([...rgb(hex), 255], ((dir * 32 + Y) * marks.w + col * W + step * 32 + X) * 4)
    }
  }
}
const both = (list) => list.flatMap(([x, y, c]) => [[x, y, c], [32 - x, y, c]])
const greys = (c) => { const v = Math.round(Math.min(255, light(c) * 1.5)); return [v, v, v, c[3]] }
for (const n of [1, 2, 3, 4]) stamp(marks, need('09Beard', 'ヒゲ00' + n + '-01'), column++, 0, greys)
// A goatee.
paint(column++, [[15, 18, '#a5a5a5'], [16, 18, '#f0f0f0'], [17, 18, '#a5a5a5'], [15, 19, '#d0d0d0'], [16, 19, '#f0f0f0'], [17, 19, '#d0d0d0'], [16, 20, '#a5a5a5']],
  [[10, 18, '#f0f0f0'], [11, 18, '#a5a5a5'], [10, 19, '#f0f0f0'], [11, 19, '#d0d0d0'], [10, 20, '#a5a5a5']])
stamp(marks, need('08Makeup', 'メイク003_頬紅'), column++, 0)
paint(column++, both([[10, 17, '#96492a'], [12, 17, '#96492a'], [11, 18, '#96492a']]), [[14, 17, '#96492a'], [16, 17, '#96492a'], [15, 18, '#96492a']])
paint(column++, both([[10, 17, '#4a3434'], [11, 17, '#4a3434'], [12, 17, '#4a3434'], [10, 19, '#4a3434'], [11, 19, '#4a3434'], [12, 18, '#4a3434']]), [[13, 17, '#4a3434'], [14, 17, '#4a3434'], [15, 17, '#4a3434'], [13, 18, '#4a3434'], [14, 19, '#4a3434'], [15, 19, '#4a3434']])
paint(column++, both([10, 11, 12].flatMap((x) => [[x, 17, '#d8322f'], [x, 18, '#2f6fd0']])), [14, 15, 16].flatMap((x) => [[x, 17, '#d8322f'], [x, 18, '#2f6fd0']]))
paint(column++, [[20, 17, '#8fd4ff'], [20, 18, '#4aa8f0'], [21, 18, '#4aa8f0'], [20, 19, '#2f7fd0']], [[13, 17, '#8fd4ff'], [13, 18, '#4aa8f0'], [14, 18, '#4aa8f0'], [13, 19, '#2f7fd0']], 1)
paint(column++, [[16, 11, '#e0302c'], [15, 12, '#e0302c'], [16, 12, '#ff6a5a'], [17, 12, '#b01f24'], [16, 13, '#b01f24']], [[10, 11, '#e0302c'], [10, 12, '#ff6a5a'], [10, 13, '#b01f24']])
paint(column++, [[18, 8, '#ffe680'], [17, 9, '#ffe680'], [16, 10, '#ffcf3a'], [17, 10, '#ffcf3a'], [18, 10, '#ffcf3a'], [17, 11, '#f0a020'], [16, 12, '#f0a020']], [[12, 8, '#ffe680'], [11, 9, '#ffe680'], [10, 10, '#ffcf3a'], [11, 10, '#ffcf3a'], [12, 10, '#ffcf3a'], [11, 11, '#f0a020'], [10, 12, '#f0a020']])
paint(column++, [[16, 9, '#f4fbff'], [15, 10, '#f4fbff'], [15, 11, '#bfe0ff'], [16, 12, '#bfe0ff'], [17, 12, '#9cc8f4'], [17, 9, '#f4fbff']], [[11, 9, '#f4fbff'], [10, 10, '#f4fbff'], [10, 11, '#bfe0ff'], [11, 12, '#9cc8f4']])
paint(column++, [[16, 9, '#ffb0e0'], [15, 10, '#ff7ac4'], [16, 10, '#fff0fa'], [17, 10, '#ff7ac4'], [16, 11, '#ff7ac4'], [14, 10, '#ff7ac4'], [18, 10, '#ff7ac4'], [15, 12, '#e055a8'], [17, 12, '#e055a8']], [[11, 9, '#ffb0e0'], [10, 10, '#ff7ac4'], [11, 10, '#fff0fa'], [12, 10, '#ff7ac4'], [11, 11, '#ff7ac4']])
stamp(marks, need('08Makeup', 'メイク002_傷'), column++, 0, (c) => [160, 52, 44, Math.min(255, c[3] * 4)])
paint(column++, [10, 11, 12, 16, 17, 18].map((y) => [20, y, '#a0342c']), [10, 11, 12, 16, 17, 18].map((y) => [13, y, '#a0342c']), 1)
paint(column++, [[10, 16, '#a0342c'], [12, 16, '#a0342c'], [11, 17, '#a0342c'], [10, 18, '#a0342c'], [12, 18, '#a0342c']], [[14, 16, '#a0342c'], [16, 16, '#a0342c'], [15, 17, '#a0342c'], [14, 18, '#a0342c'], [16, 18, '#a0342c']], 2)
paint(column++, [14, 15, 16, 17, 18].flatMap((x) => [[x, 16, x === 16 ? '#fff6e2' : '#f0c088'], [x, 17, x === 16 ? '#f0dcb8' : '#c98a54']]), [9, 10, 11].flatMap((x) => [[x, 16, x === 9 ? '#fff6e2' : '#f0c088'], [x, 17, x === 9 ? '#f0dcb8' : '#c98a54']]))
if (column * W !== marks.w) throw Error('Số hình hoá trang không khớp rules.js')
png.write(out('marks.png'), marks)
png.write(out('bodies.png'), bodies)
png.write(out('swimwear.png'), wear)

// Jeans and canvas shoes, cut out of the school trousers: the dark cloth, and its last rows with a white sole.
const legs = png.make(W * 2, H), denim = cloth('#4f7fc0'), canvas = cloth('#e0524a')
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const at = (yy) => (yy < H ? [...school[0].data.subarray((yy * W + x) * 4, (yy * W + x) * 4 + 4)] : [0, 0, 0, 0])
    const c = at(y), row = y % 32
    if (!c[3] || light(c) > 144 || row < 23) continue
    const spread = [Math.min(255, light(c) * 1.75), Math.min(255, light(c) * 1.75), Math.min(255, light(c) * 1.75), 255]
    legs.data.set(denim(spread), (y * W * 2 + x) * 4)
    if (row > 28) legs.data.set(row === 31 || !at(y + 1)[3] ? [...rgb('#fff4e0'), 255] : canvas(spread), (y * W * 2 + W + x) * 4)
  }
png.write(out('legwear.png'), legs)

// Hair in greys, dyed in the browser by multiplying. Four cells a style: front, behind, and both again flattened for a hat.
const names = [...Array.from({ length: 19 }, (_, i) => '女_髪' + String(i + 1).padStart(3, '0')), ...Array.from({ length: 14 }, (_, i) => '男_髪' + String(i + 1).padStart(3, '0'))]
const hair = png.make(W * 16, H * Math.ceil(names.length / 4))
const grey = (c) => {
  const v = Math.round(Math.min(255, light(c) * 1.65))
  return [v, v, v, c[3]]
}
names.forEach((name, i) => ['03Hair', '03Hair$', '03HairHat', '03HairHat$'].forEach((folder, part) => stamp(hair, layer(folder, name + '-01'), (i % 4) * 4 + part, Math.floor(i / 4), grey)))
png.write(out('hair.png'), hair)
console.log('bodies', bodies.w, bodies.h, 'swimwear', wear.w, wear.h, 'hair', hair.w, hair.h)
