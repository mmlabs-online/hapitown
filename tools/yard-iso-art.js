// Draws the isometric square with PX Factory and writes
//   assets/retro/yard-iso.png    ground and backdrop, 800 x 450 for spring, summer, autumn, winter and the lit windows
//   assets/retro/yard-props.png  everything that stands on it, and yard-iso-data.js with the places on that sheet
//   assets/retro/decor-out.png   the pieces residents put there, four views of 96 x 144 each
// One drawn pixel covers two of the square. Usage: PX_FACTORY=../px-factory node tools/yard-iso-art.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..')
const factory = path.resolve(process.env.PX_FACTORY || path.join(root, '../px-factory'))
const png = require('./png'), engine = require(factory + '/engine'), wide = require('./tile-render')(engine)
const { model, stall } = require('./yard-models'), D = require('../decor'), events = require('../events'), square = require('../square')
const W = 800, H = 450, S = 1.25, SEASONS = ['spring', 'summer', 'autumn', 'winter']
const noise = (a, b) => { let k = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0) / 4294967296 }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function trim(im, ox, oy) {
  let l = im.w, t = im.h, r = -1, b = -1
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (im.data[(y * im.w + x) * 4 + 3] > 99) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y) }
  const own = png.make(r - l + 1, b - t + 1)
  png.draw(own, im, l, t, own.w, own.h, 0, 0)
  return { im: own, ox: l - ox, oy: t - oy }
}
const piece = (name, view, scale = S) => { const q = wide(typeof name === 'string' ? model(name, view) : name, {}, scale); return trim(q.im, q.cx, q.cy) }
// A blueprint of the factory, anchored at the middle of its lowest row.
function print(id, n, params = {}, direction = 'west') {
  const { image } = engine.render({ art: { kind: 'blueprint', id }, params, view: 'iso', size: [n, n], directions: [direction], action: 'idle', frames: 1, style: { shadow: false } })
  const q = trim(image, n / 2, 0)
  return { ...q, oy: 1 - q.im.h }
}
function caps(q) {
  const { w, h, data } = q.im, src = Buffer.from(data)
  for (let x = 0; x < w; x++) for (let y = 0; y < h - 6; y++) if (src[(y * w + x) * 4 + 3] && (!y || !src[((y - 1) * w + x) * 4 + 3])) for (let k = 0; k < 4 + noise(x >> 1, y) * 3 && src[((y + k) * w + x) * 4 + 3]; k++) q.im.data.set(k > 4 ? [190, 208, 233, 255] : [246, 250, 255, 255], ((y + k) * w + x) * 4)
  return q
}

// ---- ground and backdrop
const look = {
  spring: { grass: ['#9ad65e', '#8fcc54', '#a3dd68'], tuft: '#c3ec86', dark: '#74b548', pave: ['#f1d7a6', '#edcf9b', '#f5deb1'], ring: ['#e39a78', '#db8d6d', '#e9a583'], line: '#cfae83', trees: ['#8ccf55', '#f7a3c6', '#6fbb42'] },
  summer: { grass: ['#8fca55', '#86c24f', '#97d15c'], tuft: '#b5e274', dark: '#6fae42', pave: ['#efd3a0', '#ebcb95', '#f3daab'], ring: ['#d98f66', '#d18560', '#e09a70'], line: '#c9a77c', trees: ['#5fb23e', '#4fa63a', '#6fbb42'] },
  autumn: { grass: ['#b9b854', '#b0ad4c', '#c3c160'], tuft: '#dccb6c', dark: '#96913c', pave: ['#ecca98', '#e6c18c', '#f0d2a3'], ring: ['#cd7f55', '#c4754e', '#d58b60'], line: '#c09a70', trees: ['#e3a02f', '#d9662c', '#c43c28'] },
  winter: { grass: ['#e6eff8', '#dce8f4', '#eff5fb'], tuft: '#ffffff', dark: '#c3d4e6', pave: ['#e9d9bd', '#e2d0b1', '#efe1c8'], ring: ['#c98a74', '#c0806b', '#d19682'], line: '#c4ae92', trees: ['#5d9a6a', '#dfe9f5', '#4f8f60'] },
}
const roofs = ['#d9572f', '#4f8fd8', '#e8a22f', '#2f9c86', '#ec6aa0', '#d9472f', '#7c8fd0', '#c65a34']
function ground(season) {
  const L = look[season], o = png.make(W, H), set = (x, y, c) => o.data.set([...c, 255], (y * W + x) * 4), G = L.grass.map(hex), mix = (a, b, k) => a.map((q, i) => Math.round(q + (b[i] - q) * k))
  // Calm paving: the tiles differ only a little and the joints are soft, so residents stand out.
  const calm = (list) => list.map(hex).map((q, i, all) => mix(q, all[0], .55)), P = calm(L.pave), R = calm(L.ring), joint = mix(hex(L.line), P[0], .5)
  // The square reaches almost to every edge. Only the corners of the stage and the fair are cut, at the angle of the map.
  const top = (x) => Math.max(48, 104 - x / 2, 100 - (W - x) / 2), low = (x) => Math.min(439, 439 - (22 - x) / 2, 439 - (22 - (W - x)) / 2)
  const inside = (x, y) => y > top(x) && y < low(x) && x > 6 && x < W - 6
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = (x - 400) / 32 + (y - 225) / 16, b = (y - 225) / 16 - (x - 400) / 32, u = Math.floor(a), v = Math.floor(b), cx = 400 + (u - v) * 16, cy = 225 + (u + v + 1) * 8
    const gate = Math.abs(cx - 400) < 40 && cy > 410
    if (!inside(cx, cy) && !gate) { const n = noise(x >> 1, y >> 1); set(x, y, n > .965 ? hex(L.tuft) : n < .03 ? hex(L.dark) : G[(u + v) & 1]); continue }
    const ring = Math.max(Math.abs(u), Math.abs(v), Math.abs(u + 1), Math.abs(v + 1)), red = ring === 6 || ring < 3 || gate || Math.abs(u - v) < 2 && cy > 300
    let c = (red ? R : P)[Math.floor(noise(u, v) * 3)]
    if (a - u < .06 || b - v < .06) c = red ? c.map((q) => q - 14) : joint
    else if (a - u > .9 || b - v > .9) c = c.map((q) => q - 5)
    else if (noise(x, y) > .996) c = c.map((q) => q - 12)
    set(x, y, c)
  }
  // Petals, leaves or snow that gathered along the edges.
  const litter = { spring: ['#ffd6e6', '#f6a0c6'], autumn: ['#e2782a', '#f0b83e', '#be3e26'], winter: ['#ffffff', '#e8f1fa'] }[season]
  if (litter) for (let y = 48; y < 440; y++) for (let x = 4; x < W - 4; x++) { const near = Math.min(x, W - x, 440 - y, y - top(x)), n = noise(x * 3 + 7, y * 5 + 1); if (n < (season === 'winter' ? .5 : .10) * Math.exp(-near / (season === 'winter' ? 9 : 26)) + .0012) { const c = hex(litter[Math.floor(noise(y, x) * litter.length)]); set(x, y, c); set(x + 1, y, c) } }
  const list = [], lit = png.make(W, H)
  const shade = (cx, cy, rx, ry, k = .24) => { for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) { const i = (y * W + x) * 4; for (let j = 0; j < 3; j++) o.data[i + j] = o.data[i + j] * (1 - k) + [52, 40, 84][j] * k } }
  const add = (q, x, y, house) => { if (season === 'winter') caps(q); list.push({ ...q, x: x + q.ox, y: y + q.oy, d: y, house }) }
  // A thin strip of the town looks over the edge: roofs and crowns, nothing that takes room from the square.
  for (let i = 0; i < 11; i++) add(print('house', 104, { roof: roofs[i % 8], secondFloor: i % 3 === 1 }, i % 2 ? 'west' : 'south'), 4 + i * 79, i % 2 ? 24 : 36, true)
  add(print('house', 120, { roof: '#d9472f', secondFloor: true }), 400, 52, true)
  for (const [i, x] of [340, 460, 292, 508, 326, 474].entries()) add(print('tree', i < 2 ? 56 : 42, { leaves: L.trees[i % 3] }), x, i < 2 ? 50 : 46)
  for (const [i, [x, y]] of [[3, 152], [2, 376], [797, 150], [798, 290]].entries()) { add(print('bush', 26, { leaves: season === 'winter' ? '#dfe9f5' : L.trees[i % 3] }), x, y); add(print('bush', 26, { leaves: L.trees[(i + 1) % 3] }), x, y + 46) }
  // Counters behind the neighbours, half out of the picture.
  for (const [k, x, y, view] of [['kioskOffice', -16, 201, 1], ['kioskTrade', -16, 297, 1], ['kioskPet', 816, 201, 0]]) add(piece(k, view), x, y)
  for (let i = 0; i < 20; i++) for (const side of [-1, 1]) if (i > 1) add(print('bush', 24, { leaves: L.trees[(i + (side > 0)) % 3] }), 400 + side * (24 + i * 18.6), 452)
  for (const q of list) if (q.y + q.im.h < H) shade(q.x + q.im.w * .55, q.y + q.im.h - 2, q.im.w * .46, q.im.w * .16)
  for (const { im, x, y, house } of list.sort((p, q) => p.d - q.d)) for (let j = 0; j < im.h; j++) for (let i = 0; i < im.w; i++) {
    const k = (j * im.w + i) * 4, p = Math.round(x) + i, q = Math.round(y) + j
    if (im.data[k + 3] < 100 || p < 0 || q < 0 || p >= W || q >= H) continue
    im.data.copy(o.data, (q * W + p) * 4, k, k + 4)
    const [r, g, b] = im.data.subarray(k, k + 3)
    lit.data.set(house && b > 110 && b > r + 45 && g > r + 25 && noise(p >> 4, q >> 4) > .25 ? [...(b > 215 ? [255, 244, 190] : [255, 205, 96]), 255] : [0, 0, 0, 0], (q * W + p) * 4)
  }
  return { o, lit }
}
const all = SEASONS.map(ground), page = png.make(W, H * 5)
all.forEach(({ o }, i) => png.draw(page, o, 0, 0, W, H, 0, i * H))
png.draw(page, all[1].lit, 0, 0, W, H, 0, 4 * H)
png.write(root + '/assets/retro/yard-iso.png', page)

// ---- what stands on the square
const cells = {
  'stage-closed': piece('stage-closed', 1), 'stage-meeting': piece('stage-meeting', 1), 'stage-party': piece('stage-party', 1), podium: piece('podium', 1), board: piece('board', 1),
  radio: piece('radio', 0), lotto: piece('lotto', 0), fairBack: piece('fairBack', 0), fairFront: piece('fairFront', 0), fairBackTet: piece('fairBackTet', 0), fairFrontTet: piece('fairFrontTet', 0),
  bin: piece('bins', 0), sand: piece('sand', 0, 1.1), genie: print('well', 60),
}
for (const [k, c] of Object.entries({ spring: '#7cc24a', summer: '#e8452c', autumn: '#e0902f', winter: '#e8452c' })) cells['tree-' + k] = print('tree', 116, { leaves: c })
for (const h of events.hosts) if (!h.drawn) cells['stall-' + h.key] = piece(stall(h.awning || ['#d9363a', '#fff6e0']), 1, 1.05)
let x = 0, y = 0, row = 0
const at = {}, WIDE = 640
for (const [k, q] of Object.entries(cells).sort((a, b) => b[1].im.h - a[1].im.h)) {
  if (x + q.im.w > WIDE) { x = 0; y += row + 1; row = 0 }
  at[k] = [x, y, q.im.w, q.im.h, q.ox, q.oy]
  x += q.im.w + 1; row = Math.max(row, q.im.h)
}
const sheet = png.make(WIDE, y + row)
for (const [k, q] of Object.entries(cells)) png.draw(sheet, q.im, 0, 0, q.im.w, q.im.h, at[k][0], at[k][1])
png.write(root + '/assets/retro/yard-props.png', sheet)
fs.writeFileSync(root + '/yard-iso-data.js', '// Written by tools/yard-iso-art.js: [x, y, width, height, left edge and top seen from the foot] on yard-props.png.\nconst yardIsoData = ' + JSON.stringify(at) + '\n')

// ---- pieces of the residents: a cell of 96 x 144, the middle of the ground they cover at 48, 116
const kinds = Object.entries(D.kinds).filter(([, k]) => k.group === 'outdoor').sort((a, b) => a[1].at - b[1].at), out = png.make(96 * 4, 144 * kinds.length)
for (const [k, kind] of kinds) for (let view = 0; view < 4; view++) {
  const q = piece('out-' + k, view, 1.25), l = 48 + q.ox * 2, t = 116 + q.oy * 2
  if (l < 0 || t < 0 || l + q.im.w * 2 > 96 || t + q.im.h * 2 > 144) console.log('too large', k, view, q.im.w, q.im.h)
  // A soft shade under it, then the piece at twice its size.
  for (let v = 0; v < 144; v++) for (let h = 0; h < 96; h++) if (((h - 50) / (q.im.w * .92)) ** 2 + ((v - 116) / Math.min(24, q.im.w * .5)) ** 2 < 1) out.data.set([52, 40, 84, 56], ((kind.at * 144 + v) * out.w + view * 96 + h) * 4)
  for (let v = 0; v < q.im.h * 2; v++) for (let h = 0; h < q.im.w * 2; h++) { const i = ((v >> 1) * q.im.w + (h >> 1)) * 4, X = l + h, Y = t + v; if (q.im.data[i + 3] > 99 && X >= 0 && X < 96 && Y >= 0 && Y < 144) q.im.data.copy(out.data, ((kind.at * 144 + Y) * out.w + view * 96 + X) * 4, i, i + 4) }
}
png.write(root + '/assets/retro/decor-out.png', out)
console.log(Object.keys(at).length, 'props', sheet.w + 'x' + sheet.h, kinds.length, 'pieces')
