// Builds assets/retro/centers.png: one large scene for the middle of the square per holiday.
// node tools/center-art.js <kho folder> [centers-new.png of hapitown-ui]
// The pine and the well come from center-pine.png and center-well.png beside it, already on whole tiles.
// Scenes stand on y = 144 in tiles of 160 x 152. The order is `centerRows` in props.js.
const path = require('path'), fs = require('fs')
const png = require('./png')
const kho = process.argv[2], extra = process.argv[3]
const W = 160, H = 152, names = ['tet', 'newyear', 'hung', 'moon', 'ween', 'flag', 'kids', 'pool', 'fire', 'pine', 'well']
const files = {}
;(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const at = path.join(d, f)
    if (fs.statSync(at).isDirectory()) walk(at)
    else if (f.endsWith('.png')) files[f.slice(0, -4)] = at
  }
})(path.join(kho, 'le-hoi/lunar-new-year'))
const bits = png.read(path.join(__dirname, '../assets/retro/festivals.png'))
const crop = (o, sx, sy, sw, sh) => {
  const c = png.make(sw, sh)
  png.draw(c, o, sx, sy, sw, sh, 0, 0, 1)
  return c
}
// Without its empty margin, so things can be placed by their feet.
function trim(o) {
  let l = o.w, t = o.h, r = 0, b = 0
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) if (o.data[(y * o.w + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y) }
  return crop(o, l, t, r - l + 1, b - t + 1)
}
const get = (name) => trim(png.read(files[name]))
const bit = (col, row) => trim(crop(bits, col * 32, row * 32, 32, 32))
// Southern Tết has yellow apricot blossom. The pot keeps its red.
function golden(o) {
  const ramp = [[122, 62, 18], [196, 120, 20], [246, 182, 32], [255, 220, 74], [255, 246, 176]]
  for (let y = 0; y < o.h * 0.74; y++) for (let x = 0; x < o.w; x++) {
    const i = (y * o.w + x) * 4, [r, g, b] = o.data.slice(i, i + 3)
    if (r < 120 || r < g * 1.5) continue
    const at = Math.min(3.999, Math.max(0, ((r * 0.5 + g * 0.35 + b * 0.15 - 70) / 120) * 4)), k = Math.floor(at)
    for (let n = 0; n < 3; n++) o.data[i + n] = Math.round(ramp[k][n] + (ramp[k + 1][n] - ramp[k][n]) * (at - k))
  }
  return o
}
// [picture, middle x, feet y, scale]
const scenes = {
  tet: [[golden(get('Plum_Tree')), 80, 140], [get('Mandarin_Tree'), 30, 143], [get('Firecracker_Chain'), 131, 142], [get('Lucky_Bag'), 110, 145], [bit(0, 0), 56, 145], [bit(1, 0), 80, 145]],
  newyear: [[get('Gong_Stand'), 80, 137], [get('Fireworks_Crate'), 30, 145], [get('Fireworks_Crate'), 130, 145], [get('Firecracker_Single'), 88, 145]],
  hung: [[get('Red_Pavilion'), 80, 134], [get('Offering_Table'), 80, 145], [bit(1, 1), 26, 143], [bit(1, 1), 134, 143]],
  moon: [[get('Lantern_Standing'), 24, 138], [get('Big_Drum'), 99, 133], [get('Dragon_Dance_Head'), 78, 143, 0.75], [bit(4, 1), 38, 92, 1.5], [bit(0, 1), 24, 145], [bit(5, 1), 118, 145], [bit(2, 1), 142, 145]],
}
const count = extra ? names.length : Object.keys(scenes).length
const out = png.make(W * count, H)
names.slice(0, count).forEach((key, i) => {
  // On a tile of its own first, so nothing spills over into the next scene.
  const tile = png.make(W, H)
  for (const [o, x, feet, k = 1] of scenes[key] || []) png.draw(tile, o, 0, 0, o.w, o.h, Math.round(x - (o.w * k) / 2), Math.round(feet - o.h * k), k)
  png.draw(out, tile, 0, 0, W, H, i * W, 0, 1)
})
if (extra) {
  const more = png.read(extra)
  names.slice(4, 9).forEach((_, i) => png.draw(out, more, i * 128, 0, 128, 128, (4 + i) * W + 16, 24, 1))
  ;['pine', 'well'].forEach((key, i) => png.draw(out, png.read(path.join(path.dirname(extra), 'center-' + key + '.png')), 0, 0, W, H, (9 + i) * W, 0, 1))
}
png.write(path.join(__dirname, '../assets/retro/centers.png'), out)
