// Paints the beach a resident walks into (assets/retro/room-27.png, 800 x 450) from px-factory pictures.
//   PX_FACTORY=../px-factory node tools/beach-art.js
const path = require('path'), png = require('./png.js'), { sin, floor, round, hypot, min, max, abs } = Math
const { W, H, im, hex, noise, dot, box, oval, stand } = require('./room-kit')()

// ---- sea, foam and sand, in steps of two dots
const shore = (x) => 104 + 7 * sin(x / 61 + 1) + 4 * sin(x / 23)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const u = floor(x / 2) * 2, v = floor(y / 2) * 2, d = v - shore(u), k = noise(floor((u + v % 5 * 6) / 12), v), n = noise(u, v)
  let c
  if (d < 0) {
    const q = -d + 4 * sin(u / 37 + v / 9)
    c = d > -5 ? '#fbffff' : q < 26 ? '#8be6e2' : q < 58 ? '#4cc3e0' : q < 84 ? '#35a8d3' : '#2b8cc0'
    if (d < -12 && v % 6 === 0 && k > .8) c = '#d9f8fb'
    else if (q > 30 && v % 6 === 2 && k < .12) c = '#2f9cc9'
    if (abs(d + 26 + 4 * sin(u / 17)) < 1.6 && sin(u / 29) > -.3) c = '#f2feff'
  } else if (d < 13 + 3 * sin(u / 31)) c = n > .95 ? '#c19c64' : '#d3b077'
  else c = n > .985 ? '#fff3d2' : n < .03 || sin(v / 6 + sin(u / 26) * 2.4) > .93 && noise(u >> 2, v) > .5 ? '#e8ca8c' : '#f4dca4'
  dot(x, y, c)
}
// ---- a wooden pier into the sea and a path of planks to the gate
const planks = (x, y, w, h, shade) => {
  if (shade) box(x + 5, y, w, h, '#1c4f7a', .35)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const row = floor(j / 10), cut = j % 10
    const c = i < 2 || i >= w - 2 ? '#7f5136' : cut === 9 ? '#8f5f3c' : cut === 0 ? '#e0ab74' : noise(row, 5) > .5 ? '#c98f5a' : '#bd8450'
    dot(x + i, y + j, noise((x + i) >> 3, y + j) > .93 && cut > 1 && cut < 8 ? '#a87043' : c)
  }
}
planks(362, 0, 76, 118, true)
for (const x of [358, 436]) for (const y of [4, 40, 76, 106]) { box(x, y, 7, 18, '#4a2b1a'); box(x + 1, y + 1, 5, 16, '#a56a3e'); box(x + 1, y + 1, 2, 16, '#d9a066'); box(x, y - 2, 7, 4, '#4a2b1a'); box(x + 1, y - 1, 5, 2, '#f0c48a') }
for (const x of [360, 438]) for (let y = 8; y < 110; y++) dot(x + round(1.5 * sin((y - 4) % 36 / 36 * Math.PI)), y, '#f2dfb4')
for (let y = 126; y < 432; y += 24) { const w = 70 + floor(noise(y, 1) * 8), x = 400 - (w >> 1) + floor(noise(y, 2) * 7) - 3; box(x + 2, y + 13, w, 4, '#c39c62', .7); box(x, y, w, 14, '#7f5136'); box(x + 1, y + 1, w - 2, 11, noise(y, 3) > .5 ? '#c98f5a' : '#bd8450'); box(x + 1, y + 1, w - 2, 2, '#e0ab74'); for (const a of [6, w - 8]) box(x + a, y + 5, 2, 2, '#5f3a22') }
box(365, 432, 71, 18, '#4a2b1a'); for (let i = 0; i < 67; i++) box(367 + i, 434, 1, 16, i % 4 < 2 ? '#a0713f' : '#875a30')

// ---- things made by px-factory, standing on (x, y)
function parasol(x, y, one, two, towel) {
  oval(x + 10, y + 2, 46, 12, '#8a6a3e', .3)
  for (let j = 0; j < 22; j++) box(x - 54 + floor(j / 3), y - 6 + j, 60, 1, j < 2 || j > 19 ? '#8a6a3e' : j % 8 < 2 ? '#fff6e6' : towel)
  box(x - 2, y - 66, 5, 68, '#5f3a22'); box(x - 1, y - 66, 3, 67, '#d9a066')
  for (let j = 0; j < 40; j++) for (let i = -48; i <= 48; i++) {
    const u = i / 48, top = 30 * u * u, low = 31 + 5 * Math.sqrt(1 - u * u) + (floor((i + 48) / 8) % 2) * 3
    if (j < top || j > low) continue
    const rib = floor((Math.asin(u) / Math.PI + .5) * 7), light = u < -.35 ? 1.06 : u > .4 ? .84 : 1
    dot(x + i, y - 100 + j, j < top + 2 || j > low - 2 || abs(i) > 46 ? '#4a2b3a' : hex(rib % 2 ? two : one).map((v) => min(255, v * light)))
  }
  box(x - 2, y - 106, 5, 7, '#4a2b3a')
}
stand('boat', 120, 62, 66, { shade: 0 }); stand('boat', 676, 44, 48, { shade: 0, params: { body: '#3f7fc4' }, flip: true })
for (const x of [120, 676]) for (let i = -30; i < 30; i += 2) if (noise(i, x) > .3) box(x + i, (x < 400 ? 60 : 43) + (i % 4 ? 0 : 1), 3, 2, '#e9fbff')
{
  // The lighthouse stands far out on its rock.
  const { im: tower, foot } = require('./lighthouse')(.62), x = 262, y = 72
  oval(x, y + 2, 34, 9, '#e9fbff', .8); oval(x, y, 30, 8, '#6d6879'); oval(x - 3, y - 3, 25, 6, '#a7a2ad'); oval(x - 2, y - 5, 18, 4, '#8fc258')
  for (let j = 0; j < tower.h; j++) for (let i = 0; i < tower.w; i++) { const q = (j * tower.w + i) * 4; if (tower.data[q + 3]) dot(x - foot[0] + i, y - 4 - foot[1] + j, [tower.data[q], tower.data[q + 1], tower.data[q + 2]]) }
}
stand('rock', 40, 122, 30); stand('rock', 70, 128, 20); stand('rock', 762, 124, 34)
stand('palm', 62, 236, 128, { params: { leaves: '#4fae4a' } }); stand('palm', 742, 228, 128, { params: { leaves: '#4fae4a' }, flip: true })
parasol(178, 236, '#e8452c', '#fff4e0', '#4aa3d8'); parasol(622, 246, '#2f9c86', '#ffe9a8', '#ef7fa6')
stand('palm', 52, 424, 128, { params: { leaves: '#5cba52' }, flip: true }); stand('palm', 752, 428, 128, { params: { leaves: '#5cba52' } })
stand('market-stall', 640, 420, 92, { params: { awning: '#f0a63a' } })
stand('crab', 262, 306, 18, { view: 'side' }); stand('crab', 540, 350, 16); stand('water-jar', 206, 412, 26)
// ---- a sand castle, starfish and shells
{
  const x = 150, y = 410, c = { a: '#e9c483', l: '#fbe6b4', d: '#c0935a', o: '#8a6236' }
  oval(x + 4, y, 50, 11, '#8a6a3e', .3)
  const tower = (a, w, h) => { box(x + a - 1, y - h - 1, w + 2, h + 2, c.o); box(x + a, y - h, w, h, c.a); box(x + a, y - h, 4, h, c.l); box(x + a + w - 5, y - h, 5, h, c.d); for (let i = 0; i < w; i += 6) { box(x + a + i - 1, y - h - 6, 5, 6, c.o); box(x + a + i, y - h - 5, 3, 6, c.l) } }
  tower(-40, 21, 34); tower(20, 21, 34); tower(-21, 42, 24); tower(-10, 21, 46)
  box(x - 5, y - 13, 12, 14, c.o); box(x - 3, y - 11, 8, 12, '#5f4326'); box(x, y - 66, 2, 16, c.o); box(x + 2, y - 66, 12, 7, '#e8452c')
}
for (const [x, y, c] of [[300, 168, '#ef7f4f'], [512, 176, '#e8638b'], [96, 300, '#ef7f4f'], [700, 306, '#f0a63a'], [330, 392, '#e8638b']]) for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const a = Math.atan2(i, -j), r = hypot(i, j), s = 3 + 4.4 * max(0, Math.cos(a * 5)) ** 1.5; if (r < s + 1) dot(x + i, y + j, r > s - .4 ? '#7a3a33' : (i + j) % 3 ? c : '#ffe0b0') }
for (const [x, y] of [[250, 156], [470, 148], [566, 190], [270, 354], [480, 300], [560, 286], [120, 158], [690, 170], [310, 240], [500, 408]]) { for (let j = 0; j < 6; j++) for (let i = -5 + (j >> 1); i <= 5 - (j >> 1); i++) dot(x + i, y - 3 + j, j === 0 || abs(i) === 5 - (j >> 1) ? '#a97f74' : i % 3 ? '#fff1ea' : '#f3b9ae'); }
png.write(path.join(__dirname, '../assets/retro/room-27.png'), im)
