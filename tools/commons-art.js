// Paints the festival square and the shared garden a resident walks into (room-28.png, room-29.png, 800 x 450),
// the middle pieces of the square (festival.png), and what residents bring and grow (commons.png).
//   PX_FACTORY=../px-factory node tools/commons-art.js
const path = require('path'), png = require('./png.js'), room = require('./room-kit')
const wide = require('./tile-render')(room.engine), models = require('./town-models'), { sin, cos, floor, round, hypot, abs, PI, min, max } = Math
const out = (name) => path.join(__dirname, '../assets/retro/' + name)
function trimmed(name, scale) {
  return cropped(wide(models[name].art, {}, scale).im)
}
// Seen from the front, as large as fits in n pixels or at a scale of its own.
const front = (name, { n = 64, scale }) => room.engine.render({ art: { ...models[name].art, ground: false }, params: {}, ...(scale ? { worldScale: scale } : {}), view: 'side', size: [n, n], directions: 1, action: 'idle', frames: 1, style: { shadow: false } }).image
function cropped(im) {
  let l = im.w, t = im.h, r = 0, b = 0
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (im.data[(y * im.w + x) * 4 + 3]) { l = min(l, x); r = max(r, x); t = min(t, y); b = max(b, y) }
  const own = png.make(r - l + 1, b - t + 1)
  png.draw(own, im, l, t, own.w, own.h, 0, 0)
  return own
}
// Every picture stands on the middle of the lower edge of its cell.
function sheet(w, h, cols, list) {
  const im = png.make(w * cols, h * Math.ceil(list.length / cols))
  list.forEach((p, i) => { if (!p) return; if (p.w > w || p.h > h) throw Error('Hình ' + i + ' lớn hơn ô: ' + p.w + 'x' + p.h); png.draw(im, p, 0, 0, p.w, p.h, i % cols * w + ((w - p.w) >> 1), (floor(i / cols) + 1) * h - p.h) })
  return im
}
const THEMES = ['noel', 'tet', 'moon', 'ween', 'picnic'], { gifts, plants } = models.kinds
const things = gifts.flatMap((k) => [0, 1, 2, 3, 4].map((i) => 'gift-' + k + '-' + i)), green = ['plant-sprout', ...plants.flatMap((k) => ['plant-' + k + '-0', 'plant-' + k + '-1'])]
// Rows: things at the size of a room, the same on the map, plants in a room, plants on the map.
const row = (names, scale) => Array.from({ length: 25 }, (_, i) => names[i] && trimmed(names[i], scale))
png.write(out('commons.png'), sheet(60, 64, 25, [...row(things, 1.35), ...row(things, .46), ...Array.from({ length: 25 }, (_, i) => green[i] && cropped(front(green[i], { scale: 2.1 }))), ...row(green, 1.45)]))
const centres = THEMES.map((k) => trimmed('fest-' + k, 3.4)), CW = 180, CH = 250
png.write(out('festival.png'), sheet(CW, CH, 5, centres))

// ---- the square
{
  const { im, dot, box, oval, noise, stand } = room(), W = 800, H = 450
  const edge = (x, y) => min(x - 74, 726 - x, y - 66, 500 - y) + 3 * sin(x / 31) + 3 * sin(y / 27)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x >> 1 << 1, v = y >> 1 << 1, e = min(x - 74, 726 - x, y - 66), n = noise(u, v)
    if (e < 0) { dot(x, y, n > .97 ? '#b8e07c' : n < .05 || sin(u / 23) + sin(v / 17 + u / 60) > 1.3 ? '#8cc552' : '#9ed164'); continue }
    if (e < 4) { dot(x, y, e < 2 ? '#7f5145' : '#e3c3a0'); continue }
    // Diamond slabs in rings round the middle piece.
    const a = (x - 400) / 2 + (y - 214), b = (y - 214) - (x - 400) / 2, i = floor(a / 26), j = floor(b / 26), ring = max(abs(a), abs(b)) , q = ((a % 26) + 26) % 26, p = ((b % 26) + 26) % 26
    const band = ring > 104 && ring < 130 || ring > 208 && ring < 234
    dot(x, y, q < 1.5 || p < 1.5 ? '#c99a72' : n > .985 ? '#fbe3b8' : band ? (i + j) % 2 ? '#d58f66' : '#dd9c70' : (i + j) % 2 ? '#f0cb98' : '#ecc38e')
  }
  // Bunting between the lamps at the back.
  const ends = [[96, 40], [300, 26], [500, 26], [704, 40]], tones = ['#e8452c', '#ffc62e', '#3f8fe0', '#58b98a', '#ec6aa0']
  for (const [x, y, l] of [[34, 150, '#f08ab4'], [38, 290, '#5fb23e'], [36, 432, '#f0a63a'], [766, 150, '#5fb23e'], [762, 290, '#f0a63a'], [764, 432, '#f08ab4']]) stand('tree', x, y, 118, { params: { leaves: l }, flip: x > 400 })
  for (const x of [96, 704]) for (const y of [128, 330]) stand('streetlight', x, y, 92)
  for (const [x, y] of [[136, 236], [664, 236], [136, 420], [664, 420]]) stand('bench', x, y, 30, { flip: x > 400 })
  for (const x of [170, 235, 565, 630]) stand('flower', x, 84, 24)
  for (let k = 0; k < 3; k++) { const [[x0, y0], [x1, y1]] = [ends[k], ends[k + 1]]; for (let x = x0; x <= x1; x++) { const f = (x - x0) / (x1 - x0), y = round(y0 + (y1 - y0) * f + 26 * sin(f * PI)); box(x, y, 1, 2, '#6d4a3a'); if ((x - x0) % 17 === 6) for (let i = 0; i < 11; i++) box(x + (i >> 1), y + 2 + i, 11 - i, 1, tones[floor((x - x0) / 17 + k) % 5]) } }
  oval(400, 268, 104, 30, '#8a5c43', .25)
  box(365, 432, 71, 18, '#7f5145'); box(367, 434, 67, 16, '#d8483a')
  png.write(out('room-28.png'), im)
}
// ---- the garden: twelve beds, a path, a well at the back
{
  const { im, dot, box, oval, noise, stand } = room(), W = 800, H = 450
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    // Paved, with a path of warmer slabs down the middle and round the well.
    const path = abs(x - 400) < 44 || abs(x - 400) < 132 && y > 104 && y < 172, size = path ? 22 : 32, i = floor((path ? x - 400 : x) / size), j = floor((y - 88) / size), n = noise(i, j), edge = ((path ? x - 400 : x) % size + size) % size < 1.5 || ((y - 88) % size + size) % size < 1.5
    dot(x, y, path ? edge ? '#c79f6c' : n > .6 ? '#ecd09a' : '#e3c48c' : edge ? '#a9bfa8' : noise(x >> 1, y >> 1) > .985 ? '#d9e8cf' : n > .66 ? '#cddcc4' : n < .2 ? '#bccfb6' : '#c5d6bd')
  }
  // Behind the glass: the lawn and the trees outside, then the panes, their frames and a low wall of brick.
  for (let y = 0; y < 88; y++) for (let x = 0; x < W; x++) dot(x, y, y < 46 ? (y < 20 ? '#a5dcf5' : '#bfe8f7') : '#a6d977')
  for (const [x, l] of [[50, '#5fb23e'], [150, '#f08ab4'], [262, '#5fb23e'], [540, '#f0a63a'], [650, '#5fb23e'], [752, '#f08ab4']]) stand('tree', x, 74, 72, { params: { leaves: l } })
  for (let y = 0; y < 74; y++) for (let x = 0; x < W; x++) { const k = (x + y) % 160; dot(x, y, k < 16 || k > 22 && k < 28 ? '#ffffff' : '#c9f1f6', k < 16 || k > 22 && k < 28 ? .55 : .38) }
  const beam = (x, y, w, h) => { box(x - 1, y - 1, w + 2, h + 2, '#54777a'); box(x, y, w, h, '#f7fffb'); w > h ? box(x, y + h - 2, w, 2, '#a9cbc9') : box(x + w - 2, y, 2, h, '#a9cbc9') }
  for (let x = 14; x < W; x += 96) beam(x, 0, 6, 74)
  beam(0, 34, W, 5); beam(0, 0, W, 8)
  box(0, 72, W, 18, '#54342a'); for (let y = 73; y < 89; y++) for (let x = 0; x < W; x++) { const row = (y - 73) >> 2, q = (x + row % 2 * 8) % 16; dot(x, y, (y - 73) % 4 === 3 || !q ? '#8c5a40' : noise((x + row % 2 * 8) >> 4, row) > .6 ? '#d49468' : '#c5845a') }
  box(0, 70, W, 4, '#f7fffb'); box(0, 90, W, 5, '#26224a', .18)
  // The sides, seen from the end.
  for (const side of [0, W - 14]) { box(side, 0, 14, H, '#c9f1f6'); for (let y = 0; y < H; y++) if ((y % 120) < 18) box(side, y, 14, 1, '#ffffff'); for (let y = 88; y < H; y += 90) beam(side, y, 14, 5); beam(side ? side : 9, 0, 5, H) }
  // Baskets hang from the beam, and the sun falls through the roof.
  for (const [x, l] of [[110, '#f08ab4'], [206, '#ffd75e'], [302, '#ec6aa0'], [498, '#ffd75e'], [594, '#f08ab4'], [690, '#b98af0']]) {
    for (let k = 0; k < 20; k++) for (const s of [-1, 1]) dot(round(x + s * k * .55), 8 + k, '#6b4a3a')
    oval(x, 31, 15, 8, '#2f6b3a'); oval(x, 29, 14, 7, '#5fb23e'); for (let k = 0; k < 9; k++) box(round(x - 12 + k * 3), round(27 + 5 * sin(k * 2.3)), 3, 3, k % 3 ? l : '#ffffff')
    box(x - 10, 37, 21, 5, '#7a4a30'); box(x - 9, 37, 19, 4, '#b8794a')
  }
  for (let y = 95; y < H; y++) for (let x = 14; x < W - 14; x++) { const k = (x + y * .6) % 190; if (k < 46 || k > 58 && k < 70) dot(x, y, '#fffbe0', .16) }
  stand('well', 400, 134, 92); stand('water-jar', 330, 150, 34); stand('water-jar', 306, 158, 28); stand('watering-can', 474, 152, 26); stand('barrel', 500, 146, 34)
  for (const [cx, cy] of [[110, 200], [250, 200], [550, 200], [690, 200], [110, 295], [250, 295], [550, 295], [690, 295], [110, 390], [250, 390], [550, 390], [690, 390]]) {
    box(cx - 58, cy - 26, 116, 52, '#6b4030'); box(cx - 56, cy - 24, 112, 46, '#b87a4c'); box(cx - 52, cy - 20, 104, 38, '#7c4c33')
    for (let y = cy - 20; y < cy + 18; y++) for (let x = cx - 52; x < cx + 52; x++) { const w = (y - cy + 20 + round(sin(x / 9))) % 10; dot(x, y, w < 3 ? '#9a6540' : w < 4 ? '#5f3a29' : noise(x >> 1, y >> 1) > .92 ? '#a87248' : '#855238') }
    box(cx - 58, cy + 22, 116, 4, '#8a5532')
  }
  stand('bench', 326, 262, 28); stand('bench', 474, 350, 28, { flip: true })
  for (const [x, y] of [[30, 440], [330, 440], [476, 440], [772, 440]]) stand('bush', x, y, 26)
  box(365, 432, 71, 18, '#4a2b1a'); for (let i = 0; i < 67; i++) box(367 + i, 434, 1, 16, i % 4 < 2 ? '#a0713f' : '#875a30')
  png.write(out('room-29.png'), im)
}
// ---- the pagoda (room-14.png): a golden Buddha on the altar.
{
  const { im, box, paste, oval } = room(), old = png.read(out('room-14.png'))
  old.data.copy(im.data)
  const put = (name, n, x, y) => { const p = front(name, { n }); let b = 0; for (let i = 3; i < p.data.length; i += 4) if (p.data[i]) b = floor(i / 4 / p.w); paste(p, x - (n >> 1), y - b) }
  put('room-buddha', 108, 400, 84)
  png.write(out('room-14.png'), im)
}
